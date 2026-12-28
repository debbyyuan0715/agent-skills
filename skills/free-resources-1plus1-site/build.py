#!/usr/bin/env python3
"""Generate index.html, sitemap.xml and robots.txt from data/resources.json.

Pure Python standard library. Safe to re-run.
"""
from __future__ import annotations

import html
import json
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent
DATA = ROOT / "data" / "resources.json"

def _site() -> dict:
    try:
        return json.loads(DATA.read_text(encoding="utf-8")).get("site", {}) or {}
    except Exception:
        return {}


def brand_name() -> str:
    site = _site()
    return site.get("name_zh") or site.get("name_en") or "Free 1+1 Picks"


def brand_handle() -> str:
    return (_site().get("handle") or "").strip()


def brand_label() -> str:
    h = brand_handle()
    return f"{brand_name()} ({h})" if h else brand_name()


def site_url() -> str:
    url = (_site().get("url") or SITE_URL).strip()
    return url if url.endswith("/") else url + "/"

SITE_URL = "https://example.github.io/free-resources-1plus1/"  # overridden by data/resources.json -> site.url

CATEGORY_LABELS = {
    "learning": ("學習", "Learning"),
    "books": ("書籍", "Books"),
    "tools": ("工具", "Tools"),
    "design": ("設計", "Design"),
    "privacy": ("隱私", "Privacy"),
    "data": ("數據", "Data"),
    "finance": ("理財", "Finance"),
    "ai": ("AI", "AI"),
}

TIER_LABELS = {
    "mainstream": ("主流必收", "Mainstream"),
    "gem": ("非主流寶藏", "Hidden Gem"),
}


def esc(value: object) -> str:
    return html.escape(str(value), quote=True)


def norm_url(url: str) -> str:
    return url.strip().rstrip("/").lower()


def load() -> dict:
    data = json.loads(DATA.read_text(encoding="utf-8"))
    resources = data.get("resources") or []
    pairs = data.get("pairs") or []
    seen = set()
    for item in resources:
        key = norm_url(item["url"])
        if key in seen:
            raise SystemExit(f"duplicate url in resources.json: {item['url']}")
        seen.add(key)
        if item.get("tier") not in ("mainstream", "gem"):
            raise SystemExit(f"bad tier for {item.get('id')}: {item.get('tier')}")
        for field in ("id", "name", "url", "category", "desc_zh", "desc_en", "added_date"):
            if not item.get(field):
                raise SystemExit(f"missing {field} on {item.get('id')}")
        if not str(item["url"]).startswith("https://") and not str(item["url"]).startswith("http://"):
            raise SystemExit(f"bad url: {item['url']}")
    by_id = {item["id"]: item for item in resources}
    for pair in pairs:
        if pair.get("mainstream_id") not in by_id or pair.get("gem_id") not in by_id:
            raise SystemExit(f"pair {pair.get('id')} points at a missing resource")
    return data


def cat_label(category: str) -> tuple[str, str]:
    return CATEGORY_LABELS.get(category, (category, category))


def bilingual(tag: str, zh: str, en: str, extra: str = "") -> str:
    return (
        f'<{tag}{extra} data-zh="{esc(zh)}" data-en="{esc(en)}">{esc(zh)}</{tag}>'
    )


