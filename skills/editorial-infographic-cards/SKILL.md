---
name: "Editorial Infographic Cards"
description: "Use when turning an article, guide, breakdown, or script into high-bookmark 4:5 editorial magazine-style two-column infographic cards (報紙雜誌風雙欄圖解卡) with minimalist diagrams and takeaway rule boxes for X, Threads, or Instagram carousels at $0 locally."
---
# 報紙雜誌風雙欄圖解卡（Editorial Infographic Cards）

用純本機 HTML/CSS + 無頭 Chrome（`/usr/bin/google-chrome`）零成本產出高收藏率的「報紙／雜誌雙欄圖解卡」，適合 X、Threads（脆）、Instagram 多圖輪播與文章懶人包。

## 規格與視覺系統

- **尺寸比例**：`960 × 1200` px（4:5 直式，X／脆／IG 滑動閱讀最吃版面），可用 `--force-device-scale-factor=2` 出高解析度圖。
- **紙感與配色（克制、不花俏）**：
  - 底色：乾淨報紙白 `#FDFDFB` 或 `#FFFFFF`
  - 主文字：深墨黑 `#111827`；次要標註：冷灰 `#6B7280`；細分隔線 `#E5E7EB`
  - 唯一強調色：淡鋼藍灰底 `#EEF3F7` 配鋼藍框／字 `#335C81`（絕不用高飽和漸層或霓虹色）
- **字體搭配（本機已內建，繁中／日／英皆不缺字）**：
  - 主標／欄標：`Noto Serif CJK TC`（粗體，營造權威雜誌感）；英文副標可用斜體襯線體
  - 內文／表格／圖表標籤：`Noto Sans CJK TC`（行高 `1.55`–`1.65`，段落留白清楚）
  - 頁首小標：上方細線＋置左全大寫主題名＋置右頁碼（`1`, `2`, `3`…）；右下角放作者簽名（如 `@handle`）

## 版面結構

1. **第 1 頁（封面＋開場）**：
   - 左欄：特大襯線主標題＋斜體副標＋首字放大（Drop Cap）開場故事＋底部極簡時間軸或流程圖。
   - 右欄：`SECTION 01` 第一個核心觀念＋一組虛線／實線對比方框（如「最壞情況 vs 最好情況」）。
2. **第 2～N 頁（雙欄乾貨頁）**：
   - 採用 `display: grid; grid-template-columns: 1fr 1fr; gap: 36px;` 雙欄排法，每頁放 2 個小節（`SECTION 02`、`SECTION 03`…）。
   - 每頁至少穿插 **1 個內嵌極簡視覺元件**（純 HTML/CSS 或 inline SVG，零外部圖床依賴），避免純文字牆：
     - **公式拆解卡**：`[項目 A] × [項目 B] = [結果]` 圓角細框排列
     - **雙欄分工／對照表**：例如「你負責做什麼 vs AI 負責做什麼」
     - **階梯圖／飛輪圖／時間軸**：3–5 節點極簡線條圖搭配短註解
     - **編號行動清單**：1–7 步速查表或可複製的 Prompt 方框
3. **每頁必備「底部灰藍框金句（RULE / 原則）」**：
   - 在每欄或每頁收尾放一塊 `background: #EEF3F7; border-left: 3px solid #335C81;` 的小框，頂部小字寫 `RULE` 或 `原則`，裡面只放 **1 句能直接被截圖收藏的硬核金句**。

## 執行步驟

1. **整理與分頁**：把來源文章、腳本或指南拆成 4–10 頁（每頁控制在 180–260 中文字或 150–220 英文詞以內，確保雙欄留白舒適、絕不擠爆）。遵守原創與事實原則：不照抄他人原文、不編造數據，示意數字務必標明為舉例。
2. **生成 HTML**：每頁寫成獨立固定畫布（`width: 960px; height: 1200px; overflow: hidden;`）的 HTML 檔，存放在 `<workspace>/` 下的專案資料夾（避開 `dist`/`build`/`out`）。
3. **本機零成本出圖**：
   ```bash
   /usr/bin/google-chrome --headless=new --disable-gpu --no-sandbox \
     --hide-scrollbars --window-size=960,1200 --force-device-scale-factor=1 \
     --screenshot=<workspace>/<dir>/card-01.png file://<workspace>/<dir>/card-01.html
   ```
4. **逐張視覺驗收（必填）**：出圖後用 `Read` 檢查每張 PNG，確認底部無裁切、雙欄未溢出、中英日字體無方塊缺字、圖表線條與文字不重疊；若有溢出則微調字級或刪減贅字後重出。
5. **交付**：將確認無誤的圖檔以附件或檔案路徑交給使用者審核；未經使用者明示同意不得自行對外發布。
