# agent-skills

語言：[English](README.md) · [繁體中文](README.zh-Hant.md) · [Bahasa Indonesia](README.id.md) · [日本語](README.ja.md) · [Português (Brasil)](README.pt-BR.md)

一組給 AI 助理（Claude、Cursor、Codex 等支援 `SKILL.md` 格式的工具）使用的自訂技能，共 27 個，涵蓋內容創作、市場研究、成衣工廠現場作業、Gemini 工具使用、助理管理、免費資源分享、LINE 機器人與音訊品管。技能檔本身以繁體中文搭配英文撰寫，方便載入這些技能的工具繼續運作；本 README、[NOTICE.md](NOTICE.md)，以及 `docs/` 底下的 GitHub Pages 目錄與文章提供五種語言。

## 技能清單（27）

| 分類 | 技能 | 用途 |
|---|---|---|
| 內容創作 | [comment-mining](skills/comment-mining/SKILL.md)<br>留言挖礦與爆款選題蒸餾 | 從貼文／影片留言挖出購買意圖、痛點與爆款選題。 |
| 內容創作 | [content-repurpose](skills/content-repurpose/SKILL.md)<br>一份素材 → 多平台草稿 | 把一份素材改寫成 Threads、Shorts、方格子、電子報等平台草稿。 |
| 內容創作 | [voice-article-writing](skills/voice-article-writing/SKILL.md)<br>用作者本人的語氣寫長文 | 依作者本人語氣，從真實筆記寫長文，不編造事實。 |
| 內容創作 | [editorial-infographic-cards](skills/editorial-infographic-cards/SKILL.md)<br>報紙雜誌風雙欄圖解卡 | 用本機 HTML/CSS 與無頭 Chrome 零成本產出 4:5 報紙雜誌風雙欄圖解卡。 |
| 內容創作 | [seo-content-audit](skills/seo-content-audit/SKILL.md)<br>SEO 內容站審查（非工程師版） | 內容／聯盟網站的 SEO 審查與每週 GSC/GA4 改善建議。 |
| 內容創作 | [social-publisher](skills/social-publisher/SKILL.md)<br>多平台排程發文（SocialClaw） | 透過 SocialClaw 排程或發布多平台貼文，並查詢發送狀態。 |
| 內容創作 | [aeo-site-audit](skills/aeo-site-audit/SKILL.md)<br>SEO + AEO 網站健檢 | 六面向 SEO 健檢加上 AI 搜尋能見度實測、P0/P1/P2 排序與寫作簡報。 |
| 內容創作 | [bilingual-1plus1-resource-card](skills/bilingual-1plus1-resource-card/SKILL.md)<br>雙語易翻譯 1+1 免費資源圖卡 | 把主流＋冷門寶藏免費網站做成高對比、中英雙語的 4:5 圖卡，各國讀者都能輕鬆翻譯，附純文字草稿與產生腳本。 |
| 影像創作 | [pseudo-r2v-face-lock](skills/pseudo-r2v-face-lock/SKILL.md)<br>擬 R2V 角色鎖臉生片工作流 | 用多角度角色設定表，讓 AI 角色影片跨鏡頭保持臉部一致。 |
| 影像創作 | [video-director-kit](skills/video-director-kit/SKILL.md)<br>短片導演工具包 | 短片企劃、分鏡、開頭鉤子、長片挑精華、縮圖與動態標題剪輯清單。 |
| 影像創作 | [ai-video-storyboard-first](skills/ai-video-storyboard-first/SKILL.md)<br>AI 影片先做分鏡 | 消耗影片額度前先做 3×3 分鏡、鎖住連貫性，未經同意不重跑。 |
| 影像創作 | [tts-audio-qc](skills/tts-audio-qc/SKILL.md)<br>TTS 與旁白音訊品管 | 拆開造成爆音的雙層 TTS WAV，逐段檢查音高、響度、音色與爆音，對齊字幕，核對讀音。 |
| 研究與驗證 | [niche-market-research](skills/niche-market-research/SKILL.md)<br>利基市場／競品研究 | 有來源的利基市場／競品研究，產出做或不做的簡報。 |
| 研究與驗證 | [idea-validation](skills/idea-validation/SKILL.md)<br>點子驗證：先想清楚再動手 | 新點子的 go／no-go 診斷、現況健檢與 ICE 排名。 |
| 研究與驗證 | [deep-fact-research](skills/deep-fact-research/SKILL.md)<br>證據優先研究與情報整理 | 附來源與日期的查證、跨平台提及摘要、X 簡報、訂閱與帳單盤點，只讀不發。 |
| 研究與驗證 | [product-launch-critic](skills/product-launch-critic/SKILL.md)<br>數位商品企劃與銷售頁評論 | 從專家流程拆 SOP、產品點子壓力測試、以首次買家角度評論銷售頁，只出草稿。 |
| 工具 | [gemini-toolkit](skills/gemini-toolkit/SKILL.md)<br>Gemini 工具組 | Google／Gemini 系列工具（Vids、Flow、AI Studio、Gemini API CLI）的省錢使用方式。 |
| 工具 | [self-verify](skills/self-verify/SKILL.md)<br>做完自己先檢查 | 回報完成前實際驗收並附證據，搭配專案原則三檔範本（`templates/`）與省 Token 紅線。 |
| 工具 | [design-md](skills/design-md/SKILL.md)<br>寫出並遵守 DESIGN.md 設計規範 | 依公開 DESIGN.md 規格寫、檢查並遵守設計 token，讓網站改版風格不跑掉。 |
| 工具 | [skill-router](skills/skill-router/SKILL.md)<br>先查技能總表，再用對的技能 | 任務開始先對照技能總表，找出已安裝但不在目前清單裡的合適技能。 |
| 工具 | [line-workers-ai-bot](skills/line-workers-ai-bot/SKILL.md)<br>LINE × Cloudflare Workers AI 機器人範本 | 省 token 的 LINE webhook 範本：群組被叫到才回覆、KV 短期記憶、看圖、語音轉文字、免費即時匯率／股價／新聞，附 46 項單元測試。 |
| 成衣工廠 | [garment-line-balancing](skills/garment-line-balancing/SKILL.md)<br>車縫產線平衡與小時產量效率 | 車縫產線平衡（節拍、瓶頸、平衡率、Pitch 圖、SAM）與小時產量、效率看板（中英對照）。 |
| 成衣工廠 | [garment-aql-inspection](skills/garment-aql-inspection/SKILL.md)<br>AQL 成品抽檢 | ANSI/ASQ Z1.4 正常一次抽樣 AQL 成品抽檢：樣本數、Ac/Re 與 PASS/FAIL 判定（中英對照）。 |
| 成衣工廠 | [garment-fabric-inventory](skills/garment-fabric-inventory/SKILL.md)<br>布捲／輔料盤點與 QR 標籤 | 布捲／輔料盤點、碼↔公尺換算與 QR 標籤（中英對照）。 |
| 成衣工廠 | [zh-id-factory-translate](skills/zh-id-factory-translate/SKILL.md)<br>中文 ↔ 印尼文 工廠訊息翻譯 | 成衣工廠現場的中文 ↔ 印尼文訊息翻譯。 |
| 助理管理 | [bot-onboarding-guardrails](skills/bot-onboarding-guardrails/SKILL.md)<br>新助理入職與省額度把關 | 依「聘用／訓練／自動化／把關」四階段設定新助理，沒變化就安靜結束，四行回報，附第一則訊息範本。 |
| 網站 | [free-resources-1plus1-site](skills/free-resources-1plus1-site/SKILL.md)<br>免費資源 1+1 靜態網站 | 用純 Python 產生 GitHub Pages 雙語免費資源庫，每天新增一組 1+1，附中英切換、搜尋與篩選。 |

