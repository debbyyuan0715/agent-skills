---
name: idea-validation
description: >-
  Use before building or committing to a new side-hustle idea (new site, column
  series, video series, sticker set) to get a go/no-go brief and rank candidate
  ideas by ICE score. / 在開始做或投入新的副業點子（新網站、專欄系列、影片系列、
  貼圖組）之前，用來取得 go／no-go 簡報，並用 ICE 分數為候選點子排名。
---
# 點子驗證：先想清楚再動手 / Idea Validation: Think It Through Before Building

Adapted from ECC (affaan-m/everything-claude-code, MIT). Source: pi/core/skills/product-lens (also skills/product-lens).
改寫自 ECC（affaan-m/everything-claude-code，MIT）。來源：pi/core/skills/product-lens（另見 skills/product-lens）。

## 模式一：點子診斷（產出 BRIEF.md，含 go / no-go）/ Mode 1: Idea diagnosis (produce BRIEF.md with go / no-go)
逐題回答，答不出就標「未知，需驗證」，不編：
Answer each question in turn; if you can't answer, mark it "未知，需驗證" (unknown, needs validation) — don't make it up:
1. 給誰？（具體的人，不是「大家」）
   Who is it for? (specific people, not "everyone")
2. 痛點？（多常發生、多痛、他們現在怎麼解決）
   What is the pain point? (how often it happens, how painful, how they solve it today)
3. 為什麼是現在？
   Why now?
4. 十分版本長怎樣？（資源不限）
   What does the 10/10 version look like? (unlimited resources)
5. 最小可行版本？（最小就能證明點子的東西）
   What is the minimum viable version? (the smallest thing that can prove the idea)
6. 反目標：明確不做什麼。
   Anti-goals: state clearly what will not be done.
7. 怎麼知道有效？（一個數字指標，不是感覺）
   How will you know it works? (one numeric metric, not a feeling)

結論：go / no-go / 先小測試，並寫出最大風險。
Conclusion: go / no-go / small test first, plus the biggest risk.

## 模式二：現況健檢（既有專案）/ Mode 2: Health check (existing project)
讀現有成果與數據，推斷它想成為什麼；評 0–10：流量成長、回訪、收入訊號、難被複製的優勢；指出「最能放大 10 倍的一件事」和「做了但不重要的事」。
Read the existing outputs and data and infer what it is trying to become; score 0–10 on traffic growth, return visits, revenue signals and hard-to-copy advantages; point out "the one thing that could scale it 10x" and "things being done that don't matter".

## 模式三：點子排名（10 選 2）/ Mode 3: Idea ranking (pick 2 out of 10)
每個點子評 影響(1–5) × 信心(1–5) ÷ 投入(1–5) = ICE 分數，排序，再套限制：使用者每天可用時間、預算、依賴他人與否。輸出排序表與理由。
Score each idea as Impact (1–5) × Confidence (1–5) ÷ Effort (1–5) = ICE score, rank them, then apply constraints: the user's daily available time, budget, and whether it depends on others. Output a ranked table with reasons.

## 補充：合成訪談（我們自己加的，非 ECC 原文）/ Addition: synthetic interviews (added by us, not in the original ECC text)
- 用 Gemini 扮演 3 種目標讀者，各問 5 個問題，找出疑慮與用詞。
  Have Gemini role-play 3 types of target readers, asking each 5 questions, to find concerns and wording.
- 這只是找盲點的假設練習，**不是真實客戶證據**；報告要標明「模擬」。真實驗證靠免費文章的閱讀/收藏、搜尋量、留言。
  This is only a hypothetical exercise to find blind spots, **not real customer evidence**; the report must label it "模擬" (simulation). Real validation comes from reads / saves of free articles, search volume and comments.

## 輸出 / Output
行動導向的小文件，不寫長論文；每個建議附一個具體下一步。
A short, action-oriented document, not a long essay; each recommendation comes with one concrete next step.

## 賺錢連結 / Monetization Link
副業最貴的是時間。先用 1 頁 brief 與 ICE 排名篩掉弱點子，只做分數最高的 1–2 個。
The most expensive thing in a side hustle is time. Use a 1-page brief and ICE ranking to filter out weak ideas first, and only pursue the top-scoring 1–2.