def resource_card(item: dict) -> str:
    tier = item["tier"]
    tier_zh, tier_en = TIER_LABELS[tier]
    cat_zh, cat_en = cat_label(item["category"])
    name_en = item.get("name_en") or item["name"]
    search = " ".join(
        [
            item["name"],
            name_en,
            item["url"],
            item["desc_zh"],
            item["desc_en"],
            item["category"],
            cat_zh,
            cat_en,
            tier_zh,
            tier_en,
        ]
    ).lower()
    return f"""<article class="card res-card tier-{esc(tier)}" data-tier="{esc(tier)}" data-category="{esc(item['category'])}" data-search="{esc(search)}">
  <div class="card-top">
    <span class="badge badge-{esc(tier)}" data-zh="{esc(tier_zh)}" data-en="{esc(tier_en)}">{esc(tier_zh)}</span>
    <span class="cat" data-zh="{esc(cat_zh)}" data-en="{esc(cat_en)}">{esc(cat_zh)}</span>
  </div>
  <h3 class="card-title"><a href="{esc(item['url'])}" target="_blank" rel="noopener noreferrer" data-zh="{esc(item['name'])}" data-en="{esc(name_en)}">{esc(item['name'])}</a></h3>
  <p class="card-desc" data-zh="{esc(item['desc_zh'])}" data-en="{esc(item['desc_en'])}">{esc(item['desc_zh'])}</p>
  <p class="card-url"><a href="{esc(item['url'])}" target="_blank" rel="noopener noreferrer">{esc(item['url'])}</a></p>
</article>"""


def pair_side(item: dict, role: str) -> str:
    tier_zh, tier_en = TIER_LABELS[role]
    name_en = item.get("name_en") or item["name"]
    return f"""<article class="card pair-card tier-{esc(role)}">
  <span class="badge badge-{esc(role)}" data-zh="{esc(tier_zh)}" data-en="{esc(tier_en)}">{esc(tier_zh)}</span>
  <h3 class="card-title"><a href="{esc(item['url'])}" target="_blank" rel="noopener noreferrer" data-zh="{esc(item['name'])}" data-en="{esc(name_en)}">{esc(item['name'])}</a></h3>
  <p class="card-desc" data-zh="{esc(item['desc_zh'])}" data-en="{esc(item['desc_en'])}">{esc(item['desc_zh'])}</p>
  <p class="card-url"><a href="{esc(item['url'])}" target="_blank" rel="noopener noreferrer">{esc(item['url'])}</a></p>
</article>"""


def share_text(pair: dict, main: dict, gem: dict, lang: str) -> str:
    if lang == "en":
        return (
            f"Free 1+1: {pair['theme_en']}\n\n"
            f"1. Mainstream: {main.get('name_en') or main['name']}\n"
            f"{main['desc_en']}\n"
            f"{main['url']}\n\n"
            f"2. Hidden gem: {gem.get('name_en') or gem['name']}\n"
            f"{gem['desc_en']}\n"
            f"{gem['url']}\n\n"
            f"{brand_label()}"
        )
    return (
        f"主流＋非主流免費資源 1+1｜{pair['theme_zh']}\n\n"
        f"1. 主流必收 {main['name']}\n"
        f"{main['desc_zh']}\n"
        f"{main['url']}\n\n"
        f"2. 非主流寶藏 {gem['name']}\n"
        f"{gem['desc_zh']}\n"
        f"{gem['url']}\n\n"
        f"{brand_label()}"
    )


def pair_block(pair: dict, by_id: dict, index_from_newest: int) -> str:
    main = by_id[pair["mainstream_id"]]
    gem = by_id[pair["gem_id"]]
    number = int(pair.get("number") or index_from_newest)
    label = f"{number:02d}"
    zh_share = share_text(pair, main, gem, "zh")
    en_share = share_text(pair, main, gem, "en")
    return f"""<section class="pair" aria-labelledby="pair-{esc(pair['id'])}">
  <div class="pair-head">
    <div>
      <p class="pair-kicker"><span data-zh="第 {esc(label)} 組" data-en="Pair {esc(label)}">第 {esc(label)} 組</span> · <time datetime="{esc(pair['date'])}">{esc(pair['date'])}</time></p>
      <h3 id="pair-{esc(pair['id'])}" class="pair-theme" data-zh="{esc(pair['theme_zh'])}" data-en="{esc(pair['theme_en'])}">{esc(pair['theme_zh'])}</h3>
    </div>
    <button type="button" class="copy-btn" data-share-zh="{esc(zh_share)}" data-share-en="{esc(en_share)}" data-zh="複製分享文案" data-en="Copy Share Text">複製分享文案</button>
  </div>
  <div class="pair-grid">
    {pair_side(main, "mainstream")}
    {pair_side(gem, "gem")}
  </div>
</section>"""


