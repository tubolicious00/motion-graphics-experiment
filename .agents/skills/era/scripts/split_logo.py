#!/usr/bin/env python3
"""Split the Automation ERA logo SVG into one SVG per top-level group.

Usage: python split_logo.py <logo.svg> <outdir>

Each output keeps the original <defs>, viewBox and the outer translate transform,
so all pieces share the same coordinate space and stack exactly into the full mark.
"""
import re
import sys
from pathlib import Path


def main(src: str, outdir: str) -> None:
    text = Path(src).read_text(encoding="utf-8")
    head = re.search(r"<svg[^>]*>", text).group(0)
    defs = re.search(r"<defs>.*?</defs>", text, re.S).group(0)
    outer = re.search(r'<g id="reference-a"([^>]*)>', text)
    outer_attrs = outer.group(1) if outer else ""

    # top-level groups inside reference-a (they are not nested further)
    groups = re.findall(r'<g id="([a-z0-9-]+)">(.*?)</g>', text, re.S)
    groups = [(gid, body) for gid, body in groups if gid != "reference-a"]
    if not groups:
        sys.exit("no groups found")

    out = Path(outdir)
    out.mkdir(parents=True, exist_ok=True)
    for gid, body in groups:
        svg = f'{head}\n{defs}<g id="reference-a"{outer_attrs}><g id="{gid}">{body}</g></g>\n</svg>\n'
        (out / f"{gid}.svg").write_text(svg, encoding="utf-8")
        print(f"wrote {out / (gid + '.svg')}")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2])
