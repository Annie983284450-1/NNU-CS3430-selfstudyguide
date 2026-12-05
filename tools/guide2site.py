#!/usr/bin/env python3
"""Turn one week's self-study guide (the pandoc .md Annie already keeps) into
a set of MkDocs pages.

    python3 tools/guide2site.py W05 path/to/W05_..._SelfStudy.md path/to/W05_SelfStudy_figs

Writes docs/<week>/{index,class-1,class-2,review,appendix}.md and copies the
figures to docs/<week>/figs/. The guide .md stays the single source of truth;
this script never edits it.

What it changes on the way (and why):
  1. Splits the one long file into pages at the `# <class>` headings and at
     the tail (exercises, appendix), so the left sidebar can list them.
  2. Drops the hand-made `## Contents` list (the sidebar and the right-hand
     table of contents replace it) but keeps the label legend paragraph.
  3. Rewrites every `(#id)` link to `(<page>.md#id)` so cross-links still
     work after the split, and turns plain-text "Section 3.5", "Extra 4",
     "Chapter 2", "Appendix A" into links to the same anchors.
  4. Wraps every standalone image in <figure> with a visible <figcaption>,
     because Python-Markdown (unlike pandoc) does not show the alt text.
  5. Turns the `[Problem]`, `[Concept]`, ... labels in headings into badges,
     keeping the plain text for the tables of contents (data-toc-label).
  6. Folds each "The program behind Figures ... (you can skip this listing)"
     block into a collapsible box.
"""
import re
import fold_answers
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DOCS = ROOT / "docs"

HEADING = re.compile(r"^(#{1,6})\s+(.*?)\s*(\{#([A-Za-z0-9_-]+)\})?\s*$")
IMAGE = re.compile(r"^!\[(?P<cap>.*)\]\((?P<src>[^)\s]+)\)(?P<attr>\{[^}]*\})?\s*$")
LABEL = re.compile(r"\[(Problem|Concept|Worked example|Real kernel|Real machine|"
                   r"Check yourself|Your turn|Roadmap|Summary|Deeper(?:, Q\d)?)\]")

LABEL_CLASS = {
    "Problem": "problem", "Concept": "concept", "Worked example": "example",
    "Real kernel": "kernel", "Real machine": "machine", "Check yourself": "check",
    "Your turn": "check", "Roadmap": "roadmap", "Summary": "summary",
}


def slug_class(label: str) -> str:
    if label.startswith("Deeper"):
        return "deeper"
    return LABEL_CLASS[label]


def read_front_matter(lines):
    """pandoc YAML block: title / subtitle."""
    meta = {}
    if lines and lines[0].strip() == "---":
        i = 1
        while i < len(lines) and lines[i].strip() != "---":
            m = re.match(r'^(\w+):\s*"?(.*?)"?\s*$', lines[i])
            if m:
                meta[m.group(1)] = m.group(2).replace('\\"', '"')
            i += 1
        return meta, lines[i + 1:]
    return meta, lines


def split_pages(lines):
    """Return list of (page_key, page_title, lines). Tracks code fences so a
    `#include` inside a listing is never mistaken for a heading."""
    pages = []
    cur_key, cur_title, cur = "index", None, []
    in_fence = False
    class_n = 0
    tail_started = False
    seen_extras = False

    def flush():
        nonlocal cur
        if cur:
            pages.append((cur_key, cur_title, cur))
        cur = []

    for line in lines:
        if line.startswith("```"):
            in_fence = not in_fence
            cur.append(line)
            continue
        m = HEADING.match(line) if not in_fence else None
        if m:
            level, text, _, hid = m.group(1), m.group(2), m.group(3), m.group(4)
            if level == "#":
                flush()
                class_n += 1
                cur_key, cur_title = f"class-{class_n}", text
            elif level == "##" and hid and hid.startswith("extras"):
                seen_extras = True
            elif (level == "##" and (seen_extras or class_n > 0) and not tail_started
                  and hid and (hid.startswith("the") or hid == "exercises")):
                # the tail starts at the first `the-...`/`exercises` heading after a class has begun
                # (11-04: a week with no Extras block, such as W10 with its optional slides left out,
                # still gets its review page; every earlier week has Extras, so its split is unchanged)
                flush()
                tail_started = True
                cur_key, cur_title = "review", "Exercises and answers"
            elif level == "##" and hid and hid.startswith("appendix"):
                flush()
                cur_key, cur_title = "appendix", text
        cur.append(line)
    flush()
    return pages


