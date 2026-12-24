---
name: seo-content-audit
description: >-
  Use when auditing or improving search visibility of a content/affiliate site,
  planning keywords per page, or turning a weekly GSC/GA4 report into concrete
  page fixes. / 審查或改善內容／聯盟網站的搜尋能見度、為每頁規劃關鍵字，或把
  每週 GSC/GA4 報告轉成具體頁面修正時使用。
---
# SEO 內容站審查（非工程師版）/ SEO Audit for Content Sites (Non-Engineer Edition)

Adapted from ECC (affaan-m/everything-claude-code, MIT). Source: skills/seo.
改寫自 ECC（affaan-m/everything-claude-code，MIT）。來源：skills/seo。

## 原則 / Principles
1. 先修技術問題，再優化內容。
   Fix technical issues first, then optimize content.
2. 一頁只對一個主要搜尋意圖（一個主關鍵字/主題）。
   One page targets one main search intent (one main keyword / topic).
3. 長期品質優先，不做關鍵字堆砌、不做薄弱重複頁。
   Long-term quality first: no keyword stuffing, no thin duplicate pages.
4. 建議要具體到「哪一頁、改什麼」，不給空泛建議。
   Recommendations must be specific about "which page, what to change"; no vague advice.

## 步驟 / Steps
1. 輸入：網站網址 + 本週 GSC（查詢字、點擊、曝光、排名）與 GA4 數字。沒有資料就說沒有，不編數字。
   Input: site URL + this week's GSC (queries, clicks, impressions, position) and GA4 numbers. If there is no data, say so; don't make up numbers.
2. 技術檢查（用 curl / webFetch 看公開頁面即可）/ Technical checks (viewing public pages with curl / webFetch is enough):
   - robots.txt 沒擋重要頁；重要頁沒有誤設 noindex。
     robots.txt doesn't block important pages; important pages aren't mistakenly set to noindex.
   - sitemap.xml 存在且列出要被收錄的頁面。
     sitemap.xml exists and lists the pages that should be indexed.
   - canonical 自洽；轉址不超過 2 層；網址格式一致。
     canonicals are consistent; redirects are no more than 2 hops; URL format is consistent.
   - 多語頁面（中/印尼文）才需要 hreflang。
     hreflang is only needed for multilingual pages (Chinese / Indonesian).
3. 頁面檢查（每頁列表）/ Page checks (listed per page):
   - Title 約 50–60 字元，主題放前面，給人看不是給機器看。
     Title about 50–60 characters, topic first, written for people, not machines.
   - Meta description 約 120–160 字元，誠實描述頁面。
     Meta description about 120–160 characters, honestly describing the page.
   - 一個 H1，H2/H3 反映真實內容結構。
     One H1; H2/H3 reflect the real content structure.
   - 結構化資料：文章頁 Article；商品/選物頁 Product+Offer；麵包屑 BreadcrumbList；FAQPage 只在內容真的是問答時用。
     Structured data: Article for article pages; Product+Offer for product / curated-pick pages; BreadcrumbList for breadcrumbs; FAQPage only when the content really is Q&A.
4. 關鍵字對應：定義搜尋意圖 → 列出實際會搜的說法（繁中、必要時印尼文）→ 依意圖符合度、價值、競爭排序 → 一個主關鍵字對一個網址 → 找出互搶（cannibalization）的頁面。
   Keyword mapping: define the search intent → list the phrasings people actually search (Traditional Chinese, Indonesian when needed) → rank by intent match, value and competition → one main keyword per URL → find pages that cannibalize each other.
5. 內部連結：從強頁連到想推的頁；新頁回頭補連結；錨文字要具體。
   Internal links: link from strong pages to the pages you want to promote; add links back from new pages; anchor text should be specific.
6. 用 GSC 找機會：曝光高但點擊低 → 改 title/meta；排名 8–20 名 → 補內容與內部連結。
   Find opportunities with GSC: high impressions but low clicks → rewrite title/meta; positions 8–20 → add content and internal links.

## 輸出格式（每項一則）/ Output Format (one entry per item)
`[高/中/低] 問題` / 位置（網址）/ 原因 / 修法。最後給「本週最值得做的 3 件事」。
`[High/Medium/Low] Issue` / location (URL) / cause / fix. End with "the 3 things most worth doing this week".

## 不要 / Don't
- 關鍵字堆砌、買連結、複製貼上近似重複頁。
  Keyword stuffing, buying links, copy-pasting near-duplicate pages.
- 直接改網站或發布；只產出建議清單，修改由使用者同意後才做。
  Changing or publishing the site directly; only produce a list of recommendations, and make changes only after the user agrees.
- 不修改未經授權的既有網站或應用程式。
  Don't modify existing sites or apps without authorization.

## 賺錢連結 / Monetization Link
自然搜尋流量 → 聯盟連結點擊與廣告收入。先做排名 8–20 的頁面，投入最少、回報最快。
Organic search traffic → affiliate link clicks and ad revenue. Start with pages ranked 8–20: least effort, fastest return.
