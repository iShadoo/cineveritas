#!/usr/bin/env python3
"""
Cinematic Data Deck — Clean-Room Project Scaffolder (MIT)
Creates a standalone, file:// offline-playable executive presentation directory.
"""
import argparse
import html
import json
import shutil
import subprocess
import sys
from pathlib import Path


def split_runtime(src: str) -> tuple[str, str, str]:
    pos_composer = src.index("window.SLIDE_LIST =")
    pos_player = src.index("window.PlayerEngine =")
    return (
        src[:pos_composer].strip() + "\n",
        src[pos_composer:pos_player].strip() + "\n",
        src[pos_player:].strip() + "\n",
    )


def main() -> int:
    parser = argparse.ArgumentParser(description="Initialize a standalone Cinematic Data Deck project")
    parser.add_argument("--out", required=True, help="Output folder path")
    parser.add_argument("--title", default="2026 Annual Business Review", help="Presentation title")
    parser.add_argument("--badge", default="FY26", help="Badge pill text")
    parser.add_argument("--subtitle", default="Full-funnel telemetry, cohort economics & action roadmap", help="Subtitle")
    parser.add_argument("--emblem", default="FY26", help="Center 2.5D orbital emblem text")
    parser.add_argument("--theme", choices=["emerald", "cobalt", "amber", "violet", "crimson"], default="emerald")
    args = parser.parse_args()

    repo_root = Path(__file__).resolve().parent.parent
    res_dir = repo_root / "resources"
    out_dir = Path(args.out).resolve()
    if out_dir.exists() and (not out_dir.is_dir() or any(out_dir.iterdir())):
        parser.error("--out must be a new or empty directory")

    for sub in ("assets/css", "assets/js", "assets/audio", "tools"):
        (out_dir / sub).mkdir(parents=True, exist_ok=True)
    shutil.copyfile(repo_root / "LICENSE", out_dir / "LICENSE")

    entry = (res_dir / "template.html").read_text(encoding="utf-8")
    entry = entry.replace("<title>Executive Data Deck</title>", f"<title>{html.escape(args.title)}</title>")
    entry = entry.replace('data-theme="emerald"', f'data-theme="{args.theme}"')
    (out_dir / "index.html").write_text(entry, encoding="utf-8")

    shutil.copyfile(res_dir / "cinema-stage.css", out_dir / "assets/css/stage.css")
    (out_dir / "assets/css/custom.css").write_text("/* Project-specific layout overrides */\n", encoding="utf-8")
    shutil.copyfile(res_dir / "plot-kit.js", out_dir / "assets/js/plots.js")
    shutil.copyfile(res_dir / "orbital-stage.js", out_dir / "assets/js/cosmos.js")

    core_code, composer_code, player_code = split_runtime((res_dir / "runtime-engine.js").read_text(encoding="utf-8"))
    (out_dir / "assets/js/core.js").write_text(core_code, encoding="utf-8")
    (out_dir / "assets/js/player.js").write_text(player_code, encoding="utf-8")

    deck_data = {
        "cineveritasLicense": "MIT",
        "theme": args.theme,
        "meta": {
            "title": args.title,
            "badge": args.badge,
            "subtitle": args.subtitle,
            "kicker": "DOCUMENTARY DATA BRIEFING · 配音与句级字幕",
        },
        "cosmos": {
            "emblem": args.emblem,
            "l1Label": "一级业务群",
            "l2Label": "二级单元",
            "leafLabel": "活跃客户",
        },
        "defaultSource": "草稿状态 · 数据来源与统计范围待补充",
    }
    (out_dir / "assets/js/data.js").write_text(
        "window.DECK_DATA = " + json.dumps(deck_data, ensure_ascii=False, indent=2) + ";\n",
        encoding="utf-8",
    )
    (out_dir / "assets/js/data-extra.js").write_text(
        "window.DECK_EXTRA = { hierarchy: [] };\n",
        encoding="utf-8",
    )

    starter_slides = composer_code + """
(function () {
  "use strict";
  const D = window.DECK_DATA;
  const { reveal } = Animator;

  SlideComposer.register({
    id: "home",
    section: "首页",
    label: "全景星轨",
    backdrop: "home",
    holds: [7500],
    mount: function (el) {
      el.innerHTML =
        '<div class="cd-hero-scrim"></div>' +
        '<div class="cd-hero-block">' +
          '<div class="cd-kicker cd-enter">EXECUTIVE DATA BRIEFING</div>' +
          '<h1 class="cd-hero-title cd-enter cd-blur"><small class="cd-num"></small></h1>' +
          '<p class="cd-hero-sub cd-enter"></p>' +
        "</div>";
      const title = el.querySelector(".cd-hero-title");
      title.prepend(document.createTextNode(D.meta.title));
      title.querySelector("small").textContent = D.meta.badge;
      el.querySelector(".cd-hero-sub").textContent = D.meta.subtitle;
      return [
        function () {
          OrbitalStage.playBoot();
          reveal(el.querySelectorAll(".cd-enter"), { delay: 500, stagger: 200 });
        },
      ];
    },
  });

  SlideComposer.register({
    id: "finale",
    section: "结论",
    label: "结语",
    backdrop: "finale",
    beam: true,
    className: "is-finale",
    holds: [7000],
    mount: function (el) {
      el.innerHTML =
        '<h2 class="cd-finale-line cd-enter cd-blur">汇报<em>草稿</em></h2>' +
        '<p class="cd-finale-sub cd-enter"></p>';
      el.querySelector(".cd-finale-sub").textContent = D.meta.title;
      return [
        function () {
          reveal(el.querySelectorAll(".cd-enter"), { delay: 400, stagger: 300 });
        },
      ];
    },
  });
})();
"""
    (out_dir / "assets/js/slides.js").write_text(starter_slides, encoding="utf-8")

    narration_seed = {
        "home": [{"cue": "星轨展开，主标题浮现", "text": f"各位好，这是{args.title}的草稿。"}],
        "finale": [{"cue": "光束转场进入结语", "text": "下一步补充数据、结论和行动安排。"}],
    }
    nar_file = out_dir / "tools/narration.json"
    nar_file.write_text(json.dumps(narration_seed, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    subprocess.run(
        [
            sys.executable,
            str(repo_root / "scripts/build_timeline.py"),
            "--input", str(nar_file),
            "--output", str(out_dir / "assets/js/timeline.js"),
            "--audio-dir", str(out_dir / "assets/audio"),
        ],
        check=True,
    )
    print(f"[OK] Scaffolded standalone deck at: {out_dir}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