def collect_ids(pages):
    """id -> page file, for every heading with an explicit {#id}."""
    ids = {}
    for key, _, lines in pages:
        in_fence = False
        for line in lines:
            if line.startswith("```"):
                in_fence = not in_fence
                continue
            m = HEADING.match(line) if not in_fence else None
            if m and m.group(4):
                ids[m.group(4)] = f"{key}.md"
    return ids


def ref_target(kind, num, ids):
    """'Section', '3.5' -> 'sec-3-5' if such a heading exists."""
    if kind == "Section":
        hid = "sec-" + num.replace(".", "-")
    elif kind == "Extra":
        hid = f"extra-{num}"
    elif kind == "Chapter":
        hid = f"chapter-{num}"
    elif kind == "Appendix":
        hid = f"appendix-{num.lower()}"
    elif kind in ("Answer", "Exercise"):
        # fold_answers.py gives the review page one `### Exercise N {#exercise-N}` per exercise and puts the
        # answer in a <details id="answer-N"> under it, so a numbered reference lands on that exercise.
        hid = f"{kind.lower()}-{num}"
        if "exercises" in ids and num.isdigit():
            ids.setdefault(hid, ids["exercises"])
    else:
        return None
    return hid if hid in ids else None


PROSE_REF = re.compile(r"\b(Section|Extra|Chapter|Appendix|Answer|Exercise) ([0-9]+(?:\.[0-9]+)?|[A-Z])\b(?![^\[]*\]\()")


def link_prose_refs(text, ids, this_page):
    """Link 'Section 3.5' etc. Skips text already inside [..](..) links and
    inline code spans."""
    out = []
    # protect inline code and existing links
    parts = re.split(r"(`[^`]*`|\[[^\]]*\]\([^)]*\))", text)
    for i, part in enumerate(parts):
        if i % 2 == 1:
            out.append(part)
            continue

        def repl(m):
            hid = ref_target(m.group(1), m.group(2), ids)
            if not hid:
                return m.group(0)
            page = ids[hid]
            href = f"#{hid}" if page == this_page else f"{page}#{hid}"
            return f"[{m.group(0)}]({href})"
        if "appendix-a-operators" in ids:
            part = re.sub(r"\bAppendix A, the four bit operators\b(?![^\[]*\]\()",
                          lambda m: "[%s](%s#appendix-a-operators)" % (m.group(0), "" if ids["appendix-a-operators"] == this_page else ids["appendix-a-operators"]), part)
        part = PROSE_REF.sub(repl, part)

        def repl_list(m):
            # "Sections 3.1, 3.2 and 3.5" / "Extras 1 to 5": link each number
            kind = "Section" if m.group(1) == "Sections" else "Extra"
            def one(n):
                hid = ref_target(kind, n.group(0), ids)
                if not hid:
                    return n.group(0)
                page = ids[hid]
                href = f"#{hid}" if page == this_page else f"{page}#{hid}"
                return f"[{n.group(0)}]({href})"
            return m.group(1) + " " + re.sub(r"[0-9]+(?:\.[0-9]+)?", one, m.group(2))
        part = re.sub(r"\b(Sections|Extras) ((?:[0-9]+(?:\.[0-9]+)?)(?:(?:, | and | to )[0-9]+(?:\.[0-9]+)?)+)", repl_list, part)
        out.append(part)
    return "".join(out)


def rewrite_anchor_links(text, ids, this_page):
    def repl(m):
        hid = m.group(1)
        page = ids.get(hid)
        if page is None or page == this_page:
            return m.group(0)
        return f"]({page}#{hid})"
    return re.sub(r"\]\(#([A-Za-z0-9_-]+)\)", repl, text)


FENCE = re.compile(r"^```\{([^}]*)\}\s*$")


