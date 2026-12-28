---
name: "free-resources-1plus1-site"
description: "Use when building or updating a free static GitHub Pages directory of free public resources, where each daily entry pairs one mainstream site with one hidden-gem site, with a Chinese/English toggle, search, category filters and copyable share text. / 建立或更新免費的 GitHub Pages 靜態免費資源庫網站時使用：每天一組「主流＋冷門寶藏」1+1，附中英切換、搜尋、分類篩選與可複製的分享文案。"
---
# 免費資源 1+1 靜態網站 / Free Resources 1+1 Static Site

用純 Python 標準函式庫，從一份 data/resources.json 產生單頁靜態網站：每日 1+1 精選（主流必收＋非主流寶藏）、完整資源庫、中文／English 切換、搜尋、分類與類型篩選、一鍵複製分享文案、schema.org 結構化資料、sitemap 與 robots.txt。可直接放上 GitHub Pages。
With only the Python standard library, generate a one-page static site from one data/resources.json: daily 1+1 picks (mainstream + hidden gem), the full library, a 中文 / English toggle, search, category and tier filters, one-click copy of share text, schema.org structured data, sitemap and robots.txt. Ready for GitHub Pages.

## 檔案 / Files

- [build.py](build.py)：讀 data/resources.json，寫出 index.html、sitemap.xml、robots.txt、.nojekyll。/ Reads the data file and writes the site.
- [scripts/add_pair.py](scripts/add_pair.py)：新增一組 1+1（網址重複時沿用既有資源、同一天同一組不重複加入），然後重新產生網站；加 --push 才會 commit 並 push。/ Adds one pair (reuses existing resources with the same URL, skips a duplicate pair on the same date) and rebuilds; commits and pushes only with --push.
- [data/resources.json](data/resources.json)：範例資料，含 site（站名、帳號、網址）、pairs、resources。/ Sample data with site (name, handle, URL), pairs and resources.

## 設定站名 / Configure the Site Identity

在 data/resources.json 的 site 區塊填入：
Fill in the site block of data/resources.json:

~~~json
"site": {
  "name_zh": "免費資源 1+1",
  "name_en": "Free 1+1 Picks",
  "handle": "@your-handle",
  "url": "https://example.github.io/free-resources-1plus1/",
  "updated": "2026-01-05"
}
~~~

handle 可留空，頁面就不顯示帳號。/ handle may be empty; the page then shows no account.

## 做法 / Steps

1. 把本技能資料夾複製成網站專案，修改 site 區塊，執行 python3 build.py，用瀏覽器打開 index.html 檢查。
   Copy this skill folder as the site project, edit the site block, run python3 build.py, and open index.html in a browser to check.
2. 每天新增一組 / Add a daily pair：

~~~bash
python3 scripts/add_pair.py \
  --date 2026-01-06 \
  --theme-zh "免費電子書" --theme-en "Free E-books" \
  --main-name "Example Library" --main-url "https://example.net/" \
  --main-zh "免費借電子書" --main-en "Borrow e-books free" \
  --gem-name "Example Public Domain Books" --gem-url "https://example.edu/" \
  --gem-zh "公版書免費下載" --gem-en "Public-domain books free" \
  --category books
~~~

   分類 / Categories: learning, books, tools, design, privacy, data, finance, ai.
3. 新增前先實際打開兩個網址確認可用，並確認資源真的免費。
   Before adding, open both URLs to confirm they work and that the resources really are free.
4. 檢查產生的頁面：中英切換正常、連結正確、手機版不跑版。
   Check the generated page: the language toggle works, links are correct, and the mobile layout holds.
5. 發布到 GitHub Pages 屬於對外公開，先取得主人同意；--push 只在主人同意後使用，而且只用一般 push，不 force push。
   Publishing to GitHub Pages is public, so get the owner's approval first; use --push only after approval, and only a normal push, never a force push.

## 易翻譯 / Easy to Translate

頁面同時保留中文與英文文字（data-zh / data-en），分享文案也有中英兩版，方便各國讀者閱讀或用瀏覽器翻譯。
The page keeps both Chinese and English text (data-zh / data-en), and share text exists in both languages, so readers in any country can read it or use browser translation.

搭配 / Pairs with: [bilingual-1plus1-resource-card](../bilingual-1plus1-resource-card/SKILL.md)。
