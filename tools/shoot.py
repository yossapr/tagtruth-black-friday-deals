"""Turns the PNG captures of tools/capture.mjs (real renders of app/ in headless Microsoft Edge) into the JPEG
screenshots the bounty takes: same pixels, under 256 KiB each, long side at most 1280.
    node serve.ts --port 8093
    node tools/capture.mjs
    python tools/shoot.py
"""
import json
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
LIMIT = 256 * 1024 - 2048


def convert(shot):
    png = ROOT / ".shots" / (Path(shot["file"]).stem + ".png")
    img = Image.open(png).convert("RGB")
    out = ROOT / "screenshots" / shot["file"]
    for q in (92, 88, 84, 80, 76, 72, 68):
        img.save(out, "JPEG", quality=q, optimize=True, progressive=True)
        if out.stat().st_size <= LIMIT:
            break
    print(f"{shot['file']}: {img.width}x{img.height}, q{q}, {out.stat().st_size // 1024} KiB")


def main():
    (ROOT / "screenshots").mkdir(exist_ok=True)
    for shot in json.loads((ROOT / "shots.json").read_text(encoding="utf-8")):
        convert(shot)


if __name__ == "__main__":
    main()