def fence_for_site(line):
    """pandoc's fence attributes -> Material's.
    ```{.c .numberLines startFrom="437" hl="438 440"}  ->  ```c linenums="437" hl_lines="2 4"
    (hl_lines counts from the first line of the block; hl in the guide uses the file's own numbers).
    ```{.text}  ->  ```text"""
    m = FENCE.match(line)
    if not m:
        return line
    attrs = m.group(1)
    classes = re.findall(r"\.([A-Za-z0-9_-]+)", attrs)
    kv = dict(re.findall(r'([A-Za-z]+)="([^"]*)"', attrs))
    lang = next((c for c in classes if c != "numberLines"), "text")
    parts = ["```" + lang]
    start = int(kv.get("startFrom", "1"))
    if "numberLines" in classes:
        parts.append(f'linenums="{start}"')
    if "hl" in kv:
        rel = [str(int(n) - start + 1) for n in kv["hl"].split()]
        parts.append('hl_lines="' + " ".join(rel) + '"')
    return " ".join(parts)


def badge_heading(level, text, hid):
    plain = text
    m = LABEL.search(text)
    if m:
        label = m.group(1)
        cls = slug_class(label)
        text = text[:m.start()] + f'<span class="lbl lbl-{cls}">{label}</span>' + text[m.end():]
    attrs = []
    if hid:
        attrs.append(f"#{hid}")
    if m:
        attrs.append(f'data-toc-label="{plain}"')
    attr = " {" + " ".join(attrs) + "}" if attrs else ""
    return f"{level} {text}{attr}"


# A blockquote whose paragraphs open with a bold label becomes boxes on the site (the guide .md keeps
# the plain blockquote, which reads fine in the Canvas HTML too). Checkpoints: Settled / Still open /
# You should now be able to. Cruxes: "The crux: ...". A bold line alone over a list: a titled box.
CALLOUT_KINDS = [
    (re.compile(r"^Settled\.?$"), "settled"),
    (re.compile(r"^(Left|Still) open\b.*\.$"), "open"),
    (re.compile(r"^You should now be able to$"), "able"),
    (re.compile(r"^The crux\b.*"), "crux"),
]


def callout_quote(group):
    """group: consecutive '>' lines. Returns site lines, or None to leave the blockquote alone."""
    body = [g[1:].lstrip() if g.startswith("> ") else g[1:] for g in group]
    paras, cur = [], []
    for b in body:
        if b.strip() == "":
            if cur:
                paras.append(cur); cur = []
        else:
            cur.append(b)
    if cur:
        paras.append(cur)
    out = []
    k = 0
    while k < len(paras):
        para = paras[k]
        m = re.match(r"^\*\*(.+?)\*\*\s*(.*)$", para[0])
        if not m:
            return None
        label, rest = m.group(1).strip(), m.group(2)
        if not rest and len(para) == 1 and k + 1 < len(paras):
            # a bold title alone, with the next paragraph (e.g. a list) as its body
            out.append(f'!!! roadmap "{label}"')
            out.append("")
            out += ["    " + l for l in paras[k + 1]]
            out.append("")
            k += 2
            continue
        kind = next((kd for rx, kd in CALLOUT_KINDS if rx.match(label)), None)
        if kind is None:
            return None
        title = label.rstrip(".")
        if kind == "able" and rest:
            rest = rest[0].upper() + rest[1:]
        out.append(f'!!! {kind} "{title}"')
        out.append("")
        out += ["    " + l for l in ([rest] if rest else []) + para[1:]]
        out.append("")
        k += 1
    return out


