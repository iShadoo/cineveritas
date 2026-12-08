"""End-to-end stdio JSON-RPC 2.0, tool execution, and workspace confinement tests for cineveritas_mcp."""
from __future__ import annotations

import io
import json
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))

from cineveritas_mcp import MCPConfig, _read_next_message, _write_message, handle_rpc_message  # noqa: E402


class CineVeritasMCPTest(unittest.TestCase):
    def test_stdio_subprocess_end_to_end_workflow(self):
        with tempfile.TemporaryDirectory() as tmp:
            out_deck = Path(tmp) / "retail-mcp-out"
            requests = [
                {
                    "jsonrpc": "2.0",
                    "id": 1,
                    "method": "initialize",
                    "params": {
                        "protocolVersion": "2025-06-18",
                        "capabilities": {},
                        "clientInfo": {"name": "test-client", "version": "1.0"},
                    },
                },
                {"jsonrpc": "2.0", "method": "notifications/initialized"},
                {"jsonrpc": "2.0", "id": 2, "method": "tools/list"},
                {"jsonrpc": "2.0", "id": 3, "method": "resources/list"},
                {
                    "jsonrpc": "2.0",
                    "id": 4,
                    "method": "resources/read",
                    "params": {"uri": "cineveritas://skill"},
                },
                {
                    "jsonrpc": "2.0",
                    "id": 5,
                    "method": "prompts/get",
                    "params": {
                        "name": "compile-executive-briefing",
                        "arguments": {"data_paths": "sales.csv", "audience": "CFO", "decision": "Q4 budget"},
                    },
                },
                {
                    "jsonrpc": "2.0",
                    "id": 6,
                    "method": "tools/call",
                    "params": {"name": "list_playbooks", "arguments": {"playbook_id": "quadrant-governance"}},
                },
                {
                    "jsonrpc": "2.0",
                    "id": 7,
                    "method": "tools/call",
                    "params": {
                        "name": "inspect_source",
                        "arguments": {"path": str(ROOT / "examples/portable-retail/sales.csv")},
                    },
                },
                {
                    "jsonrpc": "2.0",
                    "id": 8,
                    "method": "tools/call",
                    "params": {
                        "name": "lint_plan",
                        "arguments": {"plan": str(ROOT / "examples/portable-retail/deck-plan.json")},
                    },
                },
                {
                    "jsonrpc": "2.0",
                    "id": 9,
                    "method": "tools/call",
                    "params": {
                        "name": "build_deck",
                        "arguments": {
                            "plan": str(ROOT / "examples/portable-retail/deck-plan.json"),
                            "out": str(out_deck),
                        },
                    },
                },
                {
                    "jsonrpc": "2.0",
                    "id": 10,
                    "method": "tools/call",
                    "params": {"name": "audit_deck", "arguments": {"root": str(out_deck)}},
                },
            ]
            stdin_payload = "\n".join(json.dumps(r) for r in requests) + "\n"
            proc = subprocess.run(
                [sys.executable, "-B", str(ROOT / "scripts/cineveritas_mcp.py")],
                input=stdin_payload,
                capture_output=True,
                text=True,
                check=False,
            )
            self.assertEqual(proc.returncode, 0, proc.stderr)
            lines = [ln for ln in proc.stdout.strip().splitlines() if ln.strip()]
            # 11 sent messages minus 1 notification = 10 JSON-RPC responses
            self.assertEqual(len(lines), 10, proc.stdout)
            by_id = {msg["id"]: msg for msg in (json.loads(ln) for ln in lines)}

            self.assertEqual(by_id[1]["result"]["protocolVersion"], "2025-06-18")
            self.assertEqual(by_id[1]["result"]["serverInfo"]["name"], "cineveritas")

            tool_names = {t["name"] for t in by_id[2]["result"]["tools"]}
            self.assertEqual(
                tool_names,
                {"list_playbooks", "inspect_source", "lint_plan", "build_deck", "audit_deck", "render_voice"},
            )

            self.assertEqual(len(by_id[3]["result"]["resources"]), 4)
            self.assertIn("CineVeritas", by_id[4]["result"]["contents"][0]["text"])
            self.assertIn("CFO", by_id[5]["result"]["messages"][0]["content"]["text"])

            pb_detail = json.loads(by_id[6]["result"]["content"][0]["text"])
            self.assertEqual(pb_detail["id"], "quadrant-governance")
            self.assertTrue(pb_detail["lensMarkdown"])

            inspected = json.loads(by_id[7]["result"]["content"][0]["text"])
            self.assertGreater(inspected["rows"], 0)
            self.assertIn("numeric", inspected)

            linted = json.loads(by_id[8]["result"]["content"][0]["text"])
            self.assertTrue(linted["valid"])

            built = json.loads(by_id[9]["result"]["content"][0]["text"])
            self.assertTrue(built["built"])
            self.assertTrue((out_deck / "index.html").is_file())

            audited = json.loads(by_id[10]["result"]["content"][0]["text"])
            self.assertTrue(audited["passed"])

    def test_workspace_root_confinement_and_offline_lock(self):
        with tempfile.TemporaryDirectory() as tmp:
            workspace = Path(tmp) / "workspace"
            outside = Path(tmp) / "outside"
            workspace.mkdir()
            outside.mkdir()
            outside_csv = outside / "secret.csv"
            shutil.copyfile(ROOT / "examples/portable-retail/sales.csv", outside_csv)

            cfg = MCPConfig(allowed_root=workspace, offline_only=True)

            escaped = handle_rpc_message(
                {
                    "jsonrpc": "2.0",
                    "id": 1,
                    "method": "tools/call",
                    "params": {"name": "inspect_source", "arguments": {"path": str(outside_csv)}},
                },
                cfg,
            )
            self.assertIsNotNone(escaped)
            self.assertTrue(escaped["result"]["isError"])
            self.assertIn("escapes configured workspace root", escaped["result"]["content"][0]["text"])

            online_blocked = handle_rpc_message(
                {
                    "jsonrpc": "2.0",
                    "id": 2,
                    "method": "tools/call",
                    "params": {"name": "render_voice", "arguments": {"root": str(workspace), "backend": "edge"}},
                },
                cfg,
            )
            self.assertIsNotNone(online_blocked)
            self.assertTrue(online_blocked["result"]["isError"])
            self.assertIn("--offline-only", online_blocked["result"]["content"][0]["text"])

    def test_content_length_header_framing_roundtrip(self):
        buf = io.BytesIO()
        req = {"jsonrpc": "2.0", "id": 42, "method": "ping"}
        _write_message(buf, req, "header")
        buf.seek(0)
        parsed, framing = _read_next_message(buf)  # type: ignore[arg-type]
        self.assertEqual(framing, "header")
        self.assertEqual(parsed, req)


if __name__ == "__main__":
    unittest.main()
