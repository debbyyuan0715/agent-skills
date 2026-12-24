---
name: "garment-fabric-inventory"
description: "用於成衣現場的布捲／輔料盤點：碼與公尺換算、盤點欄位與缸號管理、QR 標籤格式、合計與 CSV 匯出。當使用者問到布捲盤點、輔料盤點、碼數公尺換算、缸號色差或布捲 QR 標籤時使用。可搭配離線工具 https://debbyyuan0715.github.io/garment-floor-tools/offline/ 。 For fabric-roll / trims inventory on the garment floor: yard ↔ meter conversion, inventory fields and dye-lot management, QR label format, totals and CSV export. Use when the user asks about fabric-roll or trims stock-taking, yards-to-meters conversion, dye lots / shade variation, or fabric-roll QR labels. Works with the offline toolkit at https://debbyyuan0715.github.io/garment-floor-tools/offline/ ."
---
# 布捲／輔料盤點與 QR 標籤 / Fabric Roll & Trims Inventory and QR Labels

先問清楚輸入、照步驟計算、回答前做檢查、用固定格式回報。每個數字都要寫出公式或來源；屬於經驗值的要標明「經驗值」。

*Clarify the inputs first, follow the steps to calculate, check before answering, and report in the fixed format. Show the formula or source for every number; mark rules of thumb as 「經驗值」(rule of thumb).*

## 何時使用 / When to use

- 使用者問到布捲或輔料盤點、碼數與公尺換算、缸號與色差管理、布捲 QR 標籤格式，或盤點合計與 CSV 匯出。
  *The user asks about fabric-roll or trims stock-taking, yards ↔ meters conversion, dye-lot and shade-variation management, fabric-roll QR label format, or inventory totals and CSV export.*
- 產線平衡與小時產量請改用 `garment-line-balancing`；AQL 成品抽檢請改用 `garment-aql-inspection`。
  *For line balancing and hourly output use `garment-line-balancing`; for finished-goods AQL inspection use `garment-aql-inspection`.*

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
| 布料盤點 / Fabric inventory | 捲號／批號、缸號、品名、數量與單位（碼或公尺）、儲位<br>Roll no. / lot no., dye lot, item name, quantity and unit (yards or meters), storage location |

輸入不足時先問，不要自行假設數量或單位。

*If inputs are missing, ask first; do not assume quantities or units yourself.*

## 布捲／輔料盤點與 QR / Fabric Roll & Trims Inventory and QR

步驟：
*Steps:*

1. 換算：公尺 = 碼 × 0.9144；碼 = 公尺 ÷ 0.9144。
   *Conversion: meters = yards × 0.9144; yards = meters ÷ 0.9144.*
2. 盤點欄位：捲號／批號、缸號、料號／品名、規格／顏色、數量、儲位、備註。同一缸號的布盡量放在一起並標示，避免色差混用。
   *Inventory fields: roll no. / lot no., dye lot, material no. / item name, specification / color, quantity, storage location, remarks. Keep fabric of the same dye lot together and labeled where possible, to avoid mixing shades.*
3. QR 內容格式：`ROLL|捲號|缸號|碼數(yd)|儲位`，掃碼後依 `|` 拆欄。
   *QR content format: `ROLL|roll no.|dye lot|yards (yd)|storage location`, split into fields on `|` after scanning.*
4. 合計總捲數、總碼數、總公尺數；匯出 CSV 加 UTF-8 BOM。
   *Total the number of rolls, total yards and total meters; add a UTF-8 BOM when exporting CSV.*

檢查：單位是否混用；重複捲號要提醒；數量不可為負。

*Checks: whether units are mixed; flag duplicate roll numbers; quantities cannot be negative.*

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
