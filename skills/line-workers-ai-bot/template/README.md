# line-ai-bot

Ultra-low-token LINE Messaging API webhook for 「Helper Bot」 (@your-bot-id), running on Cloudflare Workers with Workers AI.

- Live URL: https://line-ai-bot.<your-subdomain>.workers.dev
- Webhook: https://line-ai-bot.<your-subdomain>.workers.dev/webhook (POST / is also accepted)
- Health: GET / or GET /health -> `{"ok":true,"bot":"Helper Bot","id":"@your-bot-id","features":["chat","live-fx","live-stock","live-news","vision","voice","memory"]}`

## Bindings
- `AI`: Workers AI
- `MEMORY`: KV namespace `LINE_BOT_MEMORY` (id `YOUR_KV_NAMESPACE_ID`), short-term conversation memory
- `LINE_CHANNEL_SECRET`: encrypted Worker secret
- `LINE_CHANNEL_ACCESS_TOKEN`: encrypted Worker secret

No secrets are stored in this folder.

## Behaviour
- Verifies `x-line-signature` (HMAC-SHA256, base64) over the raw body; invalid -> 401.
- Empty `events` (LINE Verify ping) -> 200 "OK" immediately.
- Events are processed in `ctx.waitUntil`, so LINE gets 200 within milliseconds.
- Text messages, plus 1:1 images and voice messages. Redeliveries and empty text are ignored.
- Groups/rooms ignore standalone images, voice messages, and ordinary chatter with zero fetches, zero KV access, and zero AI.
- Groups/rooms: replies only when the bot is mentioned (`mention.mentionees[].isSelf`) or the text starts with `@Helper Bot`, `Helper Bot`, `@helperbot`, `helperbot`, or `/ask` (case-insensitive). Other group chatter returns immediately with zero external calls and zero AI.
- If only the mention/trigger is sent, replies 「嗨！我在喔，有什麼想問或要查的直接跟我說就好。」 without calling AI.
- 1:1 chats: replies to any text.
- AI text chat and news summaries: `PRIMARY_TEXT_MODEL` `@cf/meta/llama-3.1-8b-instruct-fast`, then `@cf/meta/llama-3.1-8b-instruct`, then `@cf/meta/llama-4-scout-17b-16e-instruct`; max_tokens 240, temperature 0.6; Taiwan Traditional Chinese system prompt.
- Vision stays on `VISION_MODEL` `@cf/meta/llama-4-scout-17b-16e-instruct`.
- Replies through the free LINE Reply API.

## Live lookups (free, no API keys)
Routing order after the question is extracted: news -> FX -> stock -> normal AI chat.

### 1. Live FX rates
- Source: `https://open.er-api.com/v6/latest/USD` (updated about daily).
- Successful responses are cached in memory for 10 minutes (`FX_CACHE_TTL_MS`). Failures are not cached. Tests can call `clearFxCache()`.
- Triggers: 匯率, or a currency (台幣、印尼盾、盧比、美金/美元、日圓/日幣、人民幣、歐元、新幣、港幣、英鎊、韓元、泰銖、越南盾、馬幣、澳幣, or codes USD/TWD/IDR/JPY/CNY/...) together with 換/換算/兌換/兌/to. Translation requests (翻譯/翻成...) are not treated as FX.
- Amounts: `100`, `1,000`, `1萬`, `兩千`, full-width digits.
- The conversion is computed in JavaScript, not by the model. Examples: `美金換台幣`, `100美金換印尼盾`, `1萬台幣換多少印尼盾`, `USD to IDR`, `匯率`.
- Reply shows the converted amount, the unit rate, and the update time in Taiwan (UTC+8) and Jakarta (UTC+7) time.

### 2. Live Taiwan & US stock quotes
- Source: Yahoo Finance chart API `https://query1.finance.yahoo.com/v8/finance/chart/<symbol>?interval=1d&range=1d` with a browser User-Agent. `range=1d` is used because its `chartPreviousClose` is the previous session close (with `range=5d` it is the close before the 5-day window, which gives a wrong daily change).
- Taiwan numeric codes are tried as `.TW`; if that fails, `.TWO` (OTC, e.g. 6488) is tried automatically.
- Triggers: a Taiwan 4-6 digit code (known codes or 00xxx ETFs; a bare code, or any code with 股價/股票/漲跌/收盤/報價/現價/多少錢...), a mapped name (台積電、鴻海、聯發科、廣達、台達電、長榮、陽明、聯電、華碩、富邦金、國泰金、中信金、玉山金、兆豐金、元大台灣50、大盤/加權指數、輝達、蘋果、特斯拉、台積電ADR、微軟、谷歌、亞馬遜、Meta、標普500、那斯達克、道瓊、費半、比特幣), or an upper-case US ticker in a stock question (`NVDA 股價`, `查 AAPL`). A bare name answers with the quote; 「台積電是做什麼的」 stays normal chat.
- Reply: name (symbol), latest price, change and % change vs previous close, currency, data time in Taiwan and Jakarta time, and 「僅供報價參考，非投資建議」.

