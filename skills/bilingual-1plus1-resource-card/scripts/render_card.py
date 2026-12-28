#!/usr/bin/env python3
"""Render a bilingual, translation-friendly 1+1 resource card (1080x1350 PNG).

Usage:
  python3 render_card.py card.json out.png [--html out.html] [--scale 1]

card.json keys:
  brand, theme_en, title_zh, subtitle_zh,
  main_name, main_url, main_desc_zh, main_desc_en,
  gem_name, gem_url, gem_desc_zh, gem_desc_en,
  footer_zh, footer_en, date
Template: ../templates/card-template.html (relative to this script).
Needs headless Chrome/Chromium (google-chrome, chromium or CHROME_BIN).
"""
from __future__ import annotations

import html
import json
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path
from urllib.parse import urlparse

HERE = Path(__file__).resolve().parent
TEMPLATE = HERE.parent / "templates" / "card-template.html"

KEYS = [
    "brand", "theme_en", "title_zh", "subtitle_zh",
    "main_name", "main_desc_zh", "main_desc_en",
    "gem_name", "gem_desc_zh", "gem_desc_en",
    "footer_zh", "footer_en", "date",
]


def domain(url: str) -> str:
    host = urlparse(url.strip()).netloc.lower()
    return host[4:] if host.startswith("www.") else host


def find_chrome() -> str:
    for name in [os.environ.get("CHROME_BIN"), "google-chrome", "google-chrome-stable", "chromium", "chromium-browser"]:
        if name and (Path(name).exists() or shutil.which(name)):
            return name
    raise SystemExit("Chrome/Chromium not found; set CHROME_BIN")


def main() -> None:
    argv = sys.argv[1:]
    valued = {"--html", "--scale"}
    args, skip = [], False
    for a in argv:
        if skip:
            skip = False
            continue
        if a in valued:
            skip = True
            continue
        if a.startswith("--"):
            continue
        args.append(a)
    if len(args) != 2:
        raise SystemExit(__doc__)
    scale = "1"
    if "--scale" in sys.argv:
        scale = sys.argv[sys.argv.index("--scale") + 1]
    data = json.loads(Path(args[0]).read_text(encoding="utf-8"))
    missing = [k for k in KEYS + ["main_url", "gem_url"] if not str(data.get(k, "")).strip()]
    if missing:
        raise SystemExit("missing fields: " + ", ".join(missing))
    page = TEMPLATE.read_text(encoding="utf-8")
    for k in KEYS:
        page = page.replace("{{" + k.upper() + "}}", html.escape(str(data[k])))
    page = page.replace("{{MAIN_DOMAIN}}", html.escape(domain(data["main_url"])))
    page = page.replace("{{GEM_DOMAIN}}", html.escape(domain(data["gem_url"])))
    if "{{" in page:
        raise SystemExit("unfilled placeholder left in card")
    out = Path(args[1]).resolve()
    if "--html" in sys.argv:
        html_path = Path(sys.argv[sys.argv.index("--html") + 1]).resolve()
    else:
        html_path = Path(tempfile.mkdtemp()) / "card.html"
    html_path.write_text(page, encoding="utf-8")
    subprocess.run(
        [find_chrome(), "--headless=new", "--no-sandbox", "--disable-gpu", "--hide-scrollbars",
         f"--force-device-scale-factor={scale}", "--window-size=1080,1350",
         f"--screenshot={out}", html_path.as_uri()],
        check=True, capture_output=True,
    )
    print(f"wrote {out}")


if __name__ == "__main__":
    main()
