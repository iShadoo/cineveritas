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


STRINGS = {
    "zh-CN": {
        "kicker": "DOCUMENTARY DATA BRIEFING · 配音与句级字幕",
        "l1": "一级业务群", "l2": "二级单元", "leaf": "活跃客户",
        "source": "草稿状态 · 数据来源与统计范围待补充",
        "home_section": "首页", "home_label": "全景星轨",
        "finale_section": "结论", "finale_label": "结语",
        "finale_html": "汇报<em>草稿</em>",
        "home_cue": "星轨展开，主标题浮现", "home_text": "各位好，这是{title}的草稿。",
        "finale_cue": "光束转场进入结语", "finale_text": "下一步补充数据、结论和行动安排。",
    },
    "en": {
        "kicker": "DOCUMENTARY DATA BRIEFING · VOICEOVER & CAPTIONS",
        "l1": "Business group", "l2": "Unit", "leaf": "Active customers",
        "source": "Draft · data source and scope to be added",
        "home_section": "Home", "home_label": "Overview",
        "finale_section": "Close", "finale_label": "Closing",
        "finale_html": "Briefing <em>Draft</em>",
        "home_cue": "Orbit expands, title fades in", "home_text": "Welcome. This is a draft of {title}.",
        "finale_cue": "Beam transition into the close", "finale_text": "Next, add the data, conclusions and action plan.",
    },
}


def main() -> int:
    parser = argparse.ArgumentParser(description="Initialize a standalone Cinematic Data Deck project")
    parser.add_argument("--out", required=True, help="Output folder path")
    parser.add_argument("--title", default="2026 Annual Business Review", help="Presentation title")
    parser.add_argument("--badge", default="FY26", help="Badge pill text")
    parser.add_argument("--subtitle", default="Full-funnel telemetry, cohort economics & action roadmap", help="Subtitle")
    parser.add_argument("--emblem", default="FY26", help="Center 2.5D orbital emblem text")
    parser.add_argument("--theme", choices=["emerald", "cobalt", "amber", "violet", "crimson"], default="emerald")
    parser.add_argument("--lang", choices=sorted(STRINGS), default="zh-CN", help="Starter UI / narration language")
    args = parser.parse_args()
    s = STRINGS[args.lang]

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
    entry = entry.replace('lang="zh-CN"', f'lang="{args.lang}"', 1)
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
            "kicker": s["kicker"],
        },
        "cosmos": {
            "emblem": args.emblem,
            "l1Label": s["l1"],
            "l2Label": s["l2"],
            "leafLabel": s["leaf"],
        },
        "defaultSource": s["source"],
    }
    (out_dir / "assets/js/data.js").write_text(
        "window.DECK_DATA = " + json.dumps(deck_data, ensure_ascii=False, indent=2) + ";\n",
        encoding="utf-8",
    )
    (out_dir / "assets/js/data-extra.js").write_text(
        "window.DECK_EXTRA = { hierarchy: [] };\n",
        encoding="utf-8",
    )

    starter_slides = composer_code + ("""
(function () {
  "use strict";
  const D = window.DECK_DATA;
  const { reveal } = Animator;

  SlideComposer.register({
    id: "home",
    section: __HOME_SECTION__,
    label: __HOME_LABEL__,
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
    section: __FINALE_SECTION__,
    label: __FINALE_LABEL__,
    backdrop: "finale",
    beam: true,
    className: "is-finale",
    holds: [7000],
    mount: function (el) {
      el.innerHTML =
        '<h2 class="cd-finale-line cd-enter cd-blur">' + __FINALE_HTML__ + '</h2>' +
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
""")
    for key, value in {
        "__HOME_SECTION__": s["home_section"], "__HOME_LABEL__": s["home_label"],
        "__FINALE_SECTION__": s["finale_section"], "__FINALE_LABEL__": s["finale_label"],
        "__FINALE_HTML__": s["finale_html"],
    }.items():
        starter_slides = starter_slides.replace(key, json.dumps(value, ensure_ascii=False))
    (out_dir / "assets/js/slides.js").write_text(starter_slides, encoding="utf-8")

    narration_seed = {
        "home": [{"cue": s["home_cue"], "text": s["home_text"].format(title=args.title)}],
        "finale": [{"cue": s["finale_cue"], "text": s["finale_text"]}],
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