def category_pills(resources: list[dict]) -> str:
    order = ["learning", "books", "tools", "design", "privacy", "data", "finance", "ai"]
    present = []
    for cat in order:
        if any(item["category"] == cat for item in resources):
            present.append(cat)
    for item in resources:
        if item["category"] not in present:
            present.append(item["category"])
    pills = [
        '<button type="button" class="pill is-on" data-category="all" data-zh="全部類別" data-en="All categories" aria-pressed="true">全部類別</button>'
    ]
    for cat in present:
        zh, en = cat_label(cat)
        pills.append(
            f'<button type="button" class="pill" data-category="{esc(cat)}" data-zh="{esc(zh)}" data-en="{esc(en)}" aria-pressed="false">{esc(zh)}</button>'
        )
    return "\n      ".join(pills)


def json_ld(resources: list[dict]) -> str:
    items = []
    for i, item in enumerate(resources, start=1):
        items.append(
            {
                "@type": "ListItem",
                "position": i,
                "url": item["url"],
                "name": item["name"],
                "description": item["desc_zh"],
            }
        )
    graph = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "WebSite",
                "name": brand_name(),
                "alternateName": brand_label(),
                "url": site_url(),
                "inLanguage": ["zh-Hant", "en"],
                "description": "Mainstream and hidden-gem free public resources, paired as daily 1+1 picks from " + brand_label() + ".",
                "publisher": {
                    "@type": "Organization",
                    "name": brand_name(),
                    "alternateName": brand_handle() or brand_name(),
                },
            },
            {
                "@type": "ItemList",
                "name": "全部免費資源庫 / Full Free Directory",
                "numberOfItems": len(resources),
                "itemListElement": items,
            },
        ],
    }
    return json.dumps(graph, ensure_ascii=False, indent=2).replace("<", "\\u003c")


