---
name: "line-workers-ai-bot"
description: "Use when building or adapting a low-token LINE Messaging API bot on Cloudflare Workers with Workers AI: signature verification, group replies only when mentioned, short-term KV memory, image understanding, voice transcription, and free live FX, stock and news lookups. / 在 Cloudflare Workers 上用 Workers AI 架設或修改省 token 的 LINE Messaging API 機器人時使用：簽章驗證、群組被叫到才回覆、KV 短期記憶、看圖、語音轉文字，以及免費的即時匯率、股價與新聞查詢。"
---
# LINE × Cloudflare Workers AI 機器人範本 / LINE Bot Template on Cloudflare Workers AI

一套可直接部署的 LINE Messaging API webhook 範本，跑在 Cloudflare Workers，使用 Workers AI 免費額度。設計重點是省 token：群組裡沒被叫到就不呼叫 AI、不讀寫 KV、不對外連線。
A deployable LINE Messaging API webhook template that runs on Cloudflare Workers and uses the Workers AI free tier. It is built to save tokens: in groups, if the bot is not addressed it makes no AI call, no KV access and no outbound request.

範本在 [template/](template/)，完整行為說明見 [template/README.md](template/README.md)。
The template is in [template/](template/); full behaviour notes are in [template/README.md](template/README.md).

## 功能 / Features

- 驗證 x-line-signature（HMAC-SHA256），簽章錯誤回 401；LINE Verify 的空事件直接回 200。
  Verifies x-line-signature (HMAC-SHA256), returns 401 on a bad signature, and answers LINE Verify's empty events with 200.
- 事件在 ctx.waitUntil 處理，LINE 很快收到 200。/ Events are handled in ctx.waitUntil, so LINE gets 200 quickly.
- 群組／聊天室只在被提及、或訊息以機器人名稱或 /ask 開頭時回覆。/ Groups and rooms get a reply only when the bot is mentioned or the message starts with the bot name or /ask.
- 一對一聊天：文字、圖片、語音都會回覆。/ 1:1 chats: replies to text, images and voice.
- 免費即時查詢（不需 API 金鑰）：匯率（open.er-api.com）、台股與美股報價（Yahoo Finance chart API）、新聞（Google News RSS，失敗時改用 Bing News RSS）。
  Free live lookups (no API keys): FX (open.er-api.com), Taiwan and US stock quotes (Yahoo Finance chart API), news (Google News RSS, falling back to Bing News RSS).
- 圖片理解、語音轉文字、KV 短期記憶（最近 6 輪，24 小時過期）。/ Image understanding, voice transcription, and short-term KV memory (last 6 turns, 24-hour expiry).
- 文字模型有備援鏈，輸出上限短，回覆保持簡短。/ The text model has a fallback chain and a short output cap so replies stay brief.

## 設定步驟 / Setup

1. 複製 template/ 到新資料夾。/ Copy template/ into a new folder.
2. 修改 template 內的機器人名稱與觸發詞：src/index.js 開頭的 BOT_NAME、BOT_ID 與 TRIGGER_PREFIXES。
   Change the bot name and trigger words in the template: BOT_NAME, BOT_ID and TRIGGER_PREFIXES near the top of src/index.js.
3. 建立 KV namespace，把 wrangler.toml 裡的 YOUR_KV_NAMESPACE_ID 換成自己的 ID，並修改 Worker 名稱。
   Create a KV namespace, replace YOUR_KV_NAMESPACE_ID in wrangler.toml with your own ID, and change the Worker name.
4. 先跑測試 / Run the tests first：

~~~bash
node --test test/unit.test.mjs
~~~

5. 部署與設定密鑰 / Deploy and set secrets（部署屬於對外變更，先取得主人同意 / deploying is an external change, so get the owner's approval first）：

~~~bash
npx wrangler deploy
npx wrangler secret put LINE_CHANNEL_SECRET
npx wrangler secret put LINE_CHANNEL_ACCESS_TOKEN
~~~

6. 在 LINE Developers 後台把 webhook 設成 https://<worker>.<subdomain>.workers.dev/webhook 並開啟 Use webhook。
   In the LINE Developers console, set the webhook to https://<worker>.<subdomain>.workers.dev/webhook and turn on Use webhook.

## 安全 / Safety

- 密鑰只放 Worker secrets，不寫進程式或設定檔。/ Secrets live only in Worker secrets, never in code or config files.
- 不要把真實的 KV ID、帳號 ID 或網址提交到公開倉庫。/ Do not commit real KV IDs, account IDs or URLs to a public repository.
- 報價與新聞只供參考，回覆中已附「非投資建議」提醒。/ Quotes and news are for reference only; replies already include a "not investment advice" note.