def convert_page(key, title, lines, ids, meta, week, legend):
    this_page = f"{key}.md"
    out = []
    in_fence = False
    in_listing = False      # inside a collapsible "program behind" block
    skip_contents = False

    def close_listing():
        nonlocal in_listing
        in_listing = False

    # page-level heading
    if key == "index":
        out.append(f"# {meta.get('title', week)}")
        out.append("")
        out.append(f"*{meta.get('subtitle', '')}*")
        out.append("")

    i = 0
    while i < len(lines):
        line = lines[i]
        if line.startswith("```"):
            if not in_fence:
                line = fence_for_site(line)
            in_fence = not in_fence
            out.append(("    " if in_listing else "") + line)
            i += 1
            continue
        if in_fence:
            out.append(("    " if in_listing else "") + line)
            i += 1
            continue

        m = HEADING.match(line)
        if m:
            level, text, hid = m.group(1), m.group(2), m.group(4)
            close_listing()
            if hid == "contents":
                # the Contents list and the label legend are dropped: the sidebar replaces the list,
                # and the home page explains the labels once for every week
                skip_contents = True
                i += 1
                continue
            skip_contents = False
            # listing block -> collapsible
            if level == "####" and text.startswith("The program behind"):
                in_listing = True
                out.append(f'??? note "{text}"')
                out.append("")
                i += 1
                continue
            # level adjustments per page type
            if key == "index":
                pass                                   # ## stays ##
            elif key.startswith("class"):
                pass                                   # # class, ## chapter, ### section
            elif key == "review":
                if not any(l.startswith("# ") for l in out):
                    out.append(f"# {title}")
                    out.append("")
            elif key == "appendix":
                if level == "##":
                    level = "#"
                elif level == "####":
                    level = "##"
            if key == "review" and level == "##":
                pass
            if out and out[-1].strip():
                out.append("")
            out.append(badge_heading(level, text, hid))
            out.append("")
            i += 1
            continue

        if skip_contents:
            # keep the legend paragraph, drop the list
            if line.startswith("- ") or line.startswith("    ") or not line.strip():
                i += 1
                continue
            i += 1
            continue

        im = IMAGE.match(line)
        if im:
            cap = im.group("cap")
            src = im.group("src")
            src = "figs/" + Path(src).name
            attr = im.group("attr") or ""
            cap_md = link_prose_refs(rewrite_anchor_links(cap, ids, this_page), ids, this_page)
            pre = "    " if in_listing else ""
            out.append(pre + '<figure markdown="1">')
            out.append(pre + f"![{cap}]({src}){attr}")
            out.append(pre + '<figcaption markdown="1">' + cap_md + "</figcaption>")
            out.append(pre + "</figure>")
            i += 1
            continue

        if line.startswith("> **") and not in_listing:
            j = i
            while j < len(lines) and lines[j].startswith(">"):
                j += 1
            boxes = callout_quote(lines[i:j])
            if boxes is not None:
                if out and out[-1].strip():
                    out.append("")
                for b in boxes:
                    b = link_prose_refs(rewrite_anchor_links(b, ids, this_page), ids, this_page)
                    out.append(b)
                i = j
                continue

        text = rewrite_anchor_links(line, ids, this_page)
        text = link_prose_refs(text, ids, this_page)
        out.append(("    " if in_listing else "") + text)
        i += 1

    # collapse runs of blank lines
    cleaned = []
    for l in out:
        if l.strip() == "" and cleaned and cleaned[-1].strip() == "":
            continue
        cleaned.append(l)
    return "\n".join(cleaned).rstrip() + "\n"


def convert_qa(qa_path, qa_figs, ids, outdir):
    """A standalone Q&A document (W04_Paging_QA.md) becomes qa.md: its Contents block is dropped, the recap
    blockquotes become admonitions, figures are numbered Q.n and wrapped like the guide's, and every
    "Section 4.3", "Extra 13", "Answer 13", "Appendix A, the four bit operators" becomes a link into the
    week's pages. The master's own `## Q&A` section is then left off the review page (see convert_page)."""
    lines = qa_path.read_text(encoding="utf-8").splitlines()
    meta, body = read_front_matter(lines)
    (outdir / "qa_figs").mkdir(exist_ok=True)
    for f in qa_figs.iterdir():
        if f.is_file():
            shutil.copy2(f, outdir / "qa_figs" / f.name)
    this_page = "qa.md"
    out = [f"# {meta.get('title', 'Q&A')}", ""]
    if meta.get("subtitle"):
        out += [f"*{meta['subtitle']}*", ""]
    # the Contents list carries a short title per question: keep it as the table-of-contents label
    short = dict(re.findall(r"\[(Q\d+\. [^\]]*)\]\(#(q\d+)\)", "\n".join(body)))
    short = {hid: title for title, hid in short.items()}
    skipping = False
    for line in body:
        m = HEADING.match(line)
        if m and m.group(1) == "##" and m.group(2).startswith("Contents"):
            skipping = True
            continue
        if skipping:
            if m and m.group(1) == "##":
                skipping = False
            else:
                continue
        if m:
            if m.group(4) in short:
                label = short[m.group(4)].replace('"', "'")
                line = f'{m.group(1)} {m.group(2)} {{#{m.group(4)} data-toc-label="{label}"}}'
            out.append(line)
            continue
        if line.startswith("> **Recap.**"):
            out.append('!!! abstract "Recap"')
            out.append("")
            out.append("    " + line[len("> **Recap.** "):])
            continue
        im = IMAGE.match(line)
        if im:
            cap = re.sub(r"^Figure (\d+)\. ", r"Figure Q.\1. ", im.group("cap"))
            src = "qa_figs/" + Path(im.group("src")).name
            attr = im.group("attr") or ""
            out.append('<figure markdown="1">')
            out.append(f"![{cap}]({src}){attr}")
            out.append('<figcaption markdown="1">' + link_prose_refs(cap, ids, this_page) + "</figcaption>")
            out.append("</figure>")
            continue
        if FENCE.match(line):          # a numbered listing keeps its line numbers on the site, as in the class pages
            out.append(fence_for_site(line))
            continue
        text = re.sub(r"\bFigure (\d+)(?!\d)(?!\.\d)", r"Figure Q.\1", line)
        out.append(link_prose_refs(rewrite_anchor_links(text, ids, this_page), ids, this_page))
    cleaned = []
    for l in out:
        if l.strip() == "" and cleaned and cleaned[-1].strip() == "":
            continue
        cleaned.append(l)
    (outdir / "qa.md").write_text("\n".join(cleaned).rstrip() + "\n", encoding="utf-8")
    print(f"qa.md from {qa_path.name}: {sum(1 for _ in (outdir / 'qa_figs').iterdir())} figures")