CSS = r"""
:root {
  --bg: #F8FAFC;
  --card: #FFFFFF;
  --line: #CBD5E1;
  --ink: #0F172A;
  --muted: #334155;
  --cobalt: #2563EB;
  --cobalt-soft: #EFF6FF;
  --ink-soft: #F1F5F9;
}
* { box-sizing: border-box; }
html { scroll-behavior: smooth; }
body {
  margin: 0;
  background: var(--bg);
  color: var(--ink);
  font-family: "Noto Sans TC", "Noto Sans CJK TC", "PingFang TC", "Microsoft JhengHei", system-ui, sans-serif;
  line-height: 1.6;
  font-size: 16px;
}
a { color: var(--cobalt); }
a:focus-visible, button:focus-visible, input:focus-visible {
  outline: 3px solid #93C5FD;
  outline-offset: 2px;
}
.wrap { width: min(1120px, calc(100% - 32px)); margin: 0 auto; }
.topbar {
  position: sticky;
  top: 0;
  z-index: 5;
  background: rgba(248, 250, 252, 0.96);
  border-bottom: 1px solid var(--line);
  backdrop-filter: blur(8px);
}
.topbar-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 0;
}
.brand { margin: 0; font-size: 1.05rem; font-weight: 750; letter-spacing: 0.01em; }
.brand span { display: block; color: var(--muted); font-size: 0.86rem; font-weight: 600; }
.lang-btn {
  border: 1px solid var(--ink);
  background: var(--card);
  color: var(--ink);
  border-radius: 999px;
  padding: 8px 14px;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
}
.hero { padding: 36px 0 8px; }
.eyebrow {
  margin: 0 0 8px;
  color: var(--cobalt);
  font-weight: 750;
  letter-spacing: 0.04em;
  font-size: 0.92rem;
}
h1 { margin: 0 0 12px; font-size: clamp(1.8rem, 4vw, 2.7rem); line-height: 1.2; letter-spacing: -0.02em; }
.lead { margin: 0; max-width: 46rem; color: var(--muted); font-size: 1.05rem; }
.stats { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 18px; }
.stat {
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: 999px;
  padding: 6px 12px;
  font-weight: 650;
  font-size: 0.92rem;
}
section.block { padding: 28px 0 8px; }
h2 { margin: 0 0 6px; font-size: 1.45rem; }
.section-note { margin: 0 0 16px; color: var(--muted); }
.pair {
  background: transparent;
  margin: 0 0 22px;
}
.pair-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 12px;
  margin-bottom: 12px;
}
.pair-kicker { margin: 0; color: var(--muted); font-weight: 700; font-size: 0.92rem; }
.pair-theme { margin: 2px 0 0; font-size: 1.25rem; }
.copy-btn {
  border: 1px solid var(--cobalt);
  background: var(--cobalt);
  color: #fff;
  border-radius: 10px;
  padding: 8px 12px;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
}
.copy-btn.is-done { background: #0F172A; border-color: #0F172A; }
.pair-grid, .res-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 14px;
}
.card {
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: 16px;
  padding: 18px 18px 16px;
  min-width: 0;
}
.pair-card.tier-mainstream { border-top: 4px solid var(--ink); }
.pair-card.tier-gem { border-top: 4px solid var(--cobalt); }
.card-top { display: flex; justify-content: space-between; gap: 8px; align-items: center; margin-bottom: 10px; }
.badge {
  display: inline-block;
  border-radius: 999px;
  padding: 3px 10px;
  font-size: 0.82rem;
  font-weight: 750;
  border: 1px solid var(--line);
}
.badge-mainstream { background: var(--ink); color: #fff; border-color: var(--ink); }
.badge-gem { background: var(--cobalt-soft); color: var(--cobalt); border-color: #BFDBFE; }
.cat { color: var(--muted); font-size: 0.86rem; font-weight: 650; }
.card-title { margin: 8px 0 8px; font-size: 1.15rem; line-height: 1.35; }
.card-title a { color: var(--ink); text-decoration: none; }
.card-title a:hover { text-decoration: underline; }
.card-desc { margin: 0 0 12px; color: var(--ink); }
.card-url { margin: 0; font-size: 0.92rem; overflow-wrap: anywhere; }
.card-url a { color: var(--cobalt); }
.filters { display: flex; flex-wrap: wrap; gap: 8px; margin: 0 0 10px; }
.pill {
  border: 1px solid var(--line);
  background: var(--card);
  color: var(--ink);
  border-radius: 999px;
  padding: 7px 12px;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
}
.pill.is-on { background: var(--ink); color: #fff; border-color: var(--ink); }
.pill.gem-pill.is-on { background: var(--cobalt); border-color: var(--cobalt); }
.search-label { display: block; font-weight: 700; margin: 8px 0 6px; }
.search {
  width: 100%;
  border: 1px solid var(--line);
  background: var(--card);
  color: var(--ink);
  border-radius: 12px;
  padding: 12px 14px;
  font: inherit;
  margin-bottom: 8px;
}
.result-count { margin: 0 0 14px; color: var(--muted); font-weight: 650; }
.empty { display: none; padding: 18px; border: 1px dashed var(--line); border-radius: 12px; background: var(--card); }
.footer {
  margin-top: 28px;
  padding: 22px 0 36px;
  border-top: 1px solid var(--line);
  color: var(--muted);
  font-size: 0.95rem;
}
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  border: 0;
}
@media (min-width: 760px) {
  .pair-grid { grid-template-columns: 1fr 1fr; }
  .res-grid { grid-template-columns: 1fr 1fr; }
}
@media (min-width: 1040px) {
  .res-grid { grid-template-columns: 1fr 1fr 1fr; }
}
@media (max-width: 560px) {
  .pair-head { align-items: stretch; flex-direction: column; }
  .copy-btn { width: 100%; }
  .brand { font-size: 0.98rem; }
}
"""

