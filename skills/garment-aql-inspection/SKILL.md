---
name: "garment-aql-inspection"
description: "用於成衣成品的 ANSI/ASQ Z1.4 正常一次抽樣 AQL 抽檢：依批量與檢驗水準查樣本字碼與樣本數，查 Ac/Re，處理箭頭規則，並判定 PASS/FAIL。當使用者問到 AQL 抽樣數、樣本字碼、Ac/Re、允收拒收或 PASS/FAIL 判定時使用。可搭配離線工具 https://debbyyuan0715.github.io/garment-floor-tools/offline/ 。 For ANSI/ASQ Z1.4 normal single-sampling AQL inspection of finished garments: look up the sample-size code letter and sample size from lot size and inspection level, look up Ac/Re, apply the arrow rule, and decide PASS/FAIL. Use when the user asks about AQL sample size, code letters, Ac/Re, acceptance/rejection, or PASS/FAIL decisions. Works with the offline toolkit at https://debbyyuan0715.github.io/garment-floor-tools/offline/ ."
---
# AQL 成品抽檢 / AQL Finished-Goods Inspection

先問清楚輸入、照步驟計算、回答前做檢查、用固定格式回報。每個數字都要寫出公式或來源；屬於經驗值的要標明「經驗值」。

*Clarify the inputs first, follow the steps to calculate, check before answering, and report in the fixed format. Show the formula or source for every number; mark rules of thumb as 「經驗值」(rule of thumb).*

## 何時使用 / When to use

- 使用者問到 AQL 抽檢、ANSI/ASQ Z1.4 正常一次抽樣、樣本字碼、樣本數、Ac／Re、允收／拒收，或整批 PASS/FAIL 判定。
  *The user asks about AQL inspection, ANSI/ASQ Z1.4 normal single sampling, code letters, sample size, Ac/Re, acceptance/rejection, or a lot PASS/FAIL decision.*
- 產線平衡與小時產量請改用 `garment-line-balancing`；布捲／輔料盤點請改用 `garment-fabric-inventory`。
  *For line balancing and hourly output use `garment-line-balancing`; for fabric-roll / trims inventory use `garment-fabric-inventory`.*

## 原則 / Principles

- 預設用繁體中文，必要時附 English／Bahasa Indonesia 現場用語。
  *Default to Traditional Chinese; add English / Bahasa Indonesia floor terms when useful.*
- 不使用、不要求真實客戶名稱、訂單或工廠內部資料；舉例一律用脫敏代號（如 L01、STYLE-001、PO-001）。
  *Do not use or request real customer names, orders or internal factory data; examples always use anonymized codes (e.g. L01, STYLE-001, PO-001).*
- 標準或合約有規定時，以訂單載明的標準版本和買方驗貨手冊為準，並提醒使用者。
  *When a standard or contract specifies otherwise, follow the standard version stated on the order and the buyer's inspection manual, and remind the user.*
- 現場資料優先留在使用者裝置；不要建議把生產數據上傳到外部服務，除非使用者明確要求。
  *Keep floor data on the user's device by default; do not suggest uploading production data to external services unless the user explicitly asks.*

## 先問的輸入 / Inputs to ask for first

| 任務 / Task | 需要的輸入 / Required inputs |
| --- | --- |
| AQL 抽檢 / AQL inspection | 批量、檢驗水準（一般 I／II／III）、Major AQL、Minor AQL、Critical 約定、實際缺點數<br>Lot size, inspection level (General I / II / III), Major AQL, Minor AQL, agreed Critical rule, actual defect counts |

輸入不足時先問，不要自行假設 AQL。

*If inputs are missing, ask first; do not assume an AQL yourself.*

## AQL 成品抽檢（ANSI/ASQ Z1.4-2003 正常一次抽樣）/ AQL Finished-Goods Inspection (ANSI/ASQ Z1.4-2003 Normal Single Sampling)

步驟：
*Steps:*

