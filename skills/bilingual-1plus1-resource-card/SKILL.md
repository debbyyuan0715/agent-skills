---
name: "bilingual-1plus1-resource-card"
description: "Use when sharing one mainstream plus one hidden-gem free website as a 4:5 card that readers in any country can translate easily: high-contrast light background, bilingual Chinese/English labels, plain domains, plus a plain-text post draft. / 要把 1 個主流加 1 個冷門寶藏免費網站做成 4:5 圖卡，並讓各國讀者都能輕鬆翻譯時使用：高對比淺色底、中英雙語標示、清楚網域，並附純文字貼文草稿。"
---
# 雙語易翻譯 1+1 免費資源圖卡 / Bilingual, Translation-Friendly 1+1 Resource Card

把「1 個主流必收網站 + 1 個非主流寶藏網站」做成本機零成本的 1080×1350（4:5）圖卡，讓不同國家的讀者用手機長按翻譯、Google Lens／Live Text，或平台內建的「翻譯貼文」都能看懂。
Turn "1 mainstream pick + 1 hidden-gem pick" into a local, zero-cost 1080×1350 (4:5) card that readers in different countries can understand with phone translate-on-long-press, Google Lens / Live Text, or a platform's built-in post translation.

## 易翻譯規則 / Translation-Friendly Rules

1. **淺色高對比底、不加雜亂背景圖 / Light high-contrast background, no busy images**：底色 #F8FAFC，白卡片，深色文字 #0F172A，讓 OCR 容易辨識。
   Background #F8FAFC, white cards, dark text #0F172A, so OCR reads it reliably.
2. **中英雙語標示 / Bilingual labels**：分類標籤同時寫英文與中文（「01 · MAINSTREAM 主流必收」、「02 · HIDDEN GEM 非主流寶藏」），每個網站的說明都有中文一行＋英文一行。
   Category tags carry both English and Chinese ("01 · MAINSTREAM 主流必收", "02 · HIDDEN GEM 非主流寶藏"), and every site description has one Chinese line plus one English line.
3. **網址用純網域、等寬字 / Plain domain in monospace**：例如 example.com，不加追蹤參數，方便讀者抄寫或辨識。
   e.g. example.com, without tracking parameters, so readers can copy or recognize it.
4. **字大、留白足、不用表情符號堆疊 / Large type, generous spacing, no emoji clutter**：說明每行不超過約 30 個中文字。
   Keep each description line to roughly 30 Chinese characters.
5. **貼文本文也要完整 / The post text must be complete too**：圖卡之外，貼文純文字要寫出兩個網站名稱、一句話價值與完整網址，平台內建翻譯才能翻到全部重點。
   Besides the card, the plain post text lists both site names, a one-line value and full URLs, so built-in translation covers every key point.
6. **發文前先確認 / Confirm before posting**：只產出圖卡與草稿；對外發布要等主人明確同意。
   Produce the card and draft only; publishing waits for the owner's explicit approval.

## 做法 / Steps

1. 選 1 個主流站＋1 個冷門寶藏站，實際打開確認網址可用，並確認沒有和之前分享過的重複。
   Pick 1 mainstream site + 1 hidden gem, open both to confirm the URLs work, and check they were not shared before.
2. 複製 [templates/card-sample.json](templates/card-sample.json)，填入品牌、主題、兩個網站的名稱、網址、中英文說明、頁尾與日期。
   Copy [templates/card-sample.json](templates/card-sample.json) and fill in the brand, theme, both sites' names, URLs, Chinese and English descriptions, footer and date.
3. 產生圖卡 / Render the card:

~~~bash
python3 scripts/render_card.py card.json card.png --html card.html
~~~

   需要無頭 Chrome／Chromium（google-chrome、chromium，或設定 CHROME_BIN）。加上 --scale 2 可輸出 2 倍解析度。
   Needs headless Chrome/Chromium (google-chrome, chromium, or set CHROME_BIN). Add --scale 2 to render at double resolution.
4. 打開 PNG 檢查：文字沒有被截斷、沒有缺字、兩個網域正確、沒有私人帳號或內部名稱。
   Open the PNG and check: no clipped text, no missing glyphs, both domains correct, no private accounts or internal names.
5. 寫純文字貼文草稿 / Write the plain-text post draft：

~~~text
<主題> 1+1

1. 主流必收 / Mainstream: <網站名稱>
<一句話說明>
<完整網址>

2. 非主流寶藏 / Hidden gem: <網站名稱>
<一句話說明>
<完整網址>

<一句收藏提醒>
~~~

6. 交付圖卡、草稿，以及兩個網址的檢查結果，等主人決定是否發布。
   Deliver the card, the draft and the URL check results, and wait for the owner's decision on publishing.

## 檔案 / Files

- [templates/card-template.html](templates/card-template.html)：圖卡版型，使用 {{PLACEHOLDER}} 欄位。/ Card layout with {{PLACEHOLDER}} fields.
- [templates/card-sample.json](templates/card-sample.json)：範例資料（使用 example.com 等示範網址）。/ Sample data (uses placeholder domains such as example.com).
- [scripts/render_card.py](scripts/render_card.py)：填入資料並用無頭 Chrome 截圖成 PNG；欄位缺少或仍有未填欄位時會停止。/ Fills the template and screenshots it to PNG with headless Chrome; stops if a field is missing or a placeholder is left unfilled.

搭配 / Pairs with: [free-resources-1plus1-site](../free-resources-1plus1-site/SKILL.md)（把每天的 1+1 累積成可搜尋的雙語資源庫網站 / builds the daily pairs into a searchable bilingual resource site）。
