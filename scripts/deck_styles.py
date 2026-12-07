"""Resolve the presentation style without changing the evidence plan."""

import re


STYLES = ("cinematic", "board", "operations", "consulting", "benchmark", "data-story")
STYLE_OPTIONS = ("auto", *STYLES)

STYLE_CUES = tuple((style, re.compile(cues, re.IGNORECASE)) for style, cues in (
    ("benchmark", r"行业对标|对标|同业|标杆|行业基准|\b(?:benchmark\w*|peer comparison|competitive comparison|industry baseline)\b"),
    ("consulting", r"咨询|方案比选|方案论证|商业论证|项目立项|投资论证|转型方案|\b(?:consulting|option appraisal|alternatives analysis|business case|investment proposal|strategy proposal)\b"),
    ("data-story", r"图文数据故事|数据故事|数据新闻|专题报道|公众解读|公共传播|公众号|\b(?:data stor(?:y|ies|ytelling)|data journalism|public outreach|public explainer|editorial feature)\b"),
    ("board", r"董事会|董事|管理层|高管|投委会|股东会|\b(?:board(?: of directors)?|executive committee|executives|leadership team|investment committee)\b"),
    ("operations", r"运营|营运|运维|复盘|周会|班组|一线|值班|排查|\b(?:operations?|operational|incident review|postmortem|frontline|weekly review)\b"),
    ("cinematic", r"电影叙事|发布会|现场演讲|年会|沉浸|\b(?:cinematic|keynote|live presentation|launch event)\b"),
))


def resolve_style(meta, brief, override=None):
    """Return the resolved style ID and the source of its choice."""
    selected = meta.get("style", "auto") if override is None else override
    if selected not in STYLE_OPTIONS:
        raise ValueError(f"Unknown report style: {selected!r}")
    purpose = meta.get("purpose", "")
    if "purpose" in meta and (not isinstance(purpose, str) or not purpose.strip()):
        raise ValueError("meta.purpose must be nonempty text")
    if selected != "auto":
        return selected, "cli" if override is not None else "plan"

    for text in (purpose, brief["audience"], brief["decision"]):
        for style, pattern in STYLE_CUES:
            if pattern.search(text):
                return style, "auto"
    return "cinematic", "auto"