### 3. Latest news
- Sources: Google News RSS (`https://news.google.com/rss/search?q=<topic>&hl=zh-TW&gl=TW&ceid=TW:zh-Hant`, or top headlines `https://news.google.com/rss?hl=zh-TW&gl=TW&ceid=TW:zh-Hant`). Google News sometimes answers datacenter traffic with 503, so Google and Bing News RSS (`https://www.bing.com/news/search?q=<topic>&format=rss&setlang=zh-Hant&cc=TW`, topic 「台灣」 when none is given) are fetched in parallel; Google is preferred when it returns items, otherwise Bing is used. Google and Bing are raced with `Promise.any`: whichever returns at least one headline first wins. A feed that errors or returns 0 items is ignored, so a slow Google (2.5 s timeout) does not hold back a Bing result that already arrived. Bing timeout stays 4 s.
- Triggers: 新聞、頭條、時事、最新消息, or 今天/剛剛/最近/最新 together with 發生/大事/消息/動態.
- The top 5 headlines (title, source, time) are passed to Workers AI with an instruction to summarize only from those headlines in plain Traditional Chinese. The real headline list is appended under the summary, and is sent alone if the AI fails.

All external fetches use timeouts; on failure the bot replies with a short polite message instead of crashing.

## Tests
```
node --test test/unit.test.mjs   # routing, formatting, fallbacks, group chatter = 0 calls
node test/live.mjs               # live FX / Yahoo / Google News checks + sample answers
```

## Deploy
Deploy with the Cloudflare connector (keep `secret_text` bindings, and keep `AI` plus `MEMORY`), or:
```
npx wrangler deploy
npx wrangler secret put LINE_CHANNEL_SECRET
npx wrangler secret put LINE_CHANNEL_ACCESS_TOKEN
```


## Wave 2: vision, voice, short-term memory

### Short-term memory
- KV key: `chat:<groupId|roomId|userId>`.
- Value: JSON array of up to 12 messages (the last 6 user + assistant turns). Each message is truncated to 400 characters.
- `expirationTtl`: 86400 seconds (24 hours).
- Groups/rooms read and write memory only when Helper Bot is actually triggered. Ordinary group chatter is never stored.
- Every KV call is wrapped in try/catch. If KV errors or the free daily write quota is exhausted, the bot still replies.
- Recent history is passed into the chat model. The new user + assistant turn is saved after chat, FX, stock, news, vision, and voice replies, so follow-ups such as 「再翻成英文」 have context.

### Image / screenshot vision
- Model: `@cf/meta/llama-4-scout-17b-16e-instruct` with OpenAI-compatible content parts: `{ type: "text", text }` plus `{ type: "image_url", image_url: { url: "data:image/...;base64,..." } }`. The data URI must be inline; an HTTP URL is not accepted.
- Media is downloaded from `https://api-data.line.me/v2/bot/message/<messageId>/content` with the channel access token, a 5 second timeout, and a 4 MB image limit.
- 1:1: sending an image makes the bot describe it in Traditional Chinese, and summarize text, charts, or foreign-language content when it is a screenshot or document.
- Groups/rooms: reply to the image and mention `@Helper Bot` (or use a trigger prefix) in that reply. If the quoted message is an image, the bot answers the question about that image. A quoted text message returns 404 from the content API and falls through to normal text handling.

### Voice transcription
- Model: `@cf/openai/whisper-large-v3-turbo` with `{ audio: <base64> }`. If that fails, falls back to `@cf/openai/whisper` with `{ audio: Array.from(bytes) }`.
- Audio limit: 5 MB.
- 1:1: a voice message is transcribed, then routed through the normal handler (FX, stock, news, or chat with memory). The reply starts with `（語音內容：...）`.
- Groups/rooms: standalone voice messages are ignored. Reply to the voice message and mention `@Helper Bot` to transcribe it and answer the typed question.

## Speed notes
- Text replies use the fast 8B model and cap output at 240 tokens so LINE answers stay short.
- News uses the first valid RSS result instead of waiting for Google.
- Repeat FX lookups within 10 minutes reuse the in-memory cache.
- 1:1 chats (text, image, voice) fire `POST https://api.line.me/v2/bot/chat/loading/start` with `{ chatId, loadingSeconds: 15 }` and do not wait for it. Groups and rooms do not call it. A loading failure never blocks the reply.
- On 2026-12-27 the public catalog listing and model docs no longer showed the Llama 3.1 8B models, but both still answered on the original deployment (about 0.4-0.6 s, versus about 6 s for llama-4-scout on the same short prompt). If the fast model starts failing, the fallback chain continues automatically.
