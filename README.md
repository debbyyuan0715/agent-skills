# agent-skills

一組給 AI 助理（Claude、Cursor、Codex 等支援 `SKILL.md` 格式的工具）使用的自訂技能，共 28 個，涵蓋內容創作、市場研究、成衣工廠現場作業、Gemini 工具使用、助理管理、免費資源分享、LINE 機器人與音訊品管。每個技能都以繁體中文搭配英文撰寫。
A collection of custom agent skills (the `SKILL.md` format used by Claude, Cursor, Codex and similar tools), 28 in total, for content creation, market research, garment-factory floor operations, Gemini tooling, assistant onboarding, free-resource sharing, LINE bots and audio QC. Every skill is written in both Traditional Chinese and English.

## 技能清單 / Skills（28）

| 分類 / Category | 技能 / Skill | 用途 / Purpose |
|---|---|---|
| 內容創作 Content | [comment-mining](skills/comment-mining/SKILL.md)<br>留言挖礦與爆款選題蒸餾<br>Comment Mining and Viral Topic Distillation | 從貼文／影片留言挖出購買意圖、痛點與爆款選題。<br>Mine comments for buyer intent, pain points and viral topic ideas. |
| 內容創作 Content | [content-repurpose](skills/content-repurpose/SKILL.md)<br>一份素材 → 多平台草稿<br>One Source → Multi-Platform Drafts | 把一份素材改寫成 Threads、Shorts、方格子、電子報等平台草稿。<br>Turn one source into platform-native drafts. |
| 內容創作 Content | [voice-article-writing](skills/voice-article-writing/SKILL.md)<br>用作者本人的語氣寫長文<br>Writing Long-Form Articles in the Author's Own Voice | 依作者本人語氣，從真實筆記寫長文，不編造事實。<br>Draft long-form articles in the author's own voice. |
| 內容創作 Content | [editorial-infographic-cards](skills/editorial-infographic-cards/SKILL.md)<br>報紙雜誌風雙欄圖解卡<br>Editorial Infographic Cards | 用本機 HTML/CSS 與無頭 Chrome 零成本產出 4:5 報紙雜誌風雙欄圖解卡。<br>Make 4:5 editorial infographic cards locally at no cost. |
| 內容創作 Content | [seo-content-audit](skills/seo-content-audit/SKILL.md)<br>SEO 內容站審查（非工程師版）<br>SEO Audit for Content Sites (Non-Engineer Edition) | 內容／聯盟網站的 SEO 審查與每週 GSC/GA4 改善建議。<br>SEO audit and weekly GSC/GA4 page fixes for content sites. |
| 內容創作 Content | [social-publisher](skills/social-publisher/SKILL.md)<br>多平台排程發文（SocialClaw）<br>Multi-Platform Scheduled Posting (SocialClaw) | 透過 SocialClaw 排程或發布多平台貼文，並查詢發送狀態。<br>Schedule or publish posts via SocialClaw and check delivery. |
| 內容創作 Content | [aeo-site-audit](skills/aeo-site-audit/SKILL.md)<br>SEO + AEO 網站健檢<br>SEO + AEO Site Audit | 六面向 SEO 健檢加上 AI 搜尋能見度實測、P0/P1/P2 排序與寫作簡報。<br>Six-area SEO audit plus AI search visibility testing, P0/P1/P2 ranking and writing briefs. |
| 影像創作 Video | [pseudo-r2v-face-lock](skills/pseudo-r2v-face-lock/SKILL.md)<br>擬 R2V 角色鎖臉生片工作流<br>Pseudo-R2V Face-Lock Character Video Workflow | 用多角度角色設定表，讓 AI 角色影片跨鏡頭保持臉部一致。<br>Keep an AI character's face consistent across video shots. |
| 影像創作 Video | [video-director-kit](skills/video-director-kit/SKILL.md)<br>短片導演工具包<br>Short-Form Video Director Kit | 短片企劃、分鏡、開頭鉤子、長片挑精華、縮圖與動態標題剪輯清單。<br>Short-form planning, storyboards, hooks, highlight picking, thumbnails and motion-edit lists. |
| 影像創作 Video | [ai-video-storyboard-first](skills/ai-video-storyboard-first/SKILL.md)<br>AI 影片先做分鏡<br>AI Video Storyboard-First | 消耗影片額度前先做 3×3 分鏡、鎖住連貫性，未經同意不重跑。<br>Plan a 3×3 storyboard before spending video quota, keep shot continuity, and do not rerun without approval. |
| 影像創作 Video | [mentor-habit-drama-shorts](skills/mentor-habit-drama-shorts/SKILL.md)<br>導師改造小人物｜習慣劇情短片<br>Mentor Habit Drama Shorts | 把習慣清單改編成導師指導小人物的原創劇情短影音系列，產出腳本、分鏡與 30 天打卡表。<br>Turn a list of habits into an original short-drama series where mentors coach an underdog, with scripts, shot lists and a 30-day habit tracker. |
| 研究與驗證 Research | [niche-market-research](skills/niche-market-research/SKILL.md)<br>利基市場／競品研究<br>Niche Market / Competitor Research | 有來源的利基市場／競品研究，產出做或不做的簡報。<br>Sourced niche and competitor research with a go/no-go brief. |
| 研究與驗證 Research | [idea-validation](skills/idea-validation/SKILL.md)<br>點子驗證：先想清楚再動手<br>Idea Validation: Think It Through Before Building | 新點子的 go／no-go 診斷、現況健檢與 ICE 排名。<br>Go/no-go diagnosis and ICE ranking for new ideas. |
| 研究與驗證 Research | [deep-fact-research](skills/deep-fact-research/SKILL.md)<br>證據優先研究與情報整理<br>Evidence-First Research and Briefing | 附來源與日期的查證、跨平台提及摘要、X 簡報、訂閱與帳單盤點，只讀不發。<br>Sourced and dated fact-checks, cross-platform mention digests, X briefs, subscription and bill audits; read-only. |
| 研究與驗證 Research | [product-launch-critic](skills/product-launch-critic/SKILL.md)<br>數位商品企劃與銷售頁評論<br>Digital Product Planning and Sales Page Critique | 從專家流程拆 SOP、產品點子壓力測試、以首次買家角度評論銷售頁，只出草稿。<br>Extract SOPs from expert workflows, stress-test product ideas, critique sales pages as a first-time buyer; drafts only. |
| 工具 Tools | [gemini-toolkit](skills/gemini-toolkit/SKILL.md)<br>Gemini 工具組<br>Gemini Toolkit | Google／Gemini 系列工具（Vids、Flow、AI Studio、Gemini API CLI）的省錢使用方式。<br>Cost-aware use of the Google/Gemini family and the Gemini API CLI. |
| 工具 Tools | [self-verify](skills/self-verify/SKILL.md)<br>做完自己先檢查<br>Self-Verify | 回報完成前實際驗收並附證據，搭配專案原則三檔範本（templates/）與省 Token 紅線。<br>Run real checks with evidence before reporting done, with three project principle templates (templates/) and token-saving red lines. |
| 工具 Tools | [design-md](skills/design-md/SKILL.md)<br>寫出並遵守 DESIGN.md 設計規範<br>Write and Follow a DESIGN.md Design System | 依公開 DESIGN.md 規格寫、檢查並遵守設計 token，讓網站改版風格不跑掉。<br>Write, check and follow DESIGN.md design tokens so a site keeps one visual style across revisions. |
| 工具 Tools | [skill-router](skills/skill-router/SKILL.md)<br>先查技能總表，再用對的技能<br>Check the Skill Index First | 任務開始先對照技能總表，找出已安裝但不在目前清單裡的合適技能。<br>Check a skill index at the start of a task and use a matching installed skill even if it is not in the current catalog. |
| 成衣工廠 Garment factory | [garment-line-balancing](skills/garment-line-balancing/SKILL.md)<br>車縫產線平衡與小時產量效率<br>Sewing Line Balancing and Hourly Output & Efficiency | 車縫產線平衡（節拍、瓶頸、平衡率、Pitch 圖、SAM）與小時產量、效率看板（中英對照）。<br>Sewing line balancing (takt, bottleneck, balancing rate, Pitch diagram, SAM) and hourly output / efficiency (bilingual). |
| 成衣工廠 Garment factory | [garment-aql-inspection](skills/garment-aql-inspection/SKILL.md)<br>AQL 成品抽檢<br>AQL Finished-Goods Inspection | ANSI/ASQ Z1.4 正常一次抽樣 AQL 成品抽檢：樣本數、Ac/Re 與 PASS/FAIL 判定（中英對照）。<br>ANSI/ASQ Z1.4 normal single-sampling AQL inspection: sample size, Ac/Re and PASS/FAIL (bilingual). |
| 成衣工廠 Garment factory | [garment-fabric-inventory](skills/garment-fabric-inventory/SKILL.md)<br>布捲／輔料盤點與 QR 標籤<br>Fabric Roll & Trims Inventory and QR Labels | 布捲／輔料盤點、碼↔公尺換算與 QR 標籤（中英對照）。<br>Fabric-roll / trims inventory, yards ↔ meters conversion and QR labels (bilingual). |
| 助理管理 Assistants | [bot-onboarding-guardrails](skills/bot-onboarding-guardrails/SKILL.md)<br>新助理入職與省額度把關<br>Bot Onboarding & Low-Token Guardrails | 依「聘用／訓練／自動化／把關」四階段設定新助理，沒變化就安靜結束，四行回報，附第一則訊息範本。<br>Set up a new assistant in four stages (Hire / Train / Automate / Guard), stay quiet on no-change runs, report in four lines; includes a first-message template. |
| 內容創作 Content | [bilingual-1plus1-resource-card](skills/bilingual-1plus1-resource-card/SKILL.md)<br>雙語易翻譯 1+1 免費資源圖卡<br>Bilingual, Translation-Friendly 1+1 Resource Card | 把主流＋冷門寶藏免費網站做成高對比、中英雙語的 4:5 圖卡，各國讀者都能輕鬆翻譯，附純文字草稿與產生腳本。<br>Make a high-contrast bilingual 4:5 card pairing a mainstream and a hidden-gem free site, easy for readers anywhere to translate, with a plain-text draft and render script. |
| 網站 Sites | [free-resources-1plus1-site](skills/free-resources-1plus1-site/SKILL.md)<br>免費資源 1+1 靜態網站<br>Free Resources 1+1 Static Site | 用純 Python 產生 GitHub Pages 雙語免費資源庫，每天新增一組 1+1，附中英切換、搜尋與篩選。<br>Generate a bilingual GitHub Pages free-resource library with pure Python, add one 1+1 pair per day, with language toggle, search and filters. |
| 工具 Tools | [line-workers-ai-bot](skills/line-workers-ai-bot/SKILL.md)<br>LINE × Cloudflare Workers AI 機器人範本<br>LINE Bot Template on Cloudflare Workers AI | 省 token 的 LINE webhook 範本：群組被叫到才回覆、KV 短期記憶、看圖、語音轉文字、免費即時匯率／股價／新聞，附 46 項單元測試。<br>Low-token LINE webhook template: replies in groups only when addressed, KV short-term memory, vision, voice transcription, free live FX/stock/news, with 46 unit tests. |
| 影像創作 Video | [tts-audio-qc](skills/tts-audio-qc/SKILL.md)<br>TTS 與旁白音訊品管<br>TTS and Narration Audio QC | 拆開造成爆音的雙層 TTS WAV，逐段檢查音高、響度、音色與爆音，對齊字幕，核對讀音。<br>Unwrap double-wrapped TTS WAVs that cause pops, check pitch, loudness, timbre and clicks per segment, align subtitles and verify pronunciation. |
| 成衣工廠 Garment factory | [zh-id-factory-translate](skills/zh-id-factory-translate/SKILL.md)<br>中文 ↔ 印尼文 工廠訊息翻譯<br>Chinese ↔ Bahasa Indonesia Factory Message Translation | 成衣工廠現場的中文 ↔ 印尼文訊息翻譯。<br>Chinese ↔ Bahasa Indonesia translation for the factory floor. |

