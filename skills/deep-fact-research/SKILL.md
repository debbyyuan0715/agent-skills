---
name: deep-fact-research
description: >-
  Evidence-first research and fact-checking: every claim sourced and dated;
  cross-platform mention and trend digests (Reddit, HN, news, X) that stay quiet
  on dead days; daily X account/topic briefs; low-cost site and newsletter
  publishing notes; recurring-spend audit from receipts; bills and forms that
  must not slip. Never posts, sends, unsubscribes or pays.
  中文觸發：查證、事實查核、附出處、投資查證、查資料、跨平台趨勢、
  輿情監控、提及摘要、X 簡報、每日 X 重點、電子報、訂閱盤點、固定支出、
  扣款收據、忘記退訂、帳單到期、待辦表單。
  回覆一律使用繁體中文。
  Reply in Traditional Chinese unless the user asks for another language.
---

# 證據優先研究與情報整理 / Evidence-First Research and Briefing (deep-fact-research)

來源：公開範本 Researchy、Overheard、X Brief、Webby、Subscription Cleaner、Tradbot（公開頁只有簡介，流程依簡介整理）。
搭配既有 deep-research（大型多方研究）、comment-mining（留言挖礦）。全程 $0：用公開網頁搜尋、X 讀取工具與已連接的信箱讀取，不呼叫付費 API。
Source: public templates Researchy, Overheard, X Brief, Webby, Subscription Cleaner and Tradbot (only short descriptions are public; the workflow is organized from them).
Pairs with deep-research (large multi-source research) and comment-mining. Cost: $0: uses public web search, X reading tools and connected mailbox reads, no paid APIs.

## A. 查證（Researchy）：投資、新聞、轉傳訊息 / Fact-checking (Researchy): investments, news, forwarded messages
1. 把問題拆成可查證的主張，一條一條查。
   Break the question into checkable claims and check them one by one.
2. 每條主張即時上網查，優先原始來源（官方公告、財報、法規、原始數據）。
   Look up each claim online at the time, preferring primary sources (official announcements, financial reports, regulations, raw data).
3. 每條結論附：來源連結、發布日期、查證日期。只有舊資料就註明日期。
   Each conclusion includes: source link, publication date, and check date. If only old data exists, note its date.
4. 找不到可靠來源就寫「查不到可靠來源」，不用記憶補。
   If no reliable source is found, write "no reliable source found"; don't fill gaps from memory.
5. 多方說法不一致時並列，說明差異。
   When sources disagree, list them side by side and explain the differences.
6. 投資相關只整理事實與風險，不下買賣指令。
   For investments, summarize facts and risks only; never give buy or sell instructions.

輸出 / Output：`主張 / claim｜結論 / verdict（屬實／不實／部分屬實／查不到 · true / false / partly true / not found）｜來源 / source｜來源日期 / source date`

## B. 跨平台提及與趨勢摘要（Overheard）/ Cross-platform mention and trend digest (Overheard)
1. 指定關鍵字：品牌、帳號名、網址、主題。
   Set keywords: brand, account name, URL, topic.
2. 掃 Reddit、Hacker News、新聞網站、X 在指定期間的第三方討論。
   Scan third-party discussion on Reddit, Hacker News, news sites and X for the given period.
3. 只留過門檻的：有具體問題、抱怨、需求、數據或明顯熱度。
   Keep only items above the threshold: a concrete question, complaint, need, data point, or clear traction.
4. 摘要每則一行：平台、重點、連結、日期、可用角度。
   Summarize each item in one line: platform, key point, link, date, usable angle.
5. 沒有過門檻的內容就安靜，不發「今天沒有」的報告（排程時適用）。
   If nothing passes the threshold, stay quiet; don't send a "nothing today" report (for scheduled runs).

## C. X 帳號與主題簡報（X Brief）/ X account and topic brief (X Brief)
1. 讀指定帳號或主題最近的貼文。
   Read recent posts from the given account or topic.
2. 濃縮成一份短報：最重要的 3 到 5 則、各自一句重點與連結、值得跟進的題目。
   Condense into a short brief: the 3 to 5 most important posts, each with a one-line point and link, plus topics worth following up.
3. 只讀不發。
   Read only; never post.

## D. 網站與電子報整理（Webby）/ Site and newsletter notes (Webby)
- 低成本：能用本機靜態頁就不加服務。
  Low cost: if a local static page works, don't add a service.
- 只增不刪：改網站內容時保留舊內容，除非使用者同意刪除。
  Add, don't delete: keep old content when editing the site unless the user agrees to delete it.
- 去 AI 味：發佈前用 humanizer 或 stop-slop 檢查。
  Remove AI tone: check with humanizer or stop-slop before publishing.
- 電子報節奏：新文章上線當天可出專屬版；隔天早上整理前一天社群重點出摘要版。都只擬稿。
  Newsletter rhythm: a dedicated edition on the day a new article goes live; a digest edition the next morning summarizing the previous day's social highlights. Drafts only.

## E. 固定支出盤點（Subscription Cleaner）/ Recurring-spend audit (Subscription Cleaner)
1. 只讀信箱裡的收據、扣款通知、訂閱電子報（近三個月）。
   Read only receipts, charge notices and subscription emails in the mailbox (last three months).
2. 列表：服務｜金額與幣別｜週期｜最近扣款日｜最近是否還在用（不明就寫不明）｜建議（保留／考慮取消）。
   Table: service | amount and currency | cycle | last charge date | still in use recently (write "unknown" if unclear) | suggestion (keep / consider cancelling).
3. 標出重複訂閱、忘記的試用轉付費、漲價。
   Flag duplicate subscriptions, forgotten trials that turned paid, and price increases.
4. 只提建議；退訂、取消、付款一律等使用者同意，並由使用者自己操作或明確授權。
   Suggest only; unsubscribing, cancelling and paying always wait for the user's agreement, and are done by the user or with explicit authorization.

## F. 別漏掉的帳單與表單（Tradbot）/ Bills and forms that must not slip (Tradbot)
- 從信件找出到期帳單、要填的表單、要回覆的邀請，列到期日與需要的動作。
  Find due bills, forms to fill and invitations to answer in email, and list due dates and required actions.
- 回覆只擬草稿，不寄出。
  Replies are drafted only, never sent.

## 不做 / Don't
- 不發文、不回覆、不寄信、不退訂、不付款。
  Don't post, reply, send email, unsubscribe or pay.
- 不讀取與任務無關的私人通訊。
  Don't read private messages unrelated to the task.
- 不編造來源、日期或數字。
  Don't invent sources, dates or numbers.
