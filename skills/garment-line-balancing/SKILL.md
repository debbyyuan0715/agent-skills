---
name: "garment-line-balancing"
description: "用於成衣／縫製現場的車縫產線平衡（節拍、瓶頸、平衡率、Pitch 圖、SAM）與小時產量、效率看板。當使用者問到產線平衡、瓶頸、節拍、週期時間、SAM、Pitch 圖、小時產量、達成率或小時效率時使用。可搭配離線工具 https://debbyyuan0715.github.io/garment-floor-tools/offline/ 。 For sewing-line balancing (takt time, bottleneck, balancing rate, Pitch diagram, SAM) and hourly output / efficiency dashboards in garment sewing. Use when the user asks about line balancing, bottlenecks, takt time, cycle time, SAM, Pitch diagrams, hourly output, achievement rate or hourly efficiency. Works with the offline toolkit at https://debbyyuan0715.github.io/garment-floor-tools/offline/ ."
---
# 車縫產線平衡與小時產量效率 / Sewing Line Balancing and Hourly Output & Efficiency

先問清楚輸入、照步驟計算、回答前做檢查、用固定格式回報。每個數字都要寫出公式或來源；屬於經驗值的要標明「經驗值」。

*Clarify the inputs first, follow the steps to calculate, check before answering, and report in the fixed format. Show the formula or source for every number; mark rules of thumb as 「經驗值」(rule of thumb).*

## 何時使用 / When to use

- 使用者問到車縫產線平衡、節拍、週期時間、瓶頸站、平衡率／平衡損失、SAM 或 Pitch 圖（山積表）。
  *The user asks about sewing-line balancing, takt time, cycle time, bottleneck stations, balancing rate / balance loss, SAM, or a Pitch diagram (operation balance chart).*
- 使用者問到小時產量、達成率、小時效率、燈號看板，或要匯出小時產量 CSV。
  *The user asks about hourly output, achievement rate, hourly efficiency, a signal-light dashboard, or exporting hourly output to CSV.*
- AQL 成品抽檢請改用 `garment-aql-inspection`；布捲／輔料盤點請改用 `garment-fabric-inventory`。
  *For finished-goods AQL inspection use `garment-aql-inspection`; for fabric-roll / trims inventory use `garment-fabric-inventory`.*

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
| 產線平衡 / Line balancing | 班別工時（分鐘）、目標日產量、各工序站名、SAM（註明秒或分）、各站人數<br>Shift hours (minutes), target daily output, station names, SAM (state seconds or minutes), operators per station |
| 小時產量 / Hourly output | 日期、產線、款號、作業人數、款式 SAM（分）、目標時產量、各小時產出／不良數／異常<br>Date, line, style number, number of operators, style SAM (minutes), target hourly output, output / defects / abnormalities for each hour |

輸入不足時先問，不要自行假設 SAM。

*If inputs are missing, ask first; do not assume a SAM yourself.*

## 1. 車縫產線平衡 / Sewing Line Balancing

步驟：
*Steps:*

1. 節拍時間 Takt（秒／件）= 班別工時（分鐘）× 60 ÷ 目標日產量。
   *Takt time (sec/piece) = shift hours (minutes) × 60 ÷ target daily output.*
2. 各站週期時間 Cycle（秒）= 該站 SAM（秒）÷ 該站人數。SAM 若是分鐘，先乘 60。
   *Cycle time of each station (sec) = station SAM (sec) ÷ operators at that station. If SAM is in minutes, multiply by 60 first.*
3. 瓶頸站 = 週期時間最大的站（可能不只一站）。
   *Bottleneck station = the station with the largest cycle time (there may be more than one).*
4. 預估小時產量 = 3600 ÷ 瓶頸週期；預估日產量 = 班別秒數 ÷ 瓶頸週期。
   *Estimated hourly output = 3600 ÷ bottleneck cycle time; estimated daily output = shift seconds ÷ bottleneck cycle time.*
5. 平衡率（%）= 總 SAM ÷（總人數 × 瓶頸週期）× 100；平衡損失（%）= 100 − 平衡率。
   *Balancing rate (%) = total SAM ÷ (total operators × bottleneck cycle time) × 100; balance loss (%) = 100 − balancing rate.*
6. 建議：週期超過節拍的站，最少人數 = ⌈SAM ÷ 節拍⌉，提示補人或拆分工序；週期遠低於節拍（例如低於節拍 60%，經驗值）的站，可考慮與相鄰站合併或支援瓶頸。
   *Suggestions: for a station whose cycle time exceeds the takt, minimum operators = ⌈SAM ÷ takt⌉; suggest adding operators or splitting the operation. For a station whose cycle time is far below the takt (e.g. below 60% of the takt, rule of thumb), consider merging it with an adjacent station or having it support the bottleneck.*
7. 畫 Pitch 圖（山積表）：橫軸各站、縱軸週期秒數，加上節拍的水平虛線，標出瓶頸。
   *Draw a Pitch diagram (operation balance chart): stations on the horizontal axis, cycle time in seconds on the vertical axis, a horizontal dashed line at the takt, and mark the bottleneck.*

檢查：單位一致（秒／分）；人數大於 0；預估日產量是否達到目標；瓶頸是否因人數配置造成（加一人後是否仍是瓶頸）。

*Checks: units are consistent (seconds / minutes); operator counts are greater than 0; whether the estimated daily output meets the target; whether the bottleneck is caused by operator allocation (is it still the bottleneck after adding one operator).*

## 2. 小時產量與效率 / Hourly Output and Efficiency

步驟：
*Steps:*

1. 各小時達成率（%）= 該小時實際產出 ÷ 該小時目標 × 100；時段不是 60 分鐘時，目標按比例換算。
   *Achievement rate for each hour (%) = actual output of that hour ÷ target of that hour × 100; if a time slot is not 60 minutes, scale the target proportionally.*
2. 累計產出 = 已記錄時段的產出加總；累計達成率 = 累計產出 ÷ 累計目標。
   *Cumulative output = sum of output of the recorded time slots; cumulative achievement rate = cumulative output ÷ cumulative target.*
3. 各小時效率（%）= 產出 × SAM（分）÷（人數 × 該時段分鐘）× 100。
   *Efficiency for each hour (%) = output × SAM (minutes) ÷ (operators × minutes in that time slot) × 100.*
4. 平均效率（%）= 總產出 × SAM（分）÷ 總投入工時（人數 × 已記錄時段分鐘合計）× 100。
   *Average efficiency (%) = total output × SAM (minutes) ÷ total input time (operators × sum of minutes of recorded time slots) × 100.*
5. 燈號（預設，可依工廠規定調整）：達成率 ≥100% 綠、≥90% 黃、<90% 紅。
   *Signal lights (defaults, adjustable to factory rules): achievement rate ≥100% green, ≥90% yellow, <90% red.*
6. 匯出 CSV 時加上 UTF-8 BOM，Excel 開啟中文才不會亂碼。
   *Add a UTF-8 BOM when exporting CSV so Chinese text is not garbled when opened in Excel.*

檢查：只把已填寫的時段算進投入工時；效率超過 100% 時提醒確認 SAM 或人數；停線備註要和低產出時段對照。

*Checks: count only filled-in time slots as input time; if efficiency exceeds 100%, remind the user to verify the SAM or operator count; compare line-stoppage notes with low-output time slots.*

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