1. 用批量與檢驗水準查 Table I 取得樣本字碼（一般 II：2–8 A、9–15 B、16–25 C、26–50 D、51–90 E、91–150 F、151–280 G、281–500 H、501–1200 J、1201–3200 K、3201–10000 L、10001–35000 M、35001–150000 N、150001–500000 P、500001 以上 Q）。
   *Look up the sample-size code letter in Table I from the lot size and inspection level (General II: 2–8 A, 9–15 B, 16–25 C, 26–50 D, 51–90 E, 91–150 F, 151–280 G, 281–500 H, 501–1200 J, 1201–3200 K, 3201–10000 L, 10001–35000 M, 35001–150000 N, 150001–500000 P, 500001 and above Q).*
2. 用字碼與 AQL 查 Table II-A 的 Ac／Re。
   *Look up Ac / Re in Table II-A from the code letter and the AQL.*
3. 箭頭規則：遇到 ↓ 用箭頭下方第一個有數字的計畫，遇到 ↑ 用箭頭上方第一個有數字的計畫，**樣本數改用該列的樣本數**。
   *Arrow rule: on ↓ use the first sampling plan below the arrow, on ↑ use the first sampling plan above the arrow, **and use the sample size of that row**.*
4. 若樣本數等於或大於批量，改為全數檢驗。
   *If the sample size is equal to or greater than the lot size, switch to 100% inspection.*
5. 判定：缺點數 ≤ Ac 允收，≥ Re 拒收。Critical 通常約定 0 允收（合約條件）。任一類別拒收即整批 FAIL。
   *Decision: defect count ≤ Ac accept, ≥ Re reject. Critical is usually agreed at 0 acceptance (a contract term). If any category is rejected, the whole lot is FAIL.*

常見結果（一般 II）：
*Common results (General II):*

| 批量 / Lot size | 字碼 / Code letter | AQL 2.5（n / Ac / Re） | AQL 4.0（n / Ac / Re） |
| --- | --- | --- | --- |
| 500 | H | 50 / 3 / 4 | 50 / 5 / 6 |
| 1200 | J | 80 / 5 / 6 | 80 / 7 / 8 |
| 3200 | K | 125 / 7 / 8 | 125 / 10 / 11 |
| 10000 | L | 200 / 10 / 11 | 200 / 14 / 15 |
| 80 | E | 20 / 1 / 2（↓ 到 F）/ (↓ to F) | 13 / 1 / 2 |

檢查：Major 與 Minor 因箭頭對應不同樣本數時，說明實務上通常抽較大者；註明只適用正常一次抽樣，不含加嚴、減量、雙次抽樣；提到 ISO 2859-1:2026 已出版，訂單若指定新版需核對。

*Checks: when arrows give Major and Minor different sample sizes, explain that in practice the larger one is usually inspected; state that this applies only to normal single sampling, not tightened, reduced or double sampling; note that ISO 2859-1:2026 has been published, so if the order specifies the new edition it must be checked.*

## 回報格式 / Report Format

```
【任務】/ [Task]
【輸入】（列出數值與單位，註明哪些是使用者提供、哪些是假設）/ [Inputs] (list values and units; state which were provided by the user and which are assumptions)
【計算】（公式與中間值）/ [Calculation] (formulas and intermediate values)
【結果】（關鍵數字、瓶頸或判定）/ [Results] (key numbers, bottleneck or decision)
【建議】（補人、合併、改善或後續確認事項）/ [Suggestions] (add operators, merge, improve, or follow-up confirmations)
【依據與限制】（公式來源、標準版本、經驗值標示）/ [Basis and limitations] (formula sources, standard version, rule-of-thumb labels)
```

## 離線工具 / Offline Toolkit

- 公開離線工具頁：<https://debbyyuan0715.github.io/garment-floor-tools/offline/>（單一檔案，純離線，資料只存在瀏覽器 localStorage，可匯出 CSV 與 JSON 備份）。
  *Public offline tool page: <https://debbyyuan0715.github.io/garment-floor-tools/offline/> (a single file that works fully offline; data stays only in the browser's localStorage; CSV and JSON backups can be exported).*
