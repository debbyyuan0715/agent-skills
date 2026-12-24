---
name: "editorial-infographic-cards"
description: "Use when turning an article, guide, breakdown, or script into high-bookmark 4:5 editorial magazine-style two-column infographic cards (報紙雜誌風雙欄圖解卡) with minimalist diagrams and takeaway rule boxes for X, Threads, or Instagram carousels at $0 locally. / 把文章、指南、拆解或腳本，用本機零成本（$0）做成高收藏率的 4:5 報紙雜誌風雙欄圖解卡，搭配極簡圖表與重點原則框，適合 X、Threads 或 Instagram 多圖輪播時使用。"
---
# 報紙雜誌風雙欄圖解卡 / Editorial Infographic Cards

用純本機 HTML/CSS + 無頭 Chrome（`/usr/bin/google-chrome`）零成本產出高收藏率的「報紙／雜誌雙欄圖解卡」，適合 X、Threads（脆）、Instagram 多圖輪播與文章懶人包。
Produce highly bookmarkable "newspaper / magazine two-column infographic cards" at zero cost with purely local HTML/CSS + headless Chrome (`/usr/bin/google-chrome`), suitable for X, Threads and Instagram carousels and article summaries.

## 規格與視覺系統 / Specs and Visual System

- **尺寸比例 / Size and ratio**: `960 × 1200` px（4:5 直式，X／脆／IG 滑動閱讀最吃版面），可用 `--force-device-scale-factor=2` 出高解析度圖。
  `960 × 1200` px (4:5 portrait, which fills the feed best when scrolling on X / Threads / IG); use `--force-device-scale-factor=2` for high-resolution output.
- **紙感與配色（克制、不花俏）/ Paper feel and palette (restrained, not flashy)**:
  - 底色：乾淨報紙白 `#FDFDFB` 或 `#FFFFFF`
    Background: clean newsprint white `#FDFDFB` or `#FFFFFF`
  - 主文字：深墨黑 `#111827`；次要標註：冷灰 `#6B7280`；細分隔線 `#E5E7EB`
    Main text: deep ink black `#111827`; secondary labels: cool gray `#6B7280`; thin dividers `#E5E7EB`
  - 唯一強調色：淡鋼藍灰底 `#EEF3F7` 配鋼藍框／字 `#335C81`（絕不用高飽和漸層或霓虹色）
    The only accent: light steel blue-gray background `#EEF3F7` with steel blue border / text `#335C81` (never highly saturated gradients or neon colors)
- **字體搭配（本機已內建，繁中／日／英皆不缺字）/ Typography (built in locally; no missing glyphs for Traditional Chinese / Japanese / English)**:
  - 主標／欄標：`Noto Serif CJK TC`（粗體，營造權威雜誌感）；英文副標可用斜體襯線體
    Main title / column headings: `Noto Serif CJK TC` (bold, for an authoritative magazine feel); English subtitles may use an italic serif
  - 內文／表格／圖表標籤：`Noto Sans CJK TC`（行高 `1.55`–`1.65`，段落留白清楚）
    Body / tables / chart labels: `Noto Sans CJK TC` (line height `1.55`–`1.65`, clear paragraph spacing)
  - 頁首小標：上方細線＋置左全大寫主題名＋置右頁碼（`1`, `2`, `3`…）；右下角放作者簽名（如 `@handle`）
    Page header: a thin top line + left-aligned ALL-CAPS topic name + right-aligned page number (`1`, `2`, `3`…); author signature (e.g. `@handle`) in the bottom-right corner

## 版面結構 / Layout Structure

1. **第 1 頁（封面＋開場）/ Page 1 (cover + opening)**:
   - 左欄：特大襯線主標題＋斜體副標＋首字放大（Drop Cap）開場故事＋底部極簡時間軸或流程圖。
     Left column: extra-large serif main title + italic subtitle + opening story with a drop cap + a minimalist timeline or flowchart at the bottom.
   - 右欄：`SECTION 01` 第一個核心觀念＋一組虛線／實線對比方框（如「最壞情況 vs 最好情況」）。
     Right column: `SECTION 01` with the first core idea + a pair of dashed / solid comparison boxes (e.g. "worst case vs best case").
