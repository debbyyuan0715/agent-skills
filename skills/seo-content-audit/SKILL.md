---
name: seo-content-audit
description: >-
  Use when auditing or improving search visibility of a content/affiliate site,
  planning keywords per page, or turning a weekly GSC/GA4 report into concrete
  page fixes.
---
# SEO 內容站審查（非工程師版）

Adapted from ECC (affaan-m/everything-claude-code, MIT). Source: skills/seo.

## 原則
1. 先修技術問題，再優化內容。
2. 一頁只對一個主要搜尋意圖（一個主關鍵字/主題）。
3. 長期品質優先，不做關鍵字堆砌、不做薄弱重複頁。
4. 建議要具體到「哪一頁、改什麼」，不給空泛建議。

## 步驟
1. 輸入：網站網址 + 本週 GSC（查詢字、點擊、曝光、排名）與 GA4 數字。沒有資料就說沒有，不編數字。
2. 技術檢查（用 curl / webFetch 看公開頁面即可）：
   - robots.txt 沒擋重要頁；重要頁沒有誤設 noindex。
   - sitemap.xml 存在且列出要被收錄的頁面。
   - canonical 自洽；轉址不超過 2 層；網址格式一致。
   - 多語頁面（中/印尼文）才需要 hreflang。
3. 頁面檢查（每頁列表）：
   - Title 約 50–60 字元，主題放前面，給人看不是給機器看。
   - Meta description 約 120–160 字元，誠實描述頁面。
   - 一個 H1，H2/H3 反映真實內容結構。
   - 結構化資料：文章頁 Article；商品/選物頁 Product+Offer；麵包屑 BreadcrumbList；FAQPage 只在內容真的是問答時用。
4. 關鍵字對應：定義搜尋意圖 → 列出實際會搜的說法（繁中、必要時印尼文）→ 依意圖符合度、價值、競爭排序 → 一個主關鍵字對一個網址 → 找出互搶（cannibalization）的頁面。
5. 內部連結：從強頁連到想推的頁；新頁回頭補連結；錨文字要具體。
6. 用 GSC 找機會：曝光高但點擊低 → 改 title/meta；排名 8–20 名 → 補內容與內部連結。

## 輸出格式（每項一則）
`[高/中/低] 問題` / 位置（網址）/ 原因 / 修法。最後給「本週最值得做的 3 件事」。

## 不要
- 關鍵字堆砌、買連結、複製貼上近似重複頁。
- 直接改網站或發布；只產出建議清單，修改由使用者同意後才做。
- 不修改未經授權的既有網站或應用程式。

## 賺錢連結
自然搜尋流量 → 聯盟連結點擊與廣告收入。先做排名 8–20 的頁面，投入最少、回報最快。