def main():
    week, md_path, figs_path = sys.argv[1], Path(sys.argv[2]), Path(sys.argv[3])
    qa = (Path(sys.argv[5]), Path(sys.argv[6])) if len(sys.argv) > 6 and sys.argv[4] == "--qa" else None
    wk = week.lower()
    lines = md_path.read_text(encoding="utf-8").splitlines()
    meta, body = read_front_matter(lines)
    pages = split_pages(body)
    ids = collect_ids(pages)

    outdir = DOCS / wk
    if outdir.exists():
        shutil.rmtree(outdir)
    (outdir / "figs").mkdir(parents=True)
    for f in figs_path.iterdir():
        if f.is_file():
            shutil.copy2(f, outdir / "figs" / f.name)

    for key, title, plines in pages:
        if qa and key == "review":
            plines = drop_block(plines, "student-questions")
        text = convert_page(key, title, plines, ids, meta, week, None)
        if key == "review":
            text, n_folded = fold_answers.fold(text)
            if n_folded:
                print(f"{wk}/review.md: {n_folded} answers folded under their exercises")
        (outdir / f"{key}.md").write_text(text, encoding="utf-8")
        print(f"{wk}/{key}.md  {len(plines)} lines  ({title or meta.get('title')})")
    print(f"{len(ids)} anchors, {sum(1 for _ in (outdir / 'figs').iterdir())} figures")
    if qa:
        convert_qa(qa[0], qa[1], ids, outdir)
    check_no_slide_refs(wk, outdir)


# The site must stand on its own, without the lecture decks: no page may point at a slide.
# Numbered references ("slide 15", "From slide 6") stop the build for every week. Weeks listed in
# NO_DECK_WORDS (their figures redrawn, their prose rewritten) also may not say "slide", "deck" or "PowerPoint".
SLIDE_NUM = re.compile(r"\bslides?\s+\d+", re.I)
DECK_WORD = re.compile(r"\b(slides?|decks?|deck's|PowerPoint)\b(?! (right|left|up|down|every|over|toward|into|along|bits|that|them|it|the|n)\b)", re.I)
NO_DECK_WORDS = {"w01","w02","w03","w04","w05", "w06", "w07", "w08", "w09", "w10", "w11", "w12", "w13"}


def check_no_slide_refs(wk, outdir):
    bad = []
    for page in sorted(outdir.glob("*.md")):
        for n, line in enumerate(page.read_text(encoding="utf-8").splitlines(), 1):
            if SLIDE_NUM.search(line) or (wk in NO_DECK_WORDS and DECK_WORD.search(line)):
                bad.append(f"  {page.name}:{n}: {line.strip()[:140]}")
    if bad:
        sys.exit(f"{wk}: the site must not refer to slides; fix the guide master:\n" + "\n".join(bad))


def drop_block(plines, hid):
    """Remove one `## ... {#hid}` block (up to the next `## ` heading) from a page's lines."""
    out, skipping, in_fence = [], False, False
    for line in plines:
        if line.startswith("```"):
            in_fence = not in_fence
        m = HEADING.match(line) if not in_fence else None
        if m and m.group(1) == "##":
            skipping = (m.group(4) == hid)
        if not skipping:
            out.append(line)
    return out


if __name__ == "__main__":
    main()
