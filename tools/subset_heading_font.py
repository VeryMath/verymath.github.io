"""Subset Noto Serif SC to the glyphs used by the homepage headings.

Usage: python3 tools/subset_heading_font.py SOURCE_TTF OUTPUT_WOFF2
       python3 tools/subset_heading_font.py --latin SOURCE_TTF OUTPUT_WOFF2

With --latin the source is SourceSerif4[opsz,wght].ttf, instanced at weight
600 and optical size 32, and reduced to Basic Latin, Latin-1 and punctuation.
It supplies the Latin letters of headings and the VeryMath wordmark.


The source is the variable font NotoSerifSC[wght].ttf from google/fonts. It is
pinned to weight 600 and reduced to ASCII, common punctuation and every CJK
character that appears in the homepage sources. Characters added later fall
back to the system serif stack declared in assets/css/vm-home.css until this
script is run again.
"""

import re
import sys
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ROOT = Path(__file__).resolve().parents[1]
SOURCES = [ROOT / "index.md", ROOT / "_layouts" / "home.html", *sorted((ROOT / "_data").glob("*.json"))]
EXTRA = "“”‘’—–·•…、，。：；！？（）《》「」『』【】→↗←↑↓×∇∈≤≥−∂∫‖"


def used_characters():
    text = "".join(path.read_text(encoding="utf-8") for path in SOURCES)
    cjk = set(re.findall(r"[　-〿㐀-䶿一-鿿＀-￯]", text))
    ascii_range = {chr(code) for code in range(0x20, 0x7F)}
    return "".join(sorted(cjk | ascii_range | set(EXTRA)))


LATIN = "".join(chr(c) for c in list(range(0x20, 0x7F)) + list(range(0xA0, 0x100))) + "‘’“”–—…·•→↗←↓×−"


def main(source, output, latin=False):
    font = TTFont(source)
    axes = {"wght": 600, "opsz": 32} if latin else {"wght": 600}
    font = instancer.instantiateVariableFont(font, axes)
    options = subset.Options()
    options.flavor = "woff2"
    options.layout_features = ["kern", "liga", "palt", "vpal", "locl"]
    options.name_IDs = ["*"]
    options.notdef_outline = True
    subsetter = subset.Subsetter(options)
    subsetter.populate(text=LATIN if latin else used_characters())
    subsetter.subset(font)
    font.flavor = "woff2"
    font.save(output)


if __name__ == "__main__":
    if sys.argv[1] == "--latin":
        main(sys.argv[2], sys.argv[3], latin=True)
    else:
        main(sys.argv[1], sys.argv[2])