想直接使用現成的 Excel 抽檢報表，可用 [三語 AQL 抽檢報表 Excel（US$9）](https://debbydreams6.gumroad.com/l/ziqdhf)；免費線上計算工具見 [成衣現場工具](https://debbyyuan0715.github.io/garment-floor-tools/)。

## 付費 Excel 版

- 與 [garment-aql-inspection](skills/garment-aql-inspection/SKILL.md) 同一套抽樣邏輯的三語 AQL 抽檢報表 Excel（中文／English／Bahasa Indonesia）：輸入批量、檢驗水準與 AQL，自動查出樣本數 n、Ac／Re，並判定 PASS/FAIL。US$9。
  [Gumroad](https://debbydreams6.gumroad.com/l/ziqdhf) · 免費線上工具：https://debbyyuan0715.github.io/garment-floor-tools/offline/

## 目標進度

**27 / 100**（2026-12-28 更新：新增 5 個自寫技能）。每三週審視一次，把新的自寫或重新組合的技能整理上架。

## 使用方式

1. 複製需要的技能資料夾（例如 `skills/comment-mining/`）到你的工具讀取技能的目錄，例如 Claude Code 的 `~/.claude/skills/` 或專案內的 `.claude/skills/`。
2. 大多數技能資料夾只含 `SKILL.md`（`self-verify` 另附 `templates/` 三個原則檔範本）；`bot-onboarding-guardrails`、`bilingual-1plus1-resource-card`、`free-resources-1plus1-site`、`line-workers-ai-bot`、`tts-audio-qc` 另外附上可直接使用的範本或腳本。部分技能提到的輔助腳本或離線工具（以 `<scripts-dir>`、`<tool-dir>` 表示）**不包含在本倉庫**，請依自己的環境準備或改用等效工具。
3. 需要 API 金鑰的技能（如 Gemini API、SocialClaw）只從環境變數讀取，請勿把金鑰寫進檔案。

## 授權

[MIT](LICENSE)。其中 6 個技能改寫自 [affaan-m/everything-claude-code](https://github.com/affaan-m/everything-claude-code)（MIT），詳見 [NOTICE.md](NOTICE.md)。
