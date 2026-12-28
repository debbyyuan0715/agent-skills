#!/usr/bin/env python3
"""Add one daily 1+1 pair to data/resources.json, rebuild the site, optionally push.

Example:
  python3 scripts/add_pair.py \
    --date 2026-12-29 \
    --theme-zh "主題" --theme-en "Theme" \
    --main-name "Name" --main-url "https://example.com/" \
    --main-zh "說明" --main-en "Description" \
    --gem-name "Name" --gem-url "https://example.org/" \
    --gem-zh "說明" --gem-en "Description" \
    --category learning \
    --push
"""
from __future__ import annotations

import argparse
import json
import re
import subprocess
import sys
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data" / "resources.json"
BUILD = ROOT / "build.py"

CATEGORIES = {"learning", "books", "tools", "design", "privacy", "data", "finance", "ai"}


def norm_url(url: str) -> str:
    return url.strip().rstrip("/").lower()


def slug(name: str, url: str) -> str:
    base = re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")
    if not base:
        host = urlparse(url).netloc.lower().replace("www.", "")
        base = re.sub(r"[^a-z0-9]+", "-", host).strip("-") or "resource"
    return base[:48]


def unique_id(existing: set[str], name: str, url: str) -> str:
    base = slug(name, url)
    candidate = base
    n = 2
    while candidate in existing:
        candidate = f"{base}-{n}"
        n += 1
    return candidate


def check_url(url: str, label: str) -> str:
    url = url.strip()
    parsed = urlparse(url)
    if parsed.scheme not in ("http", "https") or not parsed.netloc:
        raise SystemExit(f"{label} must be an http(s) URL: {url}")
    return url


def find_by_url(resources: list[dict], url: str) -> dict | None:
    key = norm_url(url)
    for item in resources:
        if norm_url(item["url"]) == key:
            return item
    return None


def upsert(resources: list[dict], *, name: str, url: str, tier: str, category: str, desc_zh: str, desc_en: str, added: str) -> tuple[dict, bool]:
    found = find_by_url(resources, url)
    if found:
        return found, False
    ids = {item["id"] for item in resources}
    item = {
        "id": unique_id(ids, name, url),
        "name": name.strip(),
        "name_en": name.strip(),
        "url": url,
        "tier": tier,
        "category": category,
        "desc_zh": desc_zh.strip(),
        "desc_en": desc_en.strip(),
        "added_date": added,
    }
    resources.append(item)
    return item, True


def pair_exists(pairs: list[dict], date: str, main_id: str, gem_id: str) -> bool:
    for pair in pairs:
        if pair.get("date") == date and pair.get("mainstream_id") == main_id and pair.get("gem_id") == gem_id:
            return True
    return False


def git(args: list[str]) -> None:
    subprocess.run(["git", *args], cwd=ROOT, check=True)


def main() -> None:
    p = argparse.ArgumentParser(description="Add a 1+1 pair and rebuild the free-resources site.")
    p.add_argument("--date", required=True, help="YYYY-MM-DD")
    p.add_argument("--theme-zh", required=True)
    p.add_argument("--theme-en", required=True)
    p.add_argument("--main-name", required=True)
    p.add_argument("--main-url", required=True)
    p.add_argument("--main-zh", required=True)
    p.add_argument("--main-en", required=True)
    p.add_argument("--gem-name", required=True)
    p.add_argument("--gem-url", required=True)
    p.add_argument("--gem-zh", required=True)
    p.add_argument("--gem-en", required=True)
    p.add_argument("--category", required=True)
    p.add_argument("--push", action="store_true", help="git add, commit, and push origin main")
    args = p.parse_args()

    if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", args.date):
        raise SystemExit("--date must be YYYY-MM-DD")
    category = args.category.strip().lower()
    if category not in CATEGORIES:
        raise SystemExit(f"--category must be one of: {', '.join(sorted(CATEGORIES))}")

    main_url = check_url(args.main_url, "--main-url")
    gem_url = check_url(args.gem_url, "--gem-url")
    if norm_url(main_url) == norm_url(gem_url):
        raise SystemExit("mainstream and hidden-gem URLs must be different")

    data = json.loads(DATA.read_text(encoding="utf-8"))
    resources = data.setdefault("resources", [])
    pairs = data.setdefault("pairs", [])

    main_item, main_added = upsert(
        resources,
        name=args.main_name,
        url=main_url,
        tier="mainstream",
        category=category,
        desc_zh=args.main_zh,
        desc_en=args.main_en,
        added=args.date,
    )
    gem_item, gem_added = upsert(
        resources,
        name=args.gem_name,
        url=gem_url,
        tier="gem",
        category=category,
        desc_zh=args.gem_zh,
        desc_en=args.gem_en,
        added=args.date,
    )

    added_pair = False
    if pair_exists(pairs, args.date, main_item["id"], gem_item["id"]):
        print(f"pair already recorded for {args.date}: {main_item['name']} + {gem_item['name']}")
    else:
        next_number = max([int(pair.get("number") or 0) for pair in pairs] or [0]) + 1
        pairs.append(
            {
                "id": f"pair-{next_number:02d}",
                "number": next_number,
                "date": args.date,
                "theme_zh": args.theme_zh.strip(),
                "theme_en": args.theme_en.strip(),
                "category": category,
                "mainstream_id": main_item["id"],
                "gem_id": gem_item["id"],
            }
        )
        added_pair = True

    site = data.setdefault("site", {})
    site["updated"] = args.date
    DATA.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    subprocess.run([sys.executable, str(BUILD)], cwd=ROOT, check=True)
    print(
        "updated:"
        f" pair_added={added_pair}"
        f" main_resource_added={main_added}"
        f" gem_resource_added={gem_added}"
        f" pairs={len(pairs)}"
        f" resources={len(resources)}"
    )

    if args.push:
        git(["add", "data/resources.json", "index.html", "sitemap.xml", "robots.txt", ".nojekyll"])
        status = subprocess.run(["git", "diff", "--cached", "--quiet"], cwd=ROOT)
        if status.returncode == 0:
            print("nothing to commit")
            return
        git(["commit", "-m", f"Add 1+1 pair {args.date}: {main_item['name']} + {gem_item['name']}"])
        git(["push", "origin", "main"])
        print("pushed origin main")


if __name__ == "__main__":
    main()
