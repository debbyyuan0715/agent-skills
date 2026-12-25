---
name: aeo-site-audit
description: >-
  SEO + AEO (AI search visibility) audit for niche and content sites: technical
  SEO, content, speed, accessibility, conversion, schema, plus whether AI
  assistants and Google name the site for the questions readers actually ask,
  and writer-ready briefs. Evidence URLs only, no invented metrics.
  中文觸發：網站健檢、SEO 健檢、AEO、AI 搜尋能見度、AI 有沒有推薦我的網站、
  網站評分、寫作簡報、關鍵字轉文章、網站設計評論、月度對比。
  回覆一律使用繁體中文。
  Reply in Traditional Chinese unless the user asks for another language.
---

# SEO + AEO 網站健檢 / SEO + AEO Site Audit (aeo-site-audit)

來源：公開範本 AI Search Visibility、Site Audit、SEO & AEO Desk、Critiquito（公開頁只有簡介，流程依簡介整理）。
搭配既有 seo-content-audit（GSC/GA4 週報轉頁面修正）；本技能多了 AEO 實測、評分與 P0/P1/P2 排序。全程 $0：只用 curl、公開搜尋與 Search Console，不呼叫付費 API。
Source: public templates AI Search Visibility, Site Audit, SEO & AEO Desk and Critiquito (only short descriptions are public; the workflow is organized from them).
Pairs with the existing seo-content-audit (turning weekly GSC/GA4 reports into page fixes); this skill adds AEO testing, scoring and P0/P1/P2 ranking. Cost: $0; uses only curl, public search and Search Console, no paid APIs.

## 1. 開工前 / Before you start
1. 讀該站根目錄的 PRODUCT.md、DESIGN.md、SECURITY.md（若有），建議不得違反。
   Read PRODUCT.md, DESIGN.md and SECURITY.md in the site root (if present); recommendations must not violate them.
2. 記下上次健檢結果（若有），供月度對比。
   Note the previous audit result (if any) for the monthly comparison.

## 2. 六面向檢查（每項附證據網址或指令輸出）/ Six-area check (each item with an evidence URL or command output)
| 面向 / Area | 看什麼 / What to check |
|---|---|
| SEO 技術 / Technical SEO | robots.txt 是否擋重要頁或 AI 爬蟲（GPTBot、ClaudeBot、PerplexityBot、Google-Extended）、sitemap.xml、canonical、noindex、轉址層數<br>Whether robots.txt blocks important pages or AI crawlers (GPTBot, ClaudeBot, PerplexityBot, Google-Extended), sitemap.xml, canonical, noindex, redirect hops |
| 內容 / Content | 一頁一個搜尋意圖、標題與描述、H1/H2 結構、是否直接回答讀者問題、過時資訊、互搶關鍵字<br>One search intent per page, titles and descriptions, H1/H2 structure, whether the page answers readers' questions directly, outdated info, keyword cannibalization |
| 速度 / Speed | 頁面大小、圖片大小與格式、阻塞的 JS/CSS（用 curl 量大小即可，不需付費工具）<br>Page size, image size and format, render-blocking JS/CSS (measuring size with curl is enough; no paid tools needed) |
| 無障礙 / Accessibility | 圖片 alt、對比、標題層級、連結文字<br>Image alt text, contrast, heading levels, link text |
| 轉換 / Conversion | 首屏是否講清楚給誰、解決什麼；聯盟連結或 CTA 是否明顯、是否揭露<br>Whether the first screen says clearly who it is for and what it solves; whether affiliate links or CTAs are visible and disclosed |
| Schema | Article、BreadcrumbList、FAQPage（只在真的是問答時）、Product（選物頁）是否存在且正確<br>Whether Article, BreadcrumbList, FAQPage (only for real Q&A) and Product (curated-pick pages) exist and are correct |

## 3. AEO 實測（AI 搜尋能見度）/ AEO test (AI search visibility)
1. 列出 10 個目標讀者真的會問 AI 的問題（例：「在國外怎麼辦居留證」「寶寶推車可以帶上飛機嗎」「AQL 抽樣數怎麼算」）。
   List 10 questions the target readers would really ask an AI (e.g. "How do I get a residence permit abroad?", "Can a baby stroller go on a plane?", "How is the AQL sample size calculated?").
2. 用可用的免費搜尋（網頁搜尋、AI 搜尋結果）逐題查，記錄：有沒有點名我們的站、點名了誰、引用哪個網址。
   Check each question with available free search (web search, AI search results) and record: whether our site was named, who was named, and which URL was cited.
3. 對照被點名的競品頁：它們有沒有「問題當標題、第一段直接給答案、條列步驟、更新日期、來源」。
   Compare the named competitor pages: do they use the question as the title, answer directly in the first paragraph, list steps, show an update date and cite sources?
4. 沒辦法實測某個 AI 助理時，寫「未測」，不要猜。
   If an AI assistant can't be tested, write "not tested"; don't guess.

## 4. 評分與排序 / Scoring and ranking
- 六面向各 0 到 10 分，AEO 另列「10 題中被點名幾題」。只根據實際看到的證據給分，不編造流量或排名數字。
  Score each of the six areas 0 to 10, and list AEO separately as "named in x of 10 questions". Score only from evidence actually seen; don't invent traffic or ranking numbers.
- 每個問題標 P0（擋住收錄或引用）、P1（明顯影響排名或轉換）、P2（加分項），寫成「哪一頁、改什麼、怎麼驗證」。
  Mark each issue P0 (blocks indexing or citation), P1 (clearly hurts ranking or conversion) or P2 (nice to have), written as "which page, what to change, how to verify".
- 月度對比：列出上次到這次的新增、已修、仍在的問題。
  Monthly comparison: list issues that are new, fixed, or still present since last time.

## 5. 寫作簡報（SEO & AEO Desk）/ Writing briefs (SEO & AEO Desk)
把關鍵字或 Search Console 查詢字轉成寫作簡報，每份包含：目標問題、搜尋意圖、第一段要直接回答的 40 到 60 字答案、建議 H2、要附的來源、內部連結、適合的 Schema。
Turn keywords or Search Console queries into writing briefs, each with: target question, search intent, a 40 to 60 character answer to give directly in the first paragraph, suggested H2s, sources to cite, internal links, and a suitable Schema.

## 6. 截圖設計評論（Critiquito）/ Screenshot design critique (Critiquito)
對首頁或文章頁截圖，依優先級列出層級、字體、顏色、文案、易讀性的具體修正；只提建議，不直接改檔。
For screenshots of the home page or article pages, list concrete fixes for hierarchy, fonts, colors, copy and readability by priority; suggest only, don't edit files.

## 輸出格式 / Output format
```
網站 / Site：｜日期 / Date：
總評 / Summary：六面向分數 / six-area scores｜AEO 被點名 / named x/10
P0：問題 / issue｜證據網址 / evidence URL｜修正 / fix｜驗證方式 / how to verify
P1：...
P2：...
AEO：問題 / question｜我們有無被點名 / were we named｜被點名的是誰 / who was named｜缺口 / gap
下次寫作簡報 / Next writing briefs：1 到 3 份 / 1 to 3
```

## 不做 / Don't
- 不改線上網站、不推送、不發布，除非使用者明確同意。
  Don't change the live site, push, or publish unless the user explicitly agrees.
- 不編造排名、流量、AI 引用結果。
  Don't invent rankings, traffic or AI citation results.