JS = r"""
(function () {
  var KEY = "fr11-lang";
  var lang = "zh";
  try {
    var saved = localStorage.getItem(KEY);
    if (saved === "en" || saved === "zh") lang = saved;
  } catch (e) {}

  function applyLang(next) {
    lang = next === "en" ? "en" : "zh";
    document.documentElement.lang = lang === "en" ? "en" : "zh-Hant";
    document.querySelectorAll("[data-zh][data-en]").forEach(function (el) {
      if (el.classList.contains("copy-btn") && el.classList.contains("is-done")) return;
      el.textContent = el.getAttribute(lang === "en" ? "data-en" : "data-zh");
    });
    var btn = document.getElementById("lang-toggle");
    if (btn) {
      btn.textContent = lang === "en" ? "繁體中文" : "English";
      btn.setAttribute("aria-label", lang === "en" ? "Switch to Traditional Chinese" : "Switch to English");
    }
    var search = document.getElementById("search");
    if (search) {
      search.placeholder = lang === "en" ? search.getAttribute("data-placeholder-en") : search.getAttribute("data-placeholder-zh");
    }
    try { localStorage.setItem(KEY, lang); } catch (e) {}
    updateCount();
  }

  var tier = "all";
  var category = "all";

  function updateCount() {
    var cards = Array.prototype.slice.call(document.querySelectorAll(".res-card"));
    var q = (document.getElementById("search").value || "").trim().toLowerCase();
    var shown = 0;
    cards.forEach(function (card) {
      var okTier = tier === "all" || card.getAttribute("data-tier") === tier;
      var okCat = category === "all" || card.getAttribute("data-category") === category;
      var okQ = !q || (card.getAttribute("data-search") || "").indexOf(q) !== -1;
      var show = okTier && okCat && okQ;
      card.hidden = !show;
      if (show) shown += 1;
    });
    var count = document.getElementById("result-count");
    if (count) {
      count.textContent = lang === "en"
        ? shown + " resources"
        : "顯示 " + shown + " 筆資源";
    }
    var empty = document.getElementById("empty");
    if (empty) empty.style.display = shown ? "none" : "block";
  }

  function setPressed(group, attr, value) {
    document.querySelectorAll(group).forEach(function (btn) {
      var on = btn.getAttribute(attr) === value;
      btn.classList.toggle("is-on", on);
      btn.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }

  document.getElementById("lang-toggle").addEventListener("click", function () {
    applyLang(lang === "en" ? "zh" : "en");
  });

  document.querySelectorAll("[data-tier-filter]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      tier = btn.getAttribute("data-tier-filter");
      setPressed("[data-tier-filter]", "data-tier-filter", tier);
      updateCount();
    });
  });

  document.querySelectorAll("[data-category]").forEach(function (btn) {
    if (!btn.classList.contains("pill")) return;
    btn.addEventListener("click", function () {
      category = btn.getAttribute("data-category");
      setPressed(".pill[data-category]", "data-category", category);
      updateCount();
    });
  });

  document.getElementById("search").addEventListener("input", updateCount);

  document.querySelectorAll(".copy-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var text = btn.getAttribute(lang === "en" ? "data-share-en" : "data-share-zh") || "";
      function done() {
        btn.classList.add("is-done");
        btn.textContent = lang === "en" ? "Copied" : "已複製";
        setTimeout(function () {
          btn.classList.remove("is-done");
          btn.textContent = btn.getAttribute(lang === "en" ? "data-en" : "data-zh");
        }, 1600);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(function () { fallback(text, done); });
      } else {
        fallback(text, done);
      }
    });
  });

  function fallback(text, done) {
    var area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.left = "-9999px";
    document.body.appendChild(area);
    area.select();
    try { document.execCommand("copy"); } catch (e) {}
    document.body.removeChild(area);
    done();
  }

  applyLang(lang);
})();
"""