想直接使用現成的 Excel 抽檢報表，可用 [三語 AQL 抽檢報表 Excel（US$9）](https://debbydreams6.gumroad.com/l/ziqdhf)；免費線上計算工具見 [成衣現場工具](https://debbyyuan0715.github.io/garment-floor-tools/)。
Want a ready-to-use Excel spreadsheet? See the [trilingual AQL inspection Excel (US$9)](https://debbydreams6.gumroad.com/l/ziqdhf), or the [free online calculator](https://debbyyuan0715.github.io/garment-floor-tools/).

## 付費 Excel 版 / Paid Excel version

- 與 [garment-aql-inspection](skills/garment-aql-inspection/SKILL.md) 同一套抽樣邏輯的三語 AQL 抽檢報表 Excel（中文／English／Bahasa Indonesia）：輸入批量、檢驗水準與 AQL，自動查出樣本數 n、Ac／Re，並判定 PASS/FAIL。US$9。
  A trilingual AQL inspection report in Excel that follows the same sampling logic as `garment-aql-inspection`: enter lot size, inspection level and AQL to get sample size n and Ac/Re, with an automatic PASS/FAIL verdict. US$9.
  [Gumroad](https://debbydreams6.gumroad.com/l/ziqdhf) · 免費線上工具 / Free online tool: https://debbyyuan0715.github.io/garment-floor-tools/offline/

## 目標進度 / Progress Toward 100 Skills

**28 / 100**（2026-12-30 更新：新增 1 個自寫技能）。每三週審視一次，把新的自寫或重新組合的技能整理上架。
**28 / 100** (updated 2026-12-30: 1 new original skill). Reviewed every three weeks to package and publish new original or recomposed skills.

## 使用方式 / Usage

1. 複製需要的技能資料夾（例如 `skills/comment-mining/`）到你的工具讀取技能的目錄，例如 Claude Code 的 `~/.claude/skills/` 或專案內的 `.claude/skills/`。
   Copy the skill folder you need into your tool's skills directory, e.g. `~/.claude/skills/` for Claude Code or `.claude/skills/` inside a project.
2. 大多數技能資料夾只含 `SKILL.md`（`self-verify` 另附 `templates/` 三個原則檔範本）；`bot-onboarding-guardrails`、`bilingual-1plus1-resource-card`、`free-resources-1plus1-site`、`line-workers-ai-bot`、`tts-audio-qc` 另外附上可直接使用的範本或腳本。部分技能提到的輔助腳本或離線工具（以 `<scripts-dir>`、`<tool-dir>` 表示）**不包含在本倉庫**，請依自己的環境準備或改用等效工具。
   Most skill folders contain only `SKILL.md` (`self-verify` also includes three principle-file templates in `templates/`); `bot-onboarding-guardrails`, `bilingual-1plus1-resource-card`, `free-resources-1plus1-site`, `line-workers-ai-bot` and `tts-audio-qc` also ship ready-to-use templates or scripts. Helper scripts or offline tools referenced by some skills (shown as `<scripts-dir>` / `<tool-dir>`) are **not included**; supply your own or use an equivalent.
3. 需要 API 金鑰的技能（如 Gemini API、SocialClaw）只從環境變數讀取，請勿把金鑰寫進檔案。
   Skills that need API keys read them from environment variables only; never write keys into files.

## 授權 / License

[MIT](LICENSE)。其中 6 個技能改寫自 [affaan-m/everything-claude-code](https://github.com/affaan-m/everything-claude-code)（MIT），詳見 [NOTICE.md](NOTICE.md)。
[MIT](LICENSE). Six skills are adapted from [affaan-m/everything-claude-code](https://github.com/affaan-m/everything-claude-code) (MIT); see [NOTICE.md](NOTICE.md).