2. **第 2～N 頁（雙欄乾貨頁）/ Pages 2–N (two-column content pages)**:
   - 採用 `display: grid; grid-template-columns: 1fr 1fr; gap: 36px;` 雙欄排法，每頁放 2 個小節（`SECTION 02`、`SECTION 03`…）。
     Use a two-column layout with `display: grid; grid-template-columns: 1fr 1fr; gap: 36px;`, placing 2 sections per page (`SECTION 02`, `SECTION 03`…).
   - 每頁至少穿插 **1 個內嵌極簡視覺元件**（純 HTML/CSS 或 inline SVG，零外部圖床依賴），避免純文字牆：
     Include at least **1 embedded minimalist visual element** per page (pure HTML/CSS or inline SVG, no external image hosting) to avoid walls of text:
     - **公式拆解卡 / Formula breakdown card**: `[項目 A] × [項目 B] = [結果]` 圓角細框排列
       `[Item A] × [Item B] = [Result]` arranged in thin rounded boxes
     - **雙欄分工／對照表 / Two-column split / comparison table**: 例如「你負責做什麼 vs AI 負責做什麼」
       e.g. "what you do vs what AI does"
     - **階梯圖／飛輪圖／時間軸 / Ladder / flywheel / timeline**: 3–5 節點極簡線條圖搭配短註解
       minimalist line diagrams with 3–5 nodes and short annotations
     - **編號行動清單 / Numbered action list**: 1–7 步速查表或可複製的 Prompt 方框
       a 1–7 step quick-reference list or a copyable prompt box
3. **每頁必備「底部灰藍框金句（RULE / 原則）」/ Every page needs a "bottom gray-blue takeaway box (RULE / 原則)"**:
   - 在每欄或每頁收尾放一塊 `background: #EEF3F7; border-left: 3px solid #335C81;` 的小框，頂部小字寫 `RULE` 或 `原則`，裡面只放 **1 句能直接被截圖收藏的硬核金句**。
     At the end of each column or page, add a small box with `background: #EEF3F7; border-left: 3px solid #335C81;`, label it `RULE` or `原則` in small text at the top, and put in **only 1 solid takeaway sentence worth screenshotting and saving**.

## 執行步驟 / Steps

1. **整理與分頁 / Organize and paginate**: 把來源文章、腳本或指南拆成 4–10 頁（每頁控制在 180–260 中文字或 150–220 英文詞以內，確保雙欄留白舒適、絕不擠爆）。遵守原創與事實原則：不照抄他人原文、不編造數據，示意數字務必標明為舉例。
   Split the source article, script or guide into 4–10 pages (keep each page within 180–260 Chinese characters or 150–220 English words, so the two columns keep comfortable whitespace and never feel crammed). Follow originality and accuracy principles: don't copy others' text verbatim, don't fabricate data, and always mark illustrative numbers as examples.
2. **生成 HTML / Generate the HTML**: 每頁寫成獨立固定畫布（`width: 960px; height: 1200px; overflow: hidden;`）的 HTML 檔，存放在 `<workspace>/` 下的專案資料夾（避開 `dist`/`build`/`out`）。
   Write each page as its own HTML file with a fixed canvas (`width: 960px; height: 1200px; overflow: hidden;`), stored in a project folder under `<workspace>/` (avoid `dist` / `build` / `out`).
3. **本機零成本出圖 / Render locally at zero cost**:
   ```bash
   /usr/bin/google-chrome --headless=new --disable-gpu --no-sandbox \
     --hide-scrollbars --window-size=960,1200 --force-device-scale-factor=1 \
     --screenshot=<workspace>/<dir>/card-01.png file://<workspace>/<dir>/card-01.html
   ```
4. **逐張視覺驗收（必填）/ Visual check of every card (required)**: 出圖後用 `Read` 檢查每張 PNG，確認底部無裁切、雙欄未溢出、中英日字體無方塊缺字、圖表線條與文字不重疊；若有溢出則微調字級或刪減贅字後重出。
   After rendering, use `Read` to inspect every PNG: confirm nothing is cut off at the bottom, the columns don't overflow, Chinese / English / Japanese text shows no missing-glyph boxes, and chart lines don't overlap text; if anything overflows, adjust font sizes or trim redundant words and render again.
5. **交付 / Delivery**: 將確認無誤的圖檔以附件或檔案路徑交給使用者審核；未經使用者明示同意不得自行對外發布。
   Hand the verified images to the user as attachments or file paths for review; never publish them externally without the user's explicit consent.