def render(data: dict) -> str:
    resources = list(data["resources"])
    by_id = {item["id"]: item for item in resources}
    pairs = sorted(data.get("pairs") or [], key=lambda p: (p.get("date") or "", p.get("number") or 0), reverse=True)
    pair_html = "\n".join(pair_block(pair, by_id, i) for i, pair in enumerate(pairs, start=1))
    if not pair_html:
        pair_html = '<p class="section-note" data-zh="尚無 1+1 組合。" data-en="No 1+1 pairs yet.">尚無 1+1 組合。</p>'
    cards = "\n".join(resource_card(item) for item in resources)
    n = len(resources)
    n_main = sum(1 for item in resources if item["tier"] == "mainstream")
    n_gem = sum(1 for item in resources if item["tier"] == "gem")
    n_pairs = len(pairs)
    title = brand_label()
    desc = f"{brand_label()} 的主流＋非主流免費公共資源 1+1。每日精選組合與完整免費資源庫，頁面文字可直接翻譯。 Mainstream and hidden-gem free resources, easy to translate."
    return f"""<!DOCTYPE html>
<html lang="zh-Hant">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{esc(title)}</title>
  <meta name="description" content="{esc(desc)}">
  <link rel="canonical" href="{esc(site_url())}">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="zh_TW">
  <meta property="og:locale:alternate" content="en_US">
  <meta property="og:site_name" content="{html.escape(brand_name())}">
  <meta property="og:title" content="{esc(title)}">
  <meta property="og:description" content="{esc(desc)}">
  <meta property="og:url" content="{esc(site_url())}">
  <meta name="twitter:card" content="summary">
  <meta name="twitter:title" content="{esc(title)}">
  <meta name="twitter:description" content="{esc(desc)}">
  {f'<meta name="twitter:site" content="{html.escape(brand_handle())}">' if brand_handle() else ""}
  <script type="application/ld+json">
{json_ld(resources)}
  </script>
  <style>{CSS}</style>
</head>
<body>
  <header class="topbar">
    <div class="wrap topbar-inner">
      <p class="brand">{html.escape(brand_name())}{f"<span>{html.escape(brand_handle())}</span>" if brand_handle() else ""}</p>
      <button type="button" class="lang-btn" id="lang-toggle" aria-label="Switch to English">English</button>
    </div>
  </header>
  <main class="wrap">
    <section class="hero">
      <p class="eyebrow" data-zh="主流＋非主流 · 免費公共資源" data-en="Mainstream + Hidden Gem · Free public resources">主流＋非主流 · 免費公共資源</p>
      <h1 data-zh="每日 1+1 免費資源庫" data-en="Daily 1+1 Free Resources">每日 1+1 免費資源庫</h1>
      <p class="lead" data-zh="每一組都是 1 個主流必收，加上 1 個非主流寶藏。卡片是真正的網頁文字，各國讀者可以用瀏覽器翻譯成自己的語言。" data-en="Each pair is 1 mainstream pick plus 1 hidden gem. Cards are real page text, so readers in any country can translate them with the browser.">每一組都是 1 個主流必收，加上 1 個非主流寶藏。卡片是真正的網頁文字，各國讀者可以用瀏覽器翻譯成自己的語言。</p>
      <div class="stats">
        <span class="stat" data-zh="{n_pairs} 組每日 1+1" data-en="{n_pairs} daily 1+1 pairs">{n_pairs} 組每日 1+1</span>
        <span class="stat" data-zh="{n} 個已驗證資源" data-en="{n} verified resources">{n} 個已驗證資源</span>
        <span class="stat" data-zh="{n_main} 個主流必收" data-en="{n_main} mainstream">{n_main} 個主流必收</span>
        <span class="stat" data-zh="{n_gem} 個非主流寶藏" data-en="{n_gem} hidden gems">{n_gem} 個非主流寶藏</span>
      </div>
    </section>

    <section class="block" id="pairs" aria-labelledby="pairs-title">
      <h2 id="pairs-title" data-zh="每日 1+1 精選組合" data-en="Daily 1+1 Pairs">每日 1+1 精選組合</h2>
      <p class="section-note" data-zh="最新的組合排在最前面。左邊是主流必收，右邊是非主流寶藏。" data-en="Newest pairs come first. Mainstream on the left, hidden gem on the right.">最新的組合排在最前面。左邊是主流必收，右邊是非主流寶藏。</p>
      {pair_html}
    </section>

    <section class="block" id="directory" aria-labelledby="dir-title">
      <h2 id="dir-title" data-zh="全部免費資源庫" data-en="Full Free Directory">全部免費資源庫</h2>
      <p class="section-note" data-zh="可用分類或搜尋快速找到想要的免費資源。" data-en="Filter by type or search to find a free resource.">可用分類或搜尋快速找到想要的免費資源。</p>
      <div class="filters" role="group" aria-label="Tier">
        <button type="button" class="pill is-on" data-tier-filter="all" data-zh="全部 All" data-en="All" aria-pressed="true">全部 All</button>
        <button type="button" class="pill" data-tier-filter="mainstream" data-zh="主流必收 Mainstream" data-en="Mainstream" aria-pressed="false">主流必收 Mainstream</button>
        <button type="button" class="pill gem-pill" data-tier-filter="gem" data-zh="非主流寶藏 Hidden Gem" data-en="Hidden Gem" aria-pressed="false">非主流寶藏 Hidden Gem</button>
      </div>
      <div class="filters" role="group" aria-label="Category">
      {category_pills(resources)}
      </div>
      <label class="search-label" for="search" data-zh="搜尋" data-en="Search">搜尋</label>
      <input class="search" id="search" type="search" data-placeholder-zh="搜尋名稱、說明或網址" data-placeholder-en="Search name, description, or URL" placeholder="搜尋名稱、說明或網址" autocomplete="off">
      <p class="result-count" id="result-count">顯示 {n} 筆資源</p>
      <div class="res-grid" id="res-grid">
        {cards}
      </div>
      <p class="empty" id="empty" data-zh="沒有符合的資源。" data-en="No matching resources.">沒有符合的資源。</p>
    </section>
  </main>
  <footer class="footer">
    <div class="wrap">
      <p data-zh="{html.escape(brand_label())}。連結前往第三方網站，使用條件以各站說明為準。" data-en="{html.escape(brand_label())}. Links go to third-party sites. Check each site for its own terms.">{html.escape(brand_label())}。連結前往第三方網站，使用條件以各站說明為準。</p>
    </div>
  </footer>
  <script>{JS}</script>
</body>
</html>
"""


def write_sitemap(updated: str) -> None:
    xml = f"""<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>{site_url()}</loc>
    <lastmod>{esc(updated)}</lastmod>
    <changefreq>weekly</changefreq>
  </url>
</urlset>
"""
    (ROOT / "sitemap.xml").write_text(xml, encoding="utf-8")


def write_robots() -> None:
    text = f"""User-agent: *
Allow: /

Sitemap: {site_url()}sitemap.xml
"""
    (ROOT / "robots.txt").write_text(text, encoding="utf-8")


def main() -> None:
    data = load()
    html_out = render(data)
    (ROOT / "index.html").write_text(html_out, encoding="utf-8")
    updated = data.get("site", {}).get("updated") or date.today().isoformat()
    write_sitemap(updated)
    write_robots()
    (ROOT / ".nojekyll").write_text("", encoding="utf-8")
    print(
        f"built index.html pairs={len(data.get('pairs') or [])} resources={len(data.get('resources') or [])}"
    )


if __name__ == "__main__":
    main()
