# Makes the fonts the strategy report PDF uses (worker/pdf.js) from the site's own web fonts (src/assets/fonts/).
# PDFs can't use variable web fonts, so this cuts fixed weights out of them as TrueType files in worker/fonts/.
# Only needed again if the site's fonts change. Needs fonttools and brotli:
#   python3 -m venv /tmp/fontvenv && /tmp/fontvenv/bin/pip install fonttools brotli
#   /tmp/fontvenv/bin/python scripts/pdf-fonts.py        (run from astro/)
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

SRC, OUT = Path('src/assets/fonts'), Path('worker/fonts')
OUT.mkdir(exist_ok=True)
CUTS = [
    ('fraunces-latin', 'fraunces-600.ttf', {'wght': 600, 'opsz': 72}),   # headings, as on the site
    ('instrument-sans-latin', 'instrument-sans-400.ttf', {'wght': 400}),
    ('instrument-sans-latin', 'instrument-sans-600.ttf', {'wght': 600}),
    ('instrument-sans-latin', 'instrument-sans-700.ttf', {'wght': 700}),
    ('caveat-latin', 'caveat-700.ttf', {'wght': 700}),                   # the handwritten notes
]
for src, out, axes in CUTS:
    font = TTFont(SRC / f'{src}.woff2')
    font.flavor = None
    inst = instantiateVariableFont(font, axes, updateFontNames=False)
    inst.save(OUT / out)
    print(out, (OUT / out).stat().st_size, 'bytes')
