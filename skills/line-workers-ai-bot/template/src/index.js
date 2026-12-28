// line-ai-bot: ultra-low-token LINE Messaging API webhook on Cloudflare Workers.
// Secrets (LINE_CHANNEL_SECRET, LINE_CHANNEL_ACCESS_TOKEN) are Worker secrets, never in source.
// Live lookups (no API keys): FX via open.er-api.com, stocks via Yahoo Finance chart API,
// news via Google News RSS (falls back to Bing News RSS, since Google sometimes blocks datacenter IPs).
// Wave 2: vision (llama-4-scout image_url data URI), voice (whisper-large-v3-turbo), short-term memory (KV binding MEMORY).
// Wave 3: broad-market overview (US/TW indices + live headlines + grounded takeaway), live clock in system prompts,
// smarter primary text model (GLM-4.7-Flash, thinking off).

const BOT_NAME = "Helper Bot";
const BOT_ID = "@your-bot-id";

// Text chain for chat, news summaries and market takeaways. Vision stays on llama-4-scout (see VISION_MODEL).
// Wave 3 benchmark on the original deployment (2026-12-28): GLM-4.7-Flash with thinking off gave natural Taiwan
// Traditional Chinese in ~0.6-1.1 s at ~1-5 Neurons; Gemma 4 26B (thinking off) ~0.7-2.3 s, ~2-6 Neurons.
// The old 8B stays as a last fast fallback.
const PRIMARY_TEXT_MODEL = "@cf/zai-org/glm-4.7-flash";
const TEXT_FALLBACK_MODELS = [
  "@cf/google/gemma-4-26b-a4b-it",
  "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
  "@cf/meta/llama-3.1-8b-instruct-fast",
  "@cf/meta/llama-4-scout-17b-16e-instruct",
];
// Reasoning models: turn thinking off so they answer directly (otherwise they burn max_tokens on reasoning and return empty content).
const NO_THINKING_MODELS = new Set(["@cf/zai-org/glm-4.7-flash", "@cf/google/gemma-4-26b-a4b-it"]);
const TEXT_MODELS = [PRIMARY_TEXT_MODEL, ...TEXT_FALLBACK_MODELS];
const VISION_MODEL = "@cf/meta/llama-4-scout-17b-16e-instruct";
const TEXT_MAX_TOKENS = 240; // snappy, concise LINE replies
const NEWS_MAX_TOKENS = 240;

const SYSTEM_PROMPT =
  "你是「Helper Bot」，你在 LINE 群組裡的 AI 助理，講話自然、聰明、有重點，像懂很多的朋友。" +
  "一律用自然口語的台灣繁體中文回答，除非對方要求詳細說明，否則控制在 2 到 4 句。" +
  "用適合 LINE 聊天的純文字，不要使用 **、### 這類 Markdown 符號。" +
  "不要捏造事實或數字；不確定就坦白說不確定。" +
  "匯率、股票／大盤報價與最新新聞，系統會在需要時另外即時查詢並直接回覆；" +
  "如果這則訊息沒有附上即時資料，而對方問的是會變動的即時資訊（例如天氣、比賽比分），就簡短說明這項即時資料目前沒抓到、請稍後再問，絕對不要自己猜一個答案或預測。" +
  "不要叫對方「請你查網路資訊」。" +
  "講話直接、持平、根據事實和數字，像股票群裡一個精明又坦白的朋友；群友都看得懂，不必迴避得像官僚。" +
  "評估別人的算法或看法時，直接說哪裡成立、哪裡不成立，支持與不利的因素都講清楚。" +
  "禁止空泛的股市幹話或說教，例如「氣氛不錯」「盤中還是會有波動」「別太貪心，有賺就跑」「我沒有這個本事」「無法預測」「投資有風險」，也不要加「僅供參考」「非投資建議」這類免責尾巴；不知道就直接說缺哪個數據。";

const NEWS_SYSTEM_PROMPT =
  "你是「Helper Bot」，LINE 裡的新聞小幫手。下面會提供剛剛即時抓到的新聞標題清單。" +
  "請只用這些標題的內容，用自然的台灣繁體中文整理重點，逐條列出（可用 1. 2. 3.），每條後面附上來源。" +
  "絕對不要加入標題以外的細節、數字或推測，也不要使用 **、### 這類 Markdown 符號。最後可以加一句簡短提醒。";

const EMPTY_CALL_REPLY = "嗨！我在喔，有什麼想問或要查的直接跟我說就好。";
const AI_FAIL_REPLY = "不好意思，我剛剛腦袋打結了一下，請稍後再問我一次喔。";
const FX_FAIL_REPLY = "不好意思，匯率資料暫時抓不到，請稍後再問我一次喔。";
const STOCK_FAIL_REPLY = "不好意思，這個股票報價暫時抓不到，請確認代號或名稱後再問我一次喔。";
const NEWS_FAIL_REPLY = "不好意思，新聞暫時抓不到，請稍後再問我一次喔。";
const IMAGE_FAIL_REPLY = "不好意思，這張圖片暫時看不清楚，請再傳一次或換一張試試喔。";
const VOICE_FAIL_REPLY = "不好意思，這段語音暫時聽不清楚，請再傳一次或改用文字問我喔。";
const IMAGE_TOO_BIG_REPLY = "這張圖片太大了，請傳小一點的圖片或截圖給我喔。";
const VOICE_TOO_BIG_REPLY = "這段語音太長了，請傳短一點的語音，或改用文字問我喔。";

const MEMORY_MAX_MESSAGES = 12; // last 6 user+assistant turns
const MEMORY_MAX_CHARS = 400;
const MEMORY_TTL_SECONDS = 86400;
const IMAGE_MAX_BYTES = 4 * 1024 * 1024;
const AUDIO_MAX_BYTES = 5 * 1024 * 1024;
const MEDIA_TIMEOUT_MS = 5000;
const WHISPER_TURBO = "@cf/openai/whisper-large-v3-turbo";
const WHISPER_FALLBACK = "@cf/openai/whisper";

const VISION_SYSTEM_PROMPT =
  "你是「Helper Bot」，你在 LINE 裡的友善 AI 助理，現在要看使用者傳來的圖片或截圖。" +
  "請用自然的台灣繁體中文清楚說明圖片內容。" +
  "如果是截圖、文件、表格或圖表，請整理其中看得到的文字與重點；如果有外文，請一併翻成繁體中文。" +
  "只根據圖片裡實際看得到的內容回答，不要捏造看不到的細節或數字。" +
  "請用適合 LINE 聊天的純文字，不要使用 **、### 這類 Markdown 符號。";

const FETCH_TIMEOUT_MS = 4000;
const BROWSER_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";

// Leading trigger prefixes for groups/rooms (checked case-insensitively, longest first).
const TRIGGER_PREFIXES = ["@helper bot", "helper bot", "@helperbot", "helperbot", "/ask"];

const enc = new TextEncoder();

function b64(buf) {
  const bytes = new Uint8Array(buf);
  let s = "";
  for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
  return btoa(s);
}

function timingSafeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function verifySignature(rawBody, signature, secret) {
  if (!signature || !secret) return false;
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = await crypto.subtle.sign("HMAC", key, enc.encode(rawBody));
  return timingSafeEqual(b64(mac), signature);
}

function json(obj, status = 200) {
  return new Response(JSON.stringify(obj), { status, headers: { "content-type": "application/json; charset=utf-8" } });
}

function isMentioned(event) {
  const list = event.message?.mention?.mentionees;
  return Array.isArray(list) && list.some((m) => m && m.isSelf === true);
}

function startsWithTrigger(text) {
  const lower = text.trim().toLowerCase();
  return TRIGGER_PREFIXES.some((p) => lower.startsWith(p));
}

// Remove self-mention spans (by LINE index/length) and leading trigger prefixes.
function stripTriggers(text, event) {
  let out = text;
  const list = event.message?.mention?.mentionees;
  if (Array.isArray(list)) {
    const spans = list
      .filter((m) => m && m.isSelf === true && Number.isInteger(m.index) && Number.isInteger(m.length))
      .sort((a, b) => b.index - a.index);
    for (const m of spans) out = out.slice(0, m.index) + out.slice(m.index + m.length);
  }
  out = out.trim();
  let changed = true;
  while (changed) {
    changed = false;
    const lower = out.toLowerCase();
    for (const p of TRIGGER_PREFIXES) {
      if (lower.startsWith(p)) {
        out = out.slice(p.length).replace(/^[\s:：,，、。!！?？~～-]+/, "").trim();
        changed = true;
        break;
      }
    }
  }
  return out;
}

function cleanReply(text) {
  return String(text || "")
    .replace(/\*\*/g, "")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/\x60{1,3}/g, "")
    .trim();
}

function extractText(result) {
  if (!result) return "";
  if (typeof result.response === "string") return result.response;
  const msg = result.choices?.[0]?.message;
  if (msg && typeof msg.content === "string") return msg.content;
  return "";
}

function historyMessages(history) {
  if (!Array.isArray(history)) return [];
  const out = [];
  for (const m of history) {
    if (!m || (m.role !== "user" && m.role !== "assistant")) continue;
    const content = String(m.content || "").slice(0, MEMORY_MAX_CHARS);
    if (!content) continue;
    out.push({ role: m.role, content });
  }
  return out.slice(-MEMORY_MAX_MESSAGES);
}

async function runModel(env, model, question, system = SYSTEM_PROMPT, maxTokens = 400, history = []) {
  // Inject the live clock on every request so the model knows today's date, weekday and time.
  const messages = [{ role: "system", content: system + "\n" + nowContext() }];
  // Short-term memory is only useful for normal chat, not grounded news summaries.
  if (system !== NEWS_SYSTEM_PROMPT) messages.push(...historyMessages(history));
  messages.push({ role: "user", content: question });
  const input = {
    messages,
    max_tokens: maxTokens,
    temperature: system === NEWS_SYSTEM_PROMPT ? 0.3 : 0.6,
  };
  if (NO_THINKING_MODELS.has(model)) input.chat_template_kwargs = { enable_thinking: false };
  const result = await env.AI.run(model, input);
  return cleanReply(stripThinking(extractText(result)));
}

function stripThinking(text) {
  return String(text || "").replace(/<think>[\s\S]*?<\/think>/gi, "").replace(/<\|[^|]*\|>/g, "");
}

async function askAI(env, question, system = SYSTEM_PROMPT, maxTokens = TEXT_MAX_TOKENS, history = []) {
  for (const model of TEXT_MODELS) {
    try {
      const t = await runModel(env, model, question, system, maxTokens, history);
      if (t) return t;
    } catch (e) {
      console.log("text model failed", model, String(e));
    }
  }
  return "";
}

// ---------- helpers ----------

// Normalize full-width ASCII and common variants.
function normalize(text) {
  return String(text || "")
    .replace(/[\uFF01-\uFF5E]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0))
    .replace(/\u3000/g, " ")
    .replace(/臺/g, "台")
    .trim();
}

function pad2(n) {
  return String(n).padStart(2, "0");
}

// Format a Date in a fixed UTC offset: "2026-12-27 08:02"
function fmtTime(date, offsetHours) {
  const d = new Date(date.getTime() + offsetHours * 3600 * 1000);
  if (isNaN(d.getTime())) return "";
  return (
    d.getUTCFullYear() + "-" + pad2(d.getUTCMonth() + 1) + "-" + pad2(d.getUTCDate()) + " " + pad2(d.getUTCHours()) + ":" + pad2(d.getUTCMinutes())
  );
}

function fmtBothZones(date) {
  return fmtTime(date, 8) + " 台灣時間（" + fmtTime(date, 7).slice(11) + " 印尼時間）";
}

const WEEKDAY_ZH = ["日", "一", "二", "三", "四", "五", "六"];

// Calendar parts of a Date in a fixed UTC offset.
function zonedParts(date, offsetHours) {
  const d = new Date(date.getTime() + offsetHours * 3600 * 1000);
  return {
    y: d.getUTCFullYear(),
    m: d.getUTCMonth() + 1,
    d: d.getUTCDate(),
    hh: d.getUTCHours(),
    mm: d.getUTCMinutes(),
    wd: d.getUTCDay(),
    dayNum: Math.floor(d.getTime() / 86400000),
  };
}

// "2026-12-24（週四）13:33"
function fmtTwStamp(date) {
  const p = zonedParts(date, 8);
  return p.y + "-" + pad2(p.m) + "-" + pad2(p.d) + "（週" + WEEKDAY_ZH[p.wd] + "）" + pad2(p.hh) + ":" + pad2(p.mm);
}

// Live clock sentence injected into system prompts (Taiwan UTC+8 and Jakarta UTC+7).
function nowContext(now = new Date()) {
  const tw = zonedParts(now, 8);
  const jk = zonedParts(now, 7);
  const mins = tw.hh * 60 + tw.mm;
  const weekday = tw.wd >= 1 && tw.wd <= 5;
  let twState;
  if (!weekday) twState = "週末休市";
  else if (mins < 9 * 60) twState = "尚未開盤（09:00 開盤）";
  else if (mins < 13 * 60 + 30) twState = "盤中";
  else twState = "已收盤";
  // US regular session in Taiwan time: about 22:30-05:00 (winter) or 21:30-04:00 (summer).
  let usState;
  if (tw.wd === 6 || (tw.wd === 0 && mins < 22 * 60) || (tw.wd === 5 && mins >= 6 * 60)) usState = "週末休市";
  else if (mins >= 21 * 60 || mins < 6 * 60) usState = "可能在盤中或盤前盤後（以報價時間為準）";
  else usState = "已收盤";
  return (
    "現在時間：台灣 " + fmtTwStamp(now) + "（UTC+8），印尼 " +
    jk.y + "-" + pad2(jk.m) + "-" + pad2(jk.d) + "（週" + WEEKDAY_ZH[jk.wd] + "）" + pad2(jk.hh) + ":" + pad2(jk.mm) + "（UTC+7）。" +
    "台股：" + twState + "；美股：" + usState + "。" +
    "回答日期相關問題時請以這個時間為準；股市週末與假日休市，「昨天」不一定是交易日，請以資料上的交易日期為準。"
  );
}

function withCommas(numStr) {
  const [i, f] = numStr.split(".");
  const sign = i.startsWith("-") ? "-" : "";
  const digits = sign ? i.slice(1) : i;
  return sign + digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",") + (f !== undefined ? "." + f : "");
}

// Smart number format: big numbers fewer decimals, tiny numbers more.
function fmtNum(n, opts = {}) {
  if (!Number.isFinite(n)) return "-";
  const a = Math.abs(n);
  let dec;
  if (opts.decimals !== undefined) dec = opts.decimals;
  else if (a >= 1000) dec = opts.bigDecimals ?? 2;
  else if (a >= 1) dec = 2;
  else if (a >= 0.01) dec = 4;
  else if (a >= 0.0001) dec = 6;
  else dec = 8;
  let s = n.toFixed(dec);
  if (opts.trimZeros && s.includes(".")) s = s.replace(/\.?0+$/, "");
  if (/^-0(\.0+)?$/.test(s)) s = s.slice(1);
  return withCommas(s);
}

async function fetchWithTimeout(url, init = {}, ms = FETCH_TIMEOUT_MS) {
  return fetch(url, { ...init, signal: AbortSignal.timeout(ms) });
}

// ---------- FX ----------

// [code, zh label, aliases (longest aliases matched first overall)]
const CURRENCIES = [
  ["TWD", "台幣", ["新台幣", "台幣", "臺幣", "nt$", "ntd", "twd"]],
  ["IDR", "印尼盾", ["印尼盾", "印尼盧比", "印尼rupiah", "rupiah", "idr"]],
  ["USD", "美元", ["美元", "美金", "usd", "us$"]],
  ["JPY", "日圓", ["日圓", "日币", "日幣", "日元", "jpy"]],
  ["CNY", "人民幣", ["人民幣", "人民币", "cny", "rmb"]],
  ["HKD", "港幣", ["港幣", "港币", "港元", "hkd"]],
  ["SGD", "新幣", ["新加坡幣", "新加坡元", "新幣", "坡幣", "sgd"]],
  ["EUR", "歐元", ["歐元", "欧元", "eur"]],
  ["GBP", "英鎊", ["英鎊", "英镑", "gbp"]],
  ["KRW", "韓元", ["韓元", "韓圜", "韓幣", "krw"]],
  ["THB", "泰銖", ["泰銖", "泰铢", "thb"]],
  ["VND", "越南盾", ["越南盾", "vnd"]],
  ["MYR", "馬幣", ["馬來西亞令吉", "令吉", "馬幣", "myr"]],
  ["AUD", "澳幣", ["澳大利亞元", "澳幣", "澳元", "aud"]],
  ["PHP", "披索", ["菲律賓披索", "披索", "php"]],
];
const CUR_LABEL = Object.fromEntries(CURRENCIES.map(([c, l]) => [c, l]));

const ALIAS_LIST = [];
for (const [code, , aliases] of CURRENCIES) for (const a of aliases) ALIAS_LIST.push([a.toLowerCase(), code]);
ALIAS_LIST.sort((a, b) => b[0].length - a[0].length);

function isAsciiWord(s) {
  return /^[a-z$]+$/.test(s);
}

// Find currency mentions with positions.
function findCurrencies(text) {
  const lower = text.toLowerCase();
  const taken = [];
  const found = [];
  for (const [alias, code] of ALIAS_LIST) {
    let idx = lower.indexOf(alias);
    while (idx !== -1) {
      const end = idx + alias.length;
      const overlap = taken.some(([s, e]) => idx < e && end > s);
      let boundaryOk = true;
      if (isAsciiWord(alias)) {
        const before = lower[idx - 1] || "";
        const after = lower[end] || "";
        if (/[a-z]/.test(before) || /[a-z]/.test(after)) boundaryOk = false;
      }
      if (!overlap && boundaryOk) {
        taken.push([idx, end]);
        found.push({ code, alias, index: idx, end });
      }
      idx = lower.indexOf(alias, idx + 1);
    }
  }
  // bare "盧比" = Indonesian rupiah only when not already matched as 印尼盧比 and no other 盧比 country named
  if (!found.some((f) => f.code === "IDR")) {
    const i = lower.indexOf("盧比");
    if (i !== -1 && !/(印度|巴基斯坦|斯里蘭卡|尼泊爾)盧比/.test(lower)) found.push({ code: "IDR", alias: "盧比", index: i, end: i + 2 });
  }
  return found.sort((a, b) => a.index - b.index);
}

const CN_DIGITS = { 零: 0, 一: 1, 二: 2, 兩: 2, 两: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };

function parseChineseNumber(s) {
  // supports up to 九千九百九十九 plus 萬/億 handled outside
  if (!s) return null;
  let total = 0;
  let cur = 0;
  let any = false;
  for (const ch of s) {
    if (ch in CN_DIGITS) {
      cur = CN_DIGITS[ch];
      any = true;
    } else if (ch === "十") {
      total += (cur || 1) * 10;
      cur = 0;
      any = true;
    } else if (ch === "百") {
      total += (cur || 1) * 100;
      cur = 0;
      any = true;
    } else if (ch === "千") {
      total += (cur || 1) * 1000;
      cur = 0;
      any = true;
    } else return null;
  }
  return any ? total + cur : null;
}

const UNIT_MULT = { 萬: 1e4, 万: 1e4, 億: 1e8, 亿: 1e8, 千: 1e3, k: 1e3, K: 1e3, 百萬: 1e6, m: 1e6, M: 1e6 };

// Extract an amount and the position where it ends. Returns {amount, index, end} or null.
function findAmount(text) {
  const re = /(\d[\d,]*(?:\.\d+)?)\s*(百萬|万|萬|億|亿|千|[kKmM](?![a-zA-Z]))?\s*(萬|万)?/g;
  let m;
  while ((m = re.exec(text))) {
    let n = parseFloat(m[1].replace(/,/g, ""));
    if (!Number.isFinite(n)) continue;
    if (m[2]) n *= UNIT_MULT[m[2]];
    if (m[3]) n *= 1e4;
    return { amount: n, index: m.index, end: m.index + m[0].length, raw: m[0] };
  }
  const cn = /([零一二兩两三四五六七八九十百千]+)\s*(萬|万|億|亿)?/.exec(text);
  if (cn) {
    const base = parseChineseNumber(cn[1]);
    if (base !== null) {
      const n = base * (cn[2] ? UNIT_MULT[cn[2]] : 1);
      return { amount: n, index: cn.index, end: cn.index + cn[0].length, raw: cn[0] };
    }
  }
  return null;
}

const FX_WORD = /(匯率|滙率|汇价|匯價|牌告|exchange\s*rate)/i;
const FX_CONVERT = /(換算|換成|换算|兌換|兑换|換|兑|兌|\bto\b|\bin\b|→|->|等於多少|是多少|多少)/i;
const TRANSLATE_WORD = /(翻譯|翻成|译|譯|英文|印尼文|印尼語|中文|日文|韓文|怎麼說|台語|客語)/;

function detectFx(q) {
  const curs = findCurrencies(q);
  const codes = [...new Set(curs.map((c) => c.code))];
  const hasFxWord = FX_WORD.test(q);
  if (TRANSLATE_WORD.test(q) && !hasFxWord) return null;
  if (codes.length === 0) {
    if (hasFxWord) return { kind: "fx", from: "USD", to: null, amount: 1, general: true };
    return null;
  }
  const convert = FX_CONVERT.test(q);
  if (!hasFxWord && !convert) return null;
  // Stock questions like "台積電換算市值" have no currency -> already excluded.
  const amountInfo = findAmount(q.replace(/\b\d{4}\s*年/g, ""));
  let amount = amountInfo ? amountInfo.amount : 1;
  if (!(amount > 0)) amount = 1;

  // Determine direction: currency attached to the amount (or first mentioned) is the source.
  let from = curs[0].code;
  if (amountInfo) {
    const after = curs.find((c) => c.index >= amountInfo.index && c.index <= amountInfo.end + 3);
    const before = [...curs].reverse().find((c) => c.end <= amountInfo.index + 1 && c.end >= amountInfo.index - 3);
    if (after) from = after.code;
    else if (before) from = before.code;
  }
  let to = codes.find((c) => c !== from) || null;
  if (to) {
    // If pattern "換成 X" / "to X", X is target.
    const tm = /(換成|换算成|換算成|兑换成|兌換成|兌|兑|\bto\b|\bin\b|→|->)\s*/i.exec(q);
    if (tm) {
      const t = curs.find((c) => c.index >= tm.index + tm[0].length - 1 && c.code !== from);
      if (t) to = t.code;
    }
  }
  return { kind: "fx", from, to, amount, general: false };
}

// 10-minute in-memory cache per isolate. open.er-api.com updates about once a day,
// so repeat FX questions skip the network entirely.
const FX_CACHE_TTL_MS = 10 * 60 * 1000;
const fxCache = new Map(); // base -> { at, data }

function clearFxCache() {
  fxCache.clear();
}

async function fetchFxRates(base = "USD") {
  const hit = fxCache.get(base);
  if (hit && Date.now() - hit.at < FX_CACHE_TTL_MS) return hit.data;
  const res = await fetchWithTimeout("https://open.er-api.com/v6/latest/" + encodeURIComponent(base), {
    headers: { accept: "application/json" },
  });
  if (!res.ok) throw new Error("fx http " + res.status);
  const data = await res.json();
  if (data.result !== "success" || !data.rates) throw new Error("fx bad payload");
  fxCache.set(base, { at: Date.now(), data });
  return data;
}

function formatFx(data, intent) {
  const rates = data.rates;
  const updated = data.time_last_update_unix ? new Date(data.time_last_update_unix * 1000) : new Date(data.time_last_update_utc);
  const stamp = "更新時間：" + fmtBothZones(updated) + "\n（參考匯率，實際以銀行牌告為準）";
  const label = (c) => c + "（" + (CUR_LABEL[c] || c) + "）";

  if (intent.general) {
    const lines = ["即時參考匯率："];
    if (rates.TWD) lines.push("1 USD ≈ " + fmtNum(rates.TWD) + " TWD");
    if (rates.IDR) lines.push("1 USD ≈ " + fmtNum(rates.IDR, { bigDecimals: 0 }) + " IDR");
    if (rates.TWD && rates.IDR) lines.push("1 TWD ≈ " + fmtNum(rates.IDR / rates.TWD) + " IDR");
    if (rates.JPY) lines.push("1 USD ≈ " + fmtNum(rates.JPY) + " JPY");
    if (rates.CNY) lines.push("1 USD ≈ " + fmtNum(rates.CNY) + " CNY");
    lines.push(stamp);
    return lines.join("\n");
  }

  const from = intent.from;
  if (!rates[from]) throw new Error("fx missing " + from);
  const targets = intent.to ? [intent.to] : ["TWD", "IDR", "USD"].filter((c) => c !== from).slice(0, 2);
  const amt = intent.amount;
  const lines = [];
  for (const to of targets) {
    if (!rates[to]) throw new Error("fx missing " + to);
    const rate = rates[to] / rates[from];
    const value = amt * rate;
    const big = to === "IDR" || to === "VND" || to === "KRW";
    if (amt === 1) {
      lines.push("1 " + label(from) + " ≈ " + fmtNum(rate, big && rate >= 1000 ? { bigDecimals: 2 } : {}) + " " + to);
    } else {
      lines.push(fmtNum(amt, { trimZeros: true }) + " " + label(from) + " ≈ " + fmtNum(value, big ? { bigDecimals: 0 } : {}) + " " + to);
      lines.push("（1 " + from + " ≈ " + fmtNum(rate) + " " + to + "）");
    }
    if (!intent.to) {
      // second target handled by loop
    }
  }
  return "即時參考匯率：\n" + lines.join("\n") + "\n" + stamp;
}

async function answerFx(intent) {
  try {
    const data = await fetchFxRates("USD");
    return formatFx(data, intent);
  } catch (e) {
    console.log("fx failed", String(e));
    return FX_FAIL_REPLY;
  }
}

// ---------- Stocks ----------

// alias -> [yahoo symbol, zh display name]
const STOCK_ALIASES = [
  ["台積電adr", "TSM", "台積電 ADR"],
  ["台積電 adr", "TSM", "台積電 ADR"],
  ["tsmc adr", "TSM", "台積電 ADR"],
  ["元大台灣50", "0050.TW", "元大台灣50"],
  ["台灣50", "0050.TW", "元大台灣50"],
  ["加權指數", "^TWII", "台股加權指數"],
  ["那斯達克", "^IXIC", "那斯達克指數"],
  ["納斯達克", "^IXIC", "那斯達克指數"],
  ["nasdaq", "^IXIC", "那斯達克指數"],
  ["標普500", "^GSPC", "S&P 500"],
  ["s&p500", "^GSPC", "S&P 500"],
  ["s&p 500", "^GSPC", "S&P 500"],
  ["道瓊指數", "^DJI", "道瓊指數"],
  ["費城半導體", "^SOX", "費城半導體指數"],
  ["台積電", "2330.TW", "台積電"],
  ["tsmc", "2330.TW", "台積電"],
  ["聯發科", "2454.TW", "聯發科"],
  ["台達電", "2308.TW", "台達電"],
  ["富邦金", "2881.TW", "富邦金"],
  ["國泰金", "2882.TW", "國泰金"],
  ["中信金", "2891.TW", "中信金"],
  ["玉山金", "2884.TW", "玉山金"],
  ["兆豐金", "2886.TW", "兆豐金"],
  ["比特幣", "BTC-USD", "比特幣"],
  ["以太幣", "ETH-USD", "以太幣"],
  ["以太坊", "ETH-USD", "以太幣"],
  ["黃金", "GC=F", "黃金期貨"],
  ["金價", "GC=F", "黃金期貨"],
  ["原油", "CL=F", "西德州原油期貨"],
  ["油價", "CL=F", "西德州原油期貨"],
  ["美股", "^GSPC", "S&P 500"],
  ["bitcoin", "BTC-USD", "比特幣"],
  ["鴻海", "2317.TW", "鴻海"],
  ["廣達", "2382.TW", "廣達"],
  ["長榮", "2603.TW", "長榮"],
  ["陽明", "2609.TW", "陽明"],
  ["聯電", "2303.TW", "聯電"],
  ["華碩", "2357.TW", "華碩"],
  ["大盤", "^TWII", "台股加權指數"],
  ["台股", "^TWII", "台股加權指數"],
  ["輝達", "NVDA", "輝達"],
  ["蘋果", "AAPL", "蘋果"],
  ["特斯拉", "TSLA", "特斯拉"],
  ["微軟", "MSFT", "微軟"],
  ["谷歌", "GOOG", "谷歌"],
  ["google", "GOOG", "谷歌"],
  ["亞馬遜", "AMZN", "亞馬遜"],
  ["道瓊", "^DJI", "道瓊指數"],
  ["費半", "^SOX", "費城半導體指數"],
  ["meta", "META", "Meta"],
];
const TICKER_ALIASES = {
  TSM: ["TSM", "台積電 ADR"],
  NVDA: ["NVDA", "輝達"],
  AAPL: ["AAPL", "蘋果"],
  TSLA: ["TSLA", "特斯拉"],
  MSFT: ["MSFT", "微軟"],
  GOOG: ["GOOG", "谷歌"],
  GOOGL: ["GOOGL", "谷歌"],
  AMZN: ["AMZN", "亞馬遜"],
  META: ["META", "Meta"],
  BTC: ["BTC-USD", "比特幣"],
};
const CODE_NAMES = {
  "2330": "台積電", "2317": "鴻海", "2454": "聯發科", "2382": "廣達", "2308": "台達電", "2603": "長榮", "2609": "陽明",
  "2303": "聯電", "2357": "華碩", "2881": "富邦金", "2882": "國泰金", "2891": "中信金", "2884": "玉山金", "2886": "兆豐金",
  "0050": "元大台灣50", "0056": "元大高股息", "00878": "國泰永續高股息", "00919": "群益台灣精選高息", "00929": "復華台灣科技優息",
};

const STOCK_WORD = /(股價|股票|漲跌|收盤|開盤|報價|現價|股價多少|多少錢|多少|價格|幾點|漲|跌|盤中|市值|quote|price|stock|查|看一下)/i;
const STOCK_STRONG = /(股價|股票|漲跌|收盤|開盤|報價|現價|盤中|quote|stock)/i;

function findStock(q) {
  const lower = q.toLowerCase();
  // explicit Yahoo-style symbols: 2330.TW, 6488.TWO, ^TWII, BTC-USD
  const ex = /(?<![a-z0-9])(\^?[a-z]{1,6}-usd|\d{4,6}\.two?)(?![a-z])/i.exec(q);
  if (ex) return { symbol: ex[1].toUpperCase(), name: CODE_NAMES[ex[1].split(".")[0]] || null, explicit: true };
  // Chinese / named aliases, longest first
  const sorted = [...STOCK_ALIASES].sort((a, b) => b[0].length - a[0].length);
  for (const [alias, symbol, name] of sorted) {
    if (lower.includes(alias)) return { symbol, name, alias: true };
  }
  // Taiwan numeric codes (4-6 digits), excluding years like 2026 followed by 年
  const num = /(?<![0-9a-z.])(\d{4,6}[a-z]?)(?![0-9a-z.%])/i.exec(q);
  if (num) {
    const code = num[1].toUpperCase();
    const after = q.slice(num.index + num[0].length, num.index + num[0].length + 2);
    const isYear = /^(19|20)\d{2}$/.test(code) && /^\s*(年|年度)/.test(after);
    const known = code in CODE_NAMES || /^00\d{2,4}[A-Z]?$/.test(code);
    if (!isYear && (known || STOCK_WORD.test(q))) {
      return { symbol: code + ".TW", name: CODE_NAMES[code] || null, numeric: true };
    }
  }
  // US tickers (upper-case in original text)
  const tick = /(?<![A-Za-z0-9])([A-Z]{1,5})(?![A-Za-z0-9])/.exec(q);
  if (tick) {
    const t = tick[1];
    const currencyCodes = CURRENCIES.map((c) => c[0]);
    if (!currencyCodes.includes(t) && !["AI", "OK", "LINE", "CEO", "ETF", "GDP", "CPI", "USD"].includes(t)) {
      if (TICKER_ALIASES[t]) return { symbol: TICKER_ALIASES[t][0], name: TICKER_ALIASES[t][1], ticker: true };
      if (STOCK_WORD.test(q)) return { symbol: t, name: null, ticker: true };
    }
  }
  return null;
}

function detectStock(q) {
  const s = findStock(q);
  if (!s) return null;
  if (s.explicit || s.numeric) {
    // numeric code alone, or with stock words; avoid "1000 元" style? numeric requires known/00-prefix or stock word.
    return { kind: "stock", ...s };
  }
  if (s.alias || s.ticker) {
    if (STOCK_WORD.test(q)) return { kind: "stock", ...s };
    // bare name / short question like "台積電", "台積電呢", "NVDA?"
    if (/(是什麼|是做什麼|做什麼|幹嘛|幹什麼|為什麼|介紹|歷史|創辦|老闆|執行長|公司在哪|產品)/.test(q)) return null;
    const rest = q.replace(/[\s?？!！。~～呢啊喔哦嗎吗的]/g, "");
    if (rest.length <= 8) return { kind: "stock", ...s };
  }
  return null;
}

async function fetchYahooChart(symbol) {
  const url = "https://query1.finance.yahoo.com/v8/finance/chart/" + encodeURIComponent(symbol) + "?interval=1d&range=1d";
  const res = await fetchWithTimeout(url, { headers: { "user-agent": BROWSER_UA, accept: "application/json" } });
  if (!res.ok) return null;
  const data = await res.json();
  const r = data?.chart?.result?.[0];
  if (!r || !r.meta || !Number.isFinite(r.meta.regularMarketPrice)) return null;
  return r;
}

async function getQuote(symbol) {
  let r = await fetchYahooChart(symbol);
  let used = symbol;
  if (!r && /^\d{4,6}[A-Z]?\.TW$/.test(symbol)) {
    used = symbol.replace(/\.TW$/, ".TWO");
    r = await fetchYahooChart(used);
  }
  if (!r) return null;
  const m = r.meta;
  const price = m.regularMarketPrice;
  let prev = Number.isFinite(m.previousClose) ? m.previousClose : m.chartPreviousClose;
  // Safety: if chartPreviousClose equals the last close itself, look at the daily closes.
  const closes = (r.indicators?.quote?.[0]?.close || []).filter((c) => Number.isFinite(c));
  if (!Number.isFinite(prev) && closes.length >= 2) prev = closes[closes.length - 2];
  return {
    symbol: m.symbol || used,
    name: m.longName || m.shortName || "",
    price,
    prev: Number.isFinite(prev) ? prev : null,
    currency: m.currency || "",
    time: m.regularMarketTime ? new Date(m.regularMarketTime * 1000) : null,
    type: m.instrumentType || "",
  };
}

function formatQuote(qt, hintName) {
  const title = hintName ? hintName + "（" + qt.symbol + "）" : (qt.name ? qt.name + "（" + qt.symbol + "）" : qt.symbol);
  const dec = Math.abs(qt.price) < 10 ? 2 : 2;
  const lines = [title, "最新價：" + fmtNum(qt.price, { decimals: dec }) + (qt.currency ? " " + qt.currency : "")];
  if (qt.prev !== null && qt.prev !== 0) {
    const ch = qt.price - qt.prev;
    const pct = (ch / qt.prev) * 100;
    const sign = ch > 0 ? "+" : "";
    lines.push("漲跌：" + sign + fmtNum(ch, { decimals: 2 }) + "（" + sign + pct.toFixed(2) + "%），前收 " + fmtNum(qt.prev, { decimals: 2 }));
  }
  if (qt.time) lines.push("資料時間：" + fmtBothZones(qt.time));
  return lines.join("\n");
}

async function answerStock(intent) {
  try {
    const qt = await getQuote(intent.symbol);
    if (!qt) return STOCK_FAIL_REPLY;
    return formatQuote(qt, intent.name);
  } catch (e) {
    console.log("stock failed", String(e));
    return STOCK_FAIL_REPLY;
  }
}

function commodityQuoteFallback(q) {
  const list = findCommodities(q);
  if (!list.length) return null;
  if (/(是什麼|為什麼|介紹|歷史|挖礦|怎麼買|如何買)/.test(q)) return null;
  return { kind: "stock", symbol: list[0].symbol, name: list[0].name, alias: true };
}

// ---------- News ----------

const NEWS_STRONG = /(新聞|頭條|時事|即時消息|最新消息)/;
const NEWS_TIME = /(今天|今日|剛剛|刚才|剛才|最近|最新|現在)/;

const NEWS_BREAKING = /(快訊|財經消息|發生什麼事|發生了什麼|發生何事|川普|特朗普|關稅|关税)/;

function detectNews(q) {
  if (NEWS_STRONG.test(q)) return { kind: "news", topic: extractNewsTopic(q) };
  if (NEWS_BREAKING.test(q) && !/(翻譯|翻成|英文怎麼|怎麼說)/.test(q)) return { kind: "news", topic: extractNewsTopic(q) };
  if (NEWS_TIME.test(q) && /(發生|大事|消息|動態|狀況怎麼樣|怎麼了)/.test(q)) return { kind: "news", topic: extractNewsTopic(q) };
  return null;
}

function extractNewsTopic(q) {
  let t = q.replace(/發生了?(什麼事|何事)?|怎麼了|怎麽了/g, " ");
  const remove = [
    /helper bot/gi, /請問|請|幫我|幫忙|麻煩|告訴我|跟我說|說一下|整理|列出|給我|我想知道|想知道|查一下|查詢|搜尋|搜索|查|搜/g,
    /有什麼|有哪些|有啥|什麼|哪些|怎樣|怎麼樣|如何/g,
    /最新|新聞|頭條|時事|消息|動態|快訊/g,
    /東森|說/g,
    /今天|今日|剛剛|剛才|最近|現在|目前/g,
    /發生了?(什麼事|何事)?|大事|怎麼了|怎麽了/g,
    /一下|的|嗎|呢|啊|呀|喔|哦|吧/g,
  ];
  for (const re of remove) t = t.replace(re, " ");
  t = t.replace(/[\s?？!！。,，、:：~～]+/g, " ").trim();
  return t;
}

function decodeEntities(s) {
  return String(s || "")
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(parseInt(d, 10)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .trim();
}

function tagText(block, tag) {
  const re = new RegExp("<" + tag + "(?:\\s[^>]*)?>([\\s\\S]*?)<\\/" + tag + ">", "i");
  const m = re.exec(block);
  return m ? decodeEntities(m[1]) : "";
}

function parseRssItems(xml, limit = 5) {
  const items = [];
  const re = /<item(?:\s[^>]*)?>([\s\S]*?)<\/item>/gi;
  let m;
  while ((m = re.exec(xml)) && items.length < limit) {
    const block = m[1];
    let title = tagText(block, "title");
    const source = tagText(block, "source") || tagText(block, "News:Source");
    const pubDate = tagText(block, "pubDate");
    const link = tagText(block, "link");
    // Google News titles end with " - Source"
    if (source && title.endsWith(" - " + source)) title = title.slice(0, -(source.length + 3)).trim();
    if (title) items.push({ title, source, pubDate, link });
  }
  return items;
}

async function fetchRss(url, ms = FETCH_TIMEOUT_MS) {
  const res = await fetchWithTimeout(url, {
    headers: { "user-agent": BROWSER_UA, accept: "application/rss+xml, application/xml, text/xml, */*" },
  }, ms);
  if (!res.ok) throw new Error("rss http " + res.status);
  const xml = await res.text();
  return parseRssItems(xml, 5);
}

async function fetchNews(topic) {
  const q = topic || "";
  const g = q
    ? "https://news.google.com/rss/search?q=" + encodeURIComponent(q) + "&hl=zh-TW&gl=TW&ceid=TW:zh-Hant"
    : "https://news.google.com/rss?hl=zh-TW&gl=TW&ceid=TW:zh-Hant";
  const b = "https://www.bing.com/news/search?q=" + encodeURIComponent(q || "台灣") + "&format=rss&setlang=zh-Hant&cc=TW";
  // Race both feeds: whichever returns valid headlines FIRST wins. A feed that errors or
  // returns 0 items rejects, so an empty/blocked Google cannot win, and a slow Google
  // (up to its 2.5 s timeout) never delays a Bing result that already arrived.
  const attempt = async (url, provider, ms) => {
    const items = await fetchRss(url, ms);
    if (!items.length) throw new Error(provider + " returned 0 items");
    return { items, provider };
  };
  try {
    return await Promise.any([attempt(g, "Google 新聞", 2500), attempt(b, "Bing 新聞", FETCH_TIMEOUT_MS)]);
  } catch (e) {
    const reasons = e && Array.isArray(e.errors) ? e.errors.map(String).join("; ") : String(e);
    throw new Error("no news items: " + reasons);
  }
}

function fmtNewsDate(pubDate) {
  const d = new Date(pubDate);
  if (isNaN(d.getTime())) return "";
  return fmtTime(d, 8).slice(5) + " 台灣";
}

function formatNewsList(items, topic, provider) {
  const head = (topic ? "「" + topic + "」" : "") + "最新新聞（" + provider + "）：";
  const lines = items.map((it, i) => {
    const meta = [it.source, fmtNewsDate(it.pubDate)].filter(Boolean).join("，");
    return i + 1 + ". " + it.title + (meta ? "（" + meta + "）" : "");
  });
  return head + "\n" + lines.join("\n");
}

async function answerNews(env, intent, question) {
  let news;
  try {
    news = await fetchNews(intent.topic);
  } catch (e) {
    console.log("news failed", String(e));
    return NEWS_FAIL_REPLY;
  }
  const list = formatNewsList(news.items, intent.topic, news.provider);
  const grounded =
    "使用者問題：" + question + "\n\n即時抓到的新聞標題（來源：" + news.provider + "）：\n" +
    news.items
      .map((it, i) => i + 1 + ". " + it.title + (it.source ? "（來源：" + it.source : "（") + (it.pubDate ? (it.source ? "，" : "") + fmtNewsDate(it.pubDate) : "") + "）")
      .join("\n") +
    "\n\n請只根據上面的標題，用繁體中文純文字簡短整理。";
  const summary = await askAI(env, grounded, NEWS_SYSTEM_PROMPT, NEWS_MAX_TOKENS);
  if (!summary) return list;
  return summary + "\n\n" + list;
}


// ---------- Wave 3: broad-market overview (no ticker needed) ----------

const MARKET_US_BROAD = /(美股|美國股市|美國股票|華爾街)/;
const MARKET_US_INDEX = /(道瓊|道琼斯|那斯達克|納斯達克|纳斯达克|納指|纳指|標普|标普|s\s*&\s*p|費半|费城半导体|費城半導體)/i;
const MARKET_TW = /(台股|台灣股市|大盤|加權|櫃買|台指|盤勢)/;
const MARKET_OUTLOOK = /(如何|好嗎|好不好|怎麼樣|怎麽樣|怎樣|怎麼走|走勢|盤勢|會漲|會跌|漲嗎|跌嗎|行情|表現|展望|後市|看法|如何看|怎麼看)/;
const MARKET_DAY = /(今天|今日|昨天|昨日|昨晚|昨夜|明天|上週|上周|本週|這週|週末|剛剛|現在|目前)/;
const MARKET_QUOTE_WORD = /(漲跌|股價|報價|現價|多少|幾點)/;
const MARKET_INDEX_SYMBOLS = new Set(["^TWII", "^DJI", "^GSPC", "^IXIC", "^SOX", "TSM", "BTC-USD", "ETH-USD", "GC=F", "CL=F"]);

// [regex, yahoo symbol, zh name, unit]
const COMMODITY_PATTERNS = [
  [/(比特幣|比特币|bitcoin|\bbtc\b)/i, "BTC-USD", "比特幣", "USD"],
  [/(以太幣|以太坊|乙太幣|ethereum|\beth\b)/i, "ETH-USD", "以太幣", "USD"],
  [/(黃金|黄金|金價|金价)/, "GC=F", "黃金期貨", "USD/盎司"],
  [/(原油|油價|油价|西德州)/, "CL=F", "西德州原油期貨", "USD/桶"],
];

function findCommodities(q) {
  const out = [];
  for (const [re, symbol, name, unit] of COMMODITY_PATTERNS) if (re.test(q)) out.push({ symbol, name, unit });
  return out;
}

function detectMarket(q) {
  if (NEWS_STRONG.test(q)) return null;
  const commodities = findCommodities(q);
  const usBroad = MARKET_US_BROAD.test(q);
  const usIndex = MARKET_US_INDEX.test(q);
  const tw = MARKET_TW.test(q);
  const outlook = MARKET_OUTLOOK.test(q);
  const day = MARKET_DAY.test(q);

  // A named company / numeric code / US ticker keeps the single-stock quote path.
  const s = findStock(q);
  if (s && !MARKET_INDEX_SYMBOLS.has(s.symbol) && !usBroad && !tw) return null;

  if (!usBroad && !usIndex && !tw && commodities.length) {
    // Commodity/crypto: outlook questions get quote + headlines; plain price questions keep the single quote.
    if ((outlook || day) && !MARKET_QUOTE_WORD.test(q)) {
      return { kind: "market", us: false, tw: false, commodities, news: true };
    }
    return null;
  }
  if (!usBroad && !usIndex && !tw) return null;

  const both = (usBroad || usIndex) && tw;
  let overview = false;
  if (usBroad) overview = true; // "美股" has no single ticker
  else if (both) overview = true;
  else if (outlook) overview = true;
  else if (day && !MARKET_QUOTE_WORD.test(q) && /(台股|台灣股市|大盤|盤勢|美股)/.test(q)) overview = true;
  if (!overview) return null;

  let us = usBroad || usIndex || both;
  let twWanted = tw;
  // "盤勢" alone without a market name: show both markets.
  if (!us && !twWanted) twWanted = true;
  if (/盤勢/.test(q) && !usBroad && !usIndex && !/(台股|台灣股市|加權|櫃買|台指)/.test(q)) us = true;
  return { kind: "market", us, tw: twWanted, commodities, news: true };
}

// US session date: the close prints early morning Taiwan time, so the US trading date is the Taiwan date minus one.
function usSessionDate(time) {
  const p = zonedParts(time, 8);
  const d = new Date(Date.UTC(p.y, p.m - 1, p.d) - (p.hh < 12 ? 86400000 : 0));
  return { m: d.getUTCMonth() + 1, d: d.getUTCDate(), wd: d.getUTCDay(), dayNum: Math.floor(d.getTime() / 86400000) };
}

function pctChange(qt) {
  if (!qt || qt.prev === null || !qt.prev) return null;
  return ((qt.price - qt.prev) / qt.prev) * 100;
}

function fmtPct(pct) {
  if (pct === null) return "";
  return (pct > 0 ? "+" : "") + pct.toFixed(2) + "%";
}

function marketLine(label, qt) {
  if (!qt) return label + "：暫時抓不到";
  const ch = qt.prev !== null ? qt.price - qt.prev : null;
  const pct = pctChange(qt);
  let s = label + " " + fmtNum(qt.price, { decimals: 2 });
  if (ch !== null) s += "（" + (ch > 0 ? "+" : "") + fmtNum(ch, { decimals: 2 }) + "，" + fmtPct(pct) + "）";
  return s;
}

function quoteDayTw(qt) {
  return qt?.time ? zonedParts(qt.time, 8) : null;
}

function sessionLabel(qt, now, kind) {
  // kind: "us" | "tw" | "live"
  if (!qt?.time) return "";
  const today = zonedParts(now, 8);
  if (kind === "live") return "最新報價 " + fmtTwStamp(qt.time) + " 台灣時間";
  const day = kind === "us" ? usSessionDate(qt.time) : quoteDayTw(qt);
  const dateStr = pad2(day.m) + "/" + pad2(day.d) + "（週" + WEEKDAY_ZH[day.wd] + "）";
  const sameDay = kind === "us" ? false : day.dayNum === today.dayNum;
  if (kind === "tw" && sameDay) {
    const mins = today.hh * 60 + today.mm;
    const qtMins = (() => { const p = zonedParts(qt.time, 8); return p.hh * 60 + p.mm; })();
    if (mins < 13 * 60 + 35 && qtMins < 13 * 60 + 30) return "今日盤中 " + fmtTwStamp(qt.time).slice(-5) + " 台灣時間";
    return "今日收盤 " + dateStr;
  }
  const clock = fmtTwStamp(qt.time).slice(-5);
  return "最新一個交易日收盤 " + dateStr + "，報價時間 " + fmtTwStamp(qt.time).slice(0, 10) + " " + clock + " 台灣時間";
}

function sortRecentNews(items, now, maxAgeDays = 4) {
  const withDate = items.map((it) => ({ ...it, t: new Date(it.pubDate).getTime() }));
  const fresh = withDate.filter((it) => Number.isFinite(it.t) && now.getTime() - it.t <= maxAgeDays * 86400000 && it.t - now.getTime() < 86400000);
  const pool = fresh.length >= 2 ? fresh : withDate;
  return pool.sort((a, b) => (Number.isFinite(b.t) ? b.t : 0) - (Number.isFinite(a.t) ? a.t : 0));
}

const FINANCE_SOURCES = /(東森|鉅亨|經濟日報|工商時報|yahoo|奇摩|中央社|聯合|自由|中時|旺得富|非凡|三立|民視|tvbs|udn|moneydj|財訊|今周刊|天下|鏡週刊|風傳媒|ctee|cnyes)/i;

// Pick 2-3 newest headlines, preferring Taiwan finance outlets (東森、鉅亨、經濟日報、工商時報、Yahoo股市...).
function pickMarketHeadlines(items, now, n = 3) {
  const sorted = sortRecentNews(items, now).filter((it) => !/(RSI|KD值|MACD|技術面》)/i.test(it.title || ""));
  const preferred = sorted.filter((it) => FINANCE_SOURCES.test((it.source || "") + " " + (it.title || "")));
  const picked = preferred.slice(0, n);
  for (const it of sorted) {
    if (picked.length >= n) break;
    if (!picked.includes(it)) picked.push(it);
  }
  return picked.sort((a, b) => (new Date(b.pubDate).getTime() || 0) - (new Date(a.pubDate).getTime() || 0));
}

function marketNewsTopics(intent) {
  // Bing relevance for "盤勢" skews old; these queries returned the freshest market headlines (checked 2026-12-28).
  if (intent.us && intent.tw) return ["台股 盤前", "台股 美股"];
  if (intent.us) return ["美股 收盤", "美股"];
  if (intent.tw) return ["台股 盤前", "台股"];
  const c = intent.commodities?.[0];
  return c ? [c.name.replace("期貨", "") + " 價格"] : ["台股 美股"];
}

// Fetch the topic feeds in parallel and merge, newest first.
async function fetchMarketNews(intent) {
  const topics = marketNewsTopics(intent);
  const results = await Promise.allSettled(topics.map((tpc) => fetchNews(tpc)));
  const items = [];
  const seen = new Set();
  let provider = "";
  for (const r of results) {
    if (r.status !== "fulfilled") continue;
    provider = provider || r.value.provider;
    for (const it of r.value.items) {
      const key = it.title.replace(/\s+/g, "");
      if (seen.has(key)) continue;
      seen.add(key);
      items.push(it);
    }
  }
  if (!items.length) return null;
  return { items, provider };
}

const MARKET_TAKEAWAY_PROMPT =
  "你是「Helper Bot」，LINE 群組裡的 AI 助理。下面會提供剛剛即時抓到的指數收盤數據與新聞標題。" +
  "請只根據這些資料，用自然口語的台灣繁體中文寫 1 到 2 句重點解讀，直接回答使用者的問題。" +
  "規則：不要重複列出所有數字；提到的數字必須來自資料；「昨天」若不是交易日，要說清楚最新數據是哪一個交易日；" +
  "今天若尚未開盤，可以根據前一個交易日數據與盤前新聞，持平說明偏多或偏空的因素，但不要假裝知道今天一定會漲或跌；不要說「氣氛不錯」「盤中還是會有波動」「別太貪心」「有賺就跑」「投資有風險」這類空話；不要說「查不到」，不要叫對方去查網路，資料沒寫的事（例如創新高、新低）不要自己加，不要使用 **、### 這類 Markdown 符號。";

function ruleTakeaway(intent, quotes, now) {
  const parts = [];
  if (intent.us) {
    const dji = pctChange(quotes["^DJI"]);
    const ixic = pctChange(quotes["^IXIC"]);
    const sox = pctChange(quotes["^SOX"]);
    if (dji !== null && ixic !== null) {
      const up = dji >= 0 && ixic >= 0;
      const down = dji < 0 && ixic < 0;
      parts.push("美股最新一個交易日" + (up ? "道瓊與那斯達克都收紅" : down ? "道瓊與那斯達克都收黑" : "道瓊與那斯達克漲跌不一") + (sox !== null ? "，費半" + (sox >= 0 ? "上漲 " : "下跌 ") + Math.abs(sox).toFixed(2) + "%" : ""));
    }
  }
  if (intent.tw) {
    const tw = pctChange(quotes["^TWII"]);
    if (tw !== null) parts.push("台股加權最新一個交易日" + (tw >= 0 ? "上漲 " : "下跌 ") + Math.abs(tw).toFixed(2) + "%");
    const p = zonedParts(now, 8);
    if (p.wd >= 1 && p.wd <= 5 && p.hh * 60 + p.mm < 9 * 60) parts.push("今天 09:00 開盤前，實際走勢要等開盤後才知道");
  }
  if (!parts.length) return "";
  return parts.join("；") + "。";
}

function cleanTakeaway(text, facts) {
  let t = cleanReply(text).replace(/\s*\n+\s*/g, "");
  if (!t) return "";
  if (/(查不到|查詢網路|查網路|上網查|請你查)/.test(t)) return "";
  // Reject hype claims (e.g. "創新高") that the supplied data and headlines do not support.
  for (const claim of ["創新高", "新高", "歷史高", "新低", "崩盤", "熔斷"]) {
    if (t.includes(claim) && !facts.includes(claim)) return "";
  }
  if (t.length > 220) t = t.slice(0, 220);
  // Reject numbers that do not appear in the supplied facts (anti-fabrication).
  const nums = t.match(/\d[\d,]*(?:\.\d+)?/g) || [];
  const factNums = new Set((facts.match(/\d[\d,]*(?:\.\d+)?/g) || []).map((n) => n.replace(/,/g, "")));
  for (const n of nums) {
    const v = n.replace(/,/g, "");
    const rounded = [...factNums].some((f) => !v.includes(".") && Number.isFinite(Number(f)) && String(Math.round(Number(f))) === v);
    if (!factNums.has(v) && !factNums.has(v.replace(/\.0+$/, "")) && !rounded) return "";
  }
  return t;
}

async function answerMarket(env, intent, question, now = new Date()) {
  const symbols = [];
  if (intent.us) symbols.push(["^DJI", "道瓊"], ["^GSPC", "標普500"], ["^IXIC", "那斯達克"], ["^SOX", "費城半導體"], ["TSM", "台積電ADR"]);
  if (intent.tw) symbols.push(["^TWII", "加權指數"], ["2330.TW", "台積電"]);
  for (const c of intent.commodities || []) symbols.push([c.symbol, c.name]);

  const newsPromise = intent.news
    ? fetchMarketNews(intent).catch((e) => {
        console.log("market news failed", String(e));
        return null;
      })
    : Promise.resolve(null);
  const quotePromises = symbols.map(([sym]) => getQuote(sym).catch(() => null));
  const [news, ...quoteList] = await Promise.all([newsPromise, ...quotePromises]);
  const quotes = {};
  symbols.forEach(([sym], i) => (quotes[sym] = quoteList[i]));

  if (!quoteList.some(Boolean) && !news) return "不好意思，大盤資料暫時抓不到，請稍後再問我一次喔。";

  const lines = [];
  const nowTw = zonedParts(now, 8);
  lines.push("現在 " + fmtTwStamp(now) + " 台灣時間");

  if (intent.us) {
    const ref = quotes["^DJI"] || quotes["^GSPC"] || quotes["^IXIC"];
    lines.push("");
    lines.push("【美股】" + (ref ? sessionLabel(ref, now, "us") : ""));
    for (const [sym, label] of symbols.filter(([s]) => ["^DJI", "^GSPC", "^IXIC", "^SOX", "TSM"].includes(s))) lines.push(marketLine(label, quotes[sym]));
  }
  if (intent.tw) {
    const ref = quotes["^TWII"] || quotes["2330.TW"];
    lines.push("");
    let head = "【台股】" + (ref ? sessionLabel(ref, now, "tw") : "");
    if (nowTw.wd >= 1 && nowTw.wd <= 5 && nowTw.hh * 60 + nowTw.mm < 9 * 60) head += "，今天 09:00 開盤";
    else if (nowTw.wd === 0 || nowTw.wd === 6) head += "，週末休市";
    lines.push(head);
    for (const [sym, label] of symbols.filter(([s]) => ["^TWII", "2330.TW"].includes(s))) lines.push(marketLine(label, quotes[sym]));
    if (/櫃買/.test(question)) lines.push("櫃買指數：目前沒有可用的即時來源");
  }
  const comms = intent.commodities || [];
  if (comms.length) {
    lines.push("");
    for (const c of comms) {
      const qt = quotes[c.symbol];
      lines.push("【" + c.name + "】" + (qt ? sessionLabel(qt, now, "live") : ""));
      lines.push(marketLine(c.name, qt) + (qt ? " " + c.unit : ""));
    }
  }

  const heads = news?.items?.length ? pickMarketHeadlines(news.items, now, 3) : [];
  if (heads.length) {
    lines.push("");
    lines.push("最新財經新聞：");
    heads.forEach((it, i) => {
      const meta = [it.source, fmtNewsDate(it.pubDate)].filter(Boolean).join("，");
      lines.push(i + 1 + ". " + it.title + (meta ? "（" + meta + "）" : ""));
    });
  }

  const facts = lines.join("\n");
  let takeaway = "";
  if (quoteList.some(Boolean)) {
    const prompt =
      "使用者問題：" + question + "\n\n" + nowContext(now) + "\n\n即時資料：\n" + facts +
      "\n\n請寫 1 到 2 句重點解讀。";
    let ai = "";
    try {
      ai = await Promise.race([
        askAI(env, prompt, MARKET_TAKEAWAY_PROMPT, 160),
        new Promise((resolve) => setTimeout(() => resolve(""), 3500)),
      ]);
    } catch (e) {
      console.log("market takeaway failed", String(e));
    }
    takeaway = cleanTakeaway(ai, facts + "\n" + question + "\n" + nowContext(now)) || ruleTakeaway(intent, quotes, now);
  }
  const out = [facts];
  if (takeaway) out.push("", "重點：" + takeaway);
  return out.join("\n");
}


// ---------- Wave 4: quoted-message cache + fact-check ----------

const MSG_CACHE_TTL_SECONDS = 86400;
const MSG_CACHE_MAX_CHARS = 500;
const QUOTE_MISSING_REPLY = "這則被回覆的訊息比較早，我看不到原文喔；把重點貼給我或直接說要查哪個指數／股票，我馬上幫你抓即時數據！";

async function cacheTextMessage(env, messageId, text) {
  if (!env?.MEMORY || !messageId || !text) return;
  try {
    await env.MEMORY.put("msg:" + messageId, String(text).slice(0, MSG_CACHE_MAX_CHARS), { expirationTtl: MSG_CACHE_TTL_SECONDS });
  } catch (e) {
    console.log("message cache failed", String(e));
  }
}

async function loadCachedMessage(env, messageId) {
  if (!env?.MEMORY || !messageId) return null;
  try {
    const v = await env.MEMORY.get("msg:" + messageId);
    return typeof v === "string" && v.trim() ? v : null;
  } catch (e) {
    console.log("message cache read failed", String(e));
    return null;
  }
}

// Short follow-ups that only make sense together with the quoted message.
function isAmbiguousFollowup(q) {
  const s = normalize(q).replace(/[\s?？!！。,，~～]/g, "");
  if (!s) return true;
  if (s.length > 14) return false;
  return /(對嗎|對不對|對吧|是嗎|真的嗎|真的假的|怎麼看|怎樣看|如何看|你覺得|怎麼說|同意嗎|合理嗎|有道理嗎|靠譜嗎|準嗎|如何|怎樣|怎麼樣)/.test(s);
}

function historyMentionsMarket(history) {
  return (Array.isArray(history) ? history : []).some((m) => m && /(美股|台股|大盤|加權|道瓊|那斯達克|納斯達克|費半|標普)/.test(String(m.content || "")));
}

const CLAIM_MOVE = /(跌|漲|重挫|大跌|崩|飆|殺)/;

function isMarketClaim(text) {
  const s = normalize(text);
  const marketish = /(美台積|台積|台股|美股|大盤|加權|adr|tsm|2330|費半|道瓊|那斯達克|納斯達克)/i.test(s) || MARKET_TW.test(s) || MARKET_US_BROAD.test(s);
  return marketish && CLAIM_MOVE.test(s) && /\d/.test(s);
}

function mentionsTsmAdr(text) {
  return /(美台積|台積電?\s*adr|tsm\b)/i.test(normalize(text));
}

function quoteChange(qt) {
  if (!qt || qt.prev === null || !qt.prev) return null;
  return { ch: qt.price - qt.prev, pct: ((qt.price - qt.prev) / qt.prev) * 100 };
}

function quoteFactLine(label, qt, unit) {
  if (!qt) return label + "：暫時抓不到";
  const c = quoteChange(qt);
  let s = label + " " + fmtNum(qt.price, { decimals: 2 }) + (unit ? " " + unit : "");
  if (c) s += "（" + (c.ch > 0 ? "+" : "") + fmtNum(c.ch, { decimals: 2 }) + "，" + fmtPct(c.pct) + "）";
  if (qt.time) s += "，" + fmtTwStamp(qt.time) + " 台灣時間";
  return s;
}

const FACTCHECK_PROMPT =
  "你是「Helper Bot」，LINE 股票群裡講話直接、持平的朋友。下面會提供群友被回覆的原話、使用者的問題，以及剛剛即時抓到的數據。" +
  "請根據即時數據，直接判斷群友的說法或算法哪裡成立、哪裡不成立，並把支持與不利的因素都講清楚。" +
  "規則：用自然口語的台灣繁體中文，3 到 5 句；數字只能用資料裡有的或可由資料直接算出的；" +
  "1 單位台積電 ADR（TSM）等於 5 股台積電普通股（2330），所以 ADR 換算成台幣後要除以 5 才是每股價差；" +
  "台積電在加權指數的權重很高，但台股還有其他權值股與類股，不能把台積電的跌幅直接當成整個大盤的跌點；" +
  "如果群友講的是假設（例如「如果跌 2 美元」），就針對這個假設檢查換算與推論；如果是描述實際漲跌，就拿即時漲跌對照。" +
  "朋友都看得懂數字，不必迴避、不必說教，也不要加「僅供參考」「非投資建議」「投資有風險」「別太貪心」「有賺就跑」「無法預測」「我沒有這個本事」這類官僚或幹話。" +
  "不要使用 **、### 這類 Markdown 符號。";


function ruleFactCheck(quoted, d) {
  const text = normalize(quoted);
  const parts = [];
  const usdMove = /(?:美台積|台積電?\s*adr|tsm)[^\d\n]{0,8}(?:跌|漲|\+|\-)?\s*(\d+(?:\.\d+)?)\s*(?:塊|美元|美金|元)/i.exec(text);
  if (usdMove && Number.isFinite(d.usdtwd)) {
    const usd = Number(usdMove[1]);
    const perShare = (usd * d.usdtwd) / 5;
    parts.push("如果台積電 ADR 變動 " + usd + " 美元，以美元兌台幣 " + fmtNum(d.usdtwd, { decimals: 3 }) + " 換算約 " + fmtNum(usd * d.usdtwd, { decimals: 1 }) + " 台幣，除以 5 約每股 " + fmtNum(perShare, { decimals: 2 }) + " 台幣，這段換算方向是對的，差別只在用哪個匯率。");
  }
  const idx = /台股[^\d]{0,6}(?:跌|漲)\s*(\d+(?:\.\d+)?)|至少\s*(跌|漲)?\s*(\d+(?:\.\d+)?)/.exec(text);
  if (idx) {
    parts.push("但台積電一檔的價差不能直接等同整個加權指數的點數，大盤還有其他權值股和類股一起決定，所以「台股至少跌 200」這一步推論太直接。");
  }
  const c = quoteChange(d.tsm);
  if (c) parts.push("對照最新數據，台積電 ADR 最新一筆是 " + (c.ch >= 0 ? "上漲 " : "下跌 ") + fmtNum(Math.abs(c.ch), { decimals: 2 }) + " 美元（" + fmtPct(c.pct) + "）。");
  const c2 = quoteChange(d.twii);
  if (c2) parts.push("台股加權最新一筆是 " + (c2.ch >= 0 ? "上漲 " : "下跌 ") + fmtNum(Math.abs(c2.ch), { decimals: 2 }) + " 點（" + fmtPct(c2.pct) + "）。");
  return parts.join("") || "上面列的是即時數據，可以直接對照原話裡的數字。";
}

async function answerFactCheck(env, question, quoted, history = []) {
  const text = normalize(quoted);
  const wantAdr = mentionsTsmAdr(text) || /台積/.test(text);
  const jobs = {
    tsm: wantAdr ? getQuote("TSM").catch(() => null) : Promise.resolve(null),
    tw2330: getQuote("2330.TW").catch(() => null),
    twii: getQuote("^TWII").catch(() => null),
    fx: fetchFxRates("USD").catch(() => null),
    news: fetchMarketNews({ us: true, tw: true, commodities: [] }).catch(() => null),
  };
  const [tsm, tw2330, twii, fx, news] = await Promise.all([jobs.tsm, jobs.tw2330, jobs.twii, jobs.fx, jobs.news]);
  const lines = [];
  lines.push("被回覆的原話：「" + String(quoted).trim() + "」");
  lines.push("");
  lines.push("即時數據（" + fmtTwStamp(new Date()) + " 台灣時間）：");
  if (wantAdr) lines.push(quoteFactLine("台積電ADR TSM", tsm, "USD"));
  lines.push(quoteFactLine("台積電 2330", tw2330, "TWD"));
  lines.push(quoteFactLine("台股加權指數", twii, "點"));
  const usdtwd = fx?.rates?.TWD;
  if (Number.isFinite(usdtwd)) lines.push("美元兌台幣 " + fmtNum(usdtwd, { decimals: 3 }));

  // Check the ADR conversion arithmetic if the quoted claim states a USD move for 美台積/TSM.
  const usdMove = /(?:美台積|台積電?\s*adr|tsm)[^\d\n]{0,8}(跌|漲|\+|\-)?\s*(\d+(?:\.\d+)?)\s*(?:塊|美元|美金|元)/i.exec(text);
  if (usdMove && Number.isFinite(usdtwd)) {
    const usd = Number(usdMove[2]);
    const twd = usd * usdtwd;
    lines.push("");
    lines.push(
      "換算檢查：ADR " + (usdMove[1] || "變動") + " " + usd + " 美元 × " + fmtNum(usdtwd, { decimals: 3 }) + " ≈ " + fmtNum(twd, { decimals: 1 }) +
      " 台幣；1 ADR = 5 股，每股約 " + fmtNum(twd / 5, { decimals: 2 }) + " 台幣。"
    );
  }
  const heads = news?.items?.length ? pickMarketHeadlines(news.items, new Date(), 3) : [];
  if (heads.length) {
    lines.push("");
    lines.push("最新財經新聞：");
    heads.forEach((it, i) => {
      const meta = [it.source, fmtNewsDate(it.pubDate)].filter(Boolean).join("，");
      lines.push(i + 1 + ". " + it.title + (meta ? "（" + meta + "）" : ""));
    });
  }
  const facts = lines.join("\n");
  const prompt =
    "使用者的問題：" + (question || "（沒有文字）") + "\n\n" + facts + "\n\n請直接判斷被回覆的說法對不對，並說明理由。";
  let ai = "";
  try {
    ai = await Promise.race([
      askAI(env, prompt, FACTCHECK_PROMPT, 320, history),
      new Promise((resolve) => setTimeout(() => resolve(""), 4500)),
    ]);
  } catch (e) {
    console.log("fact check failed", String(e));
  }
  ai = cleanReply(ai);
  if (/(僅供參考|非投資建議|投資有風險|別太貪心|有賺就跑|我沒有這個本事)/.test(ai)) ai = "";
  // Drop judgments that invent numbers or dates not present in the live data / quoted claim.
  if (ai) {
    const allowed = new Set(((facts + "\n" + quoted + "\n" + question).match(/\d[\d,]*(?:\.\d+)?/g) || []).map((n) => n.replace(/,/g, "")));
    const used = (ai.match(/\d[\d,]*(?:\.\d+)?/g) || []).map((n) => n.replace(/,/g, ""));
    const invented = used.some((n) => !allowed.has(n) && ![...allowed].some((f) => !n.includes(".") && Number.isFinite(Number(f)) && String(Math.round(Number(f))) === n));
    if (invented || /去年|前年/.test(ai)) ai = "";
  }
  if (!ai) ai = ruleFactCheck(quoted, { tsm, tw2330, twii, usdtwd });
  return facts + "\n\n判斷：" + ai;
}

// Resolve a quote-reply to a cached text message. Returns reply text.
async function answerQuotedText(env, question, quoted, history = []) {
  const quotedClean = stripTriggers(String(quoted), {});
  const q = normalize(question || "");
  const combined = normalize(quotedClean + " " + q);

  // Claim / thesis in the quoted message + a short "對嗎 / 怎麼看" follow-up -> fact-check with live numbers.
  if (isMarketClaim(quotedClean) && (isAmbiguousFollowup(q) || /(對嗎|怎麼看|合理|算)/.test(q))) {
    return answerFactCheck(env, q, quotedClean, history);
  }

  // The user's own text is itself a live lookup: answer it directly, with quoted context only for chat.
  const own = q ? routeQuestion(q) : { kind: "chat" };
  if (own.kind !== "chat" && !isAmbiguousFollowup(q)) return answerQuestion(env, q, history);

  // Quoted message is a market question or market talk, and the follow-up asks for a view -> live overview.
  const quotedRoute = routeQuestion(quotedClean);
  const quotedMarket = /(美股|美國股市|華爾街|台股|台灣股市|大盤|加權|盤勢|道瓊|那斯達克|納斯達克|費半|標普)/.test(normalize(quotedClean));
  if ((quotedRoute.kind === "market" || quotedMarket) && (isAmbiguousFollowup(q) || !q)) {
    const nq = normalize(quotedClean);
    const us = MARKET_US_BROAD.test(nq) || MARKET_US_INDEX.test(nq);
    const tw = MARKET_TW.test(nq);
    const intent = { kind: "market", us: us || !tw, tw: tw || !us, commodities: [], news: true };
    if (us && tw) { intent.us = true; intent.tw = true; }
    return answerMarket(env, intent, quotedClean + " " + q);
  }
  if (quotedRoute.kind === "stock" && isAmbiguousFollowup(q)) return answerStock(quotedRoute);
  if (quotedRoute.kind === "fx" && isAmbiguousFollowup(q)) return answerFx(quotedRoute);
  if (quotedRoute.kind === "news" && isAmbiguousFollowup(q)) return answerNews(env, quotedRoute, quotedClean);

  // General quoted text: let the model answer with the quoted message as context.
  const ask = "群組裡被回覆的原訊息是：「" + quotedClean + "」。\n使用者回覆這則訊息並說：" + (q || "（只回覆了這則訊息）");
  return (await askAI(env, ask, SYSTEM_PROMPT, TEXT_MAX_TOKENS, history)) || AI_FAIL_REPLY;
}

// ---------- routing ----------

function routeQuestion(question) {
  const q = normalize(question);
  const news = detectNews(q);
  const fx = detectFx(q);
  const market = fx ? null : detectMarket(q);
  if (market && !(news && NEWS_STRONG.test(q))) return market;
  if (news) return news;
  if (fx) return fx;
  const stock = detectStock(q);
  if (stock) return stock;
  const commodity = commodityQuoteFallback(q);
  if (commodity) return commodity;
  return { kind: "chat" };
}

async function answerQuestion(env, question, history = []) {
  const route = routeQuestion(question);
  if (route.kind === "fx") return answerFx(route);
  if (route.kind === "market") return answerMarket(env, route, normalize(question));
  if (route.kind === "stock") return answerStock(route);
  if (route.kind === "news") return answerNews(env, route, normalize(question));
  return (await askAI(env, question, SYSTEM_PROMPT, TEXT_MAX_TOKENS, history)) || AI_FAIL_REPLY;
}

// LINE 1:1 loading animation ("typing" dots). Fire-and-forget: never awaited before the reply,
// never throws. LINE shows it only in 1:1 chats, and it disappears when the reply arrives.
function startLoadingAnimation(env, event) {
  try {
    if (event?.source?.type !== "user" || !event.source.userId || !env?.LINE_CHANNEL_ACCESS_TOKEN) return null;
    return fetch("https://api.line.me/v2/bot/chat/loading/start", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        Authorization: "Bearer " + env.LINE_CHANNEL_ACCESS_TOKEN,
      },
      body: JSON.stringify({ chatId: event.source.userId, loadingSeconds: 15 }),
    }).then(
      (res) => {
        if (!res.ok) console.log("LINE loading animation failed", res.status);
      },
      (e) => console.log("LINE loading animation error", String(e))
    );
  } catch (e) {
    console.log("LINE loading animation error", String(e));
    return null;
  }
}

async function replyLine(env, replyToken, text) {
  if (!replyToken) return;
  const res = await fetch("https://api.line.me/v2/bot/message/reply", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: "Bearer " + env.LINE_CHANNEL_ACCESS_TOKEN,
    },
    body: JSON.stringify({ replyToken, messages: [{ type: "text", text: String(text).slice(0, 4900) }] }),
  });
  if (!res.ok) {
    console.log("LINE reply failed", res.status, (await res.text()).slice(0, 300));
    return;
  }
  try {
    const data = await res.json();
    const sent = data?.sentMessages?.[0]?.id;
    if (sent) await cacheTextMessage(env, String(sent), text);
  } catch {}
}

// ---------- short-term memory (Cloudflare KV, binding MEMORY) ----------

function conversationKey(source) {
  const id = source?.groupId || source?.roomId || source?.userId;
  return id ? "chat:v2:" + id : null;
}

function clipMemoryText(text) {
  return String(text || "").slice(0, MEMORY_MAX_CHARS);
}

function trimHistory(list) {
  if (!Array.isArray(list)) return [];
  const clean = [];
  for (const m of list) {
    if (!m || (m.role !== "user" && m.role !== "assistant")) continue;
    const content = clipMemoryText(m.content);
    if (!content) continue;
    clean.push({ role: m.role, content });
  }
  return clean.slice(-MEMORY_MAX_MESSAGES);
}

async function loadMemory(env, key) {
  if (!env?.MEMORY || !key) return [];
  try {
    const raw = await env.MEMORY.get(key, "json");
    return trimHistory(raw);
  } catch (e) {
    console.log("memory load failed", String(e));
    return [];
  }
}

async function saveMemory(env, key, history, userText, assistantText) {
  if (!env?.MEMORY || !key) return;
  try {
    const next = trimHistory([
      ...(Array.isArray(history) ? history : []),
      { role: "user", content: userText },
      { role: "assistant", content: assistantText },
    ]);
    await env.MEMORY.put(key, JSON.stringify(next), { expirationTtl: MEMORY_TTL_SECONDS });
  } catch (e) {
    // KV errors or the daily free write quota must never block the reply.
    console.log("memory save failed", String(e));
  }
}

// ---------- LINE media ----------

// Download image/audio content from LINE. Returns { contentType, base64, bytes } on success,
// { tooLarge: true } when over maxBytes, or null when missing / not OK.
async function fetchLineMedia(env, messageId, maxBytes = IMAGE_MAX_BYTES) {
  if (!messageId || !env?.LINE_CHANNEL_ACCESS_TOKEN) return null;
  try {
    const res = await fetchWithTimeout(
      "https://api-data.line.me/v2/bot/message/" + encodeURIComponent(messageId) + "/content",
      { headers: { authorization: "Bearer " + env.LINE_CHANNEL_ACCESS_TOKEN } },
      MEDIA_TIMEOUT_MS
    );
    if (!res.ok) return null;
    const contentType = (res.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
    const declared = Number(res.headers.get("content-length") || 0);
    if (declared && declared > maxBytes) return { tooLarge: true, contentType };
    const buf = await res.arrayBuffer();
    if (buf.byteLength > maxBytes) return { tooLarge: true, contentType };
    if (buf.byteLength === 0) return null;
    const bytes = new Uint8Array(buf);
    return { contentType, base64: b64(bytes), bytes };
  } catch (e) {
    console.log("line media failed", String(e));
    return null;
  }
}

function isImageType(contentType) {
  return typeof contentType === "string" && contentType.startsWith("image/");
}

function sniffMediaKind(bytes) {
  if (!bytes || bytes.length < 12) return "";
  if (bytes[0] === 0xff && bytes[1] === 0xd8) return "image";
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return "image";
  if (bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46) return "image";
  if (bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 && bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50) return "image";
  // ISO BMFF (LINE voice messages are .m4a): bytes 4..8 == "ftyp"
  if (bytes[4] === 0x66 && bytes[5] === 0x74 && bytes[6] === 0x79 && bytes[7] === 0x70) return "audio";
  if (bytes[0] === 0x49 && bytes[1] === 0x44 && bytes[2] === 0x33) return "audio";
  if (bytes[0] === 0x4f && bytes[1] === 0x67 && bytes[2] === 0x67 && bytes[3] === 0x53) return "audio";
  return "";
}

function isAudioContentType(contentType) {
  return typeof contentType === "string" && contentType.startsWith("audio/");
}

function mediaKind(media) {
  const ct = media?.contentType || "";
  if (ct.startsWith("image/")) return "image";
  if (ct.startsWith("audio/")) return "audio";
  if (ct === "video/mp4" || ct === "application/octet-stream" || ct === "") return sniffMediaKind(media?.bytes);
  return "";
}

// ---------- vision ----------

async function runVision(env, question, media, history = []) {
  const mime = isImageType(media.contentType) ? media.contentType : "image/jpeg";
  const prompt =
    question && String(question).trim()
      ? String(question).trim()
      : "請看這張圖片，用繁體中文清楚說明內容。如果是截圖、文件或圖表，請整理其中的文字與重點；如果有外文，請一併翻成繁體中文。";
  const messages = [{ role: "system", content: VISION_SYSTEM_PROMPT }, ...historyMessages(history)];
  messages.push({
    role: "user",
    content: [
      { type: "text", text: prompt },
      { type: "image_url", image_url: { url: "data:" + mime + ";base64," + media.base64 } },
    ],
  });
  const result = await env.AI.run(VISION_MODEL, {
    messages,
    max_tokens: 500,
    temperature: 0.4,
  });
  return cleanReply(extractText(result));
}

async function answerVision(env, question, media, history = []) {
  if (!media || media.tooLarge) return media?.tooLarge ? IMAGE_TOO_BIG_REPLY : IMAGE_FAIL_REPLY;
  if (!isImageType(media.contentType)) return IMAGE_FAIL_REPLY;
  try {
    const text = await runVision(env, question, media, history);
    if (text) return text;
  } catch (e) {
    console.log("vision failed", String(e));
  }
  return IMAGE_FAIL_REPLY;
}

// ---------- voice ----------

function transcriptOf(result) {
  if (!result) return "";
  if (typeof result.text === "string") return result.text.trim();
  if (typeof result.transcription === "string") return result.transcription.trim();
  return "";
}

async function transcribeAudio(env, media) {
  if (!media || media.tooLarge || !media.base64) return "";
  try {
    const res = await env.AI.run(WHISPER_TURBO, { audio: media.base64, task: "transcribe" });
    const text = transcriptOf(res);
    if (text) return text;
  } catch (e) {
    console.log("whisper turbo failed", String(e));
  }
  try {
    const res = await env.AI.run(WHISPER_FALLBACK, { audio: Array.from(media.bytes || []) });
    return transcriptOf(res);
  } catch (e) {
    console.log("whisper fallback failed", String(e));
  }
  return "";
}

function voicePrefix(transcript) {
  return "（語音內容：" + transcript + "）\n\n";
}

async function answerWithMemory(env, question, history) {
  try {
    return await answerQuestion(env, question, history);
  } catch (e) {
    console.log("answer error", String(e));
    return AI_FAIL_REPLY;
  }
}

async function replyAndRemember(env, event, key, history, userText, answer) {
  await replyLine(env, event.replyToken, answer);
  await saveMemory(env, key, history, userText, answer);
}

async function handleDirectImage(event, env) {
  const key = conversationKey(event.source);
  const history = await loadMemory(env, key);
  const media = await fetchLineMedia(env, event.message?.id, IMAGE_MAX_BYTES);
  const answer = await answerVision(env, "", media, history);
  await replyAndRemember(env, event, key, history, "[圖片]", answer);
}

async function handleDirectAudio(event, env) {
  const key = conversationKey(event.source);
  const history = await loadMemory(env, key);
  const media = await fetchLineMedia(env, event.message?.id, AUDIO_MAX_BYTES);
  if (media?.tooLarge) {
    await replyLine(env, event.replyToken, VOICE_TOO_BIG_REPLY);
    return;
  }
  const transcript = await transcribeAudio(env, media);
  if (!transcript) {
    await replyLine(env, event.replyToken, VOICE_FAIL_REPLY);
    return;
  }
  const answer = voicePrefix(transcript) + (await answerWithMemory(env, transcript, history));
  await replyAndRemember(env, event, key, history, transcript, answer);
}

async function handleQuotedMedia(env, event, question, history) {
  const quotedId = event.message?.quotedMessageId;
  if (!quotedId) return null;
  const media = await fetchLineMedia(env, quotedId, AUDIO_MAX_BYTES);
  if (!media) return null; // 404 or unavailable: fall through to normal text
  if (media.tooLarge) {
    if (mediaKind(media) === "audio" || isAudioContentType(media.contentType)) return { answer: VOICE_TOO_BIG_REPLY, userText: question };
    if (mediaKind(media) === "image" || isImageType(media.contentType)) return { answer: IMAGE_TOO_BIG_REPLY, userText: question };
    return null;
  }
  if (mediaKind(media) === "image") {
    if (media.bytes && media.bytes.byteLength > IMAGE_MAX_BYTES) return { answer: IMAGE_TOO_BIG_REPLY, userText: question || "[圖片]" };
    return { answer: await answerVision(env, question, media, history), userText: question || "[圖片]" };
  }
  if (mediaKind(media) === "audio") {
    const transcript = await transcribeAudio(env, media);
    if (!transcript) return { answer: VOICE_FAIL_REPLY, userText: question };
    const ask = question
      ? "使用者回覆了一則語音，語音內容是：「" + transcript + "」。使用者的問題是：" + question
      : transcript;
    const routed = question ? routeQuestion(question) : { kind: "chat" };
    let answer;
    if (question && routed.kind !== "chat") {
      // The typed question itself is a live lookup; answer that, and show what was heard.
      answer = await answerWithMemory(env, question, history);
    } else {
      answer = await answerWithMemory(env, ask, history);
    }
    return { answer: voicePrefix(transcript) + answer, userText: (question ? question + " " : "") + "（語音：" + transcript + "）" };
  }
  return null; // quoted text or other non-media
}

async function handleEvent(event, env) {
  if (!event || event.type !== "message") return;
  if (event.deliveryContext?.isRedelivery) return;

  const srcType = event.source?.type;
  const isGroup = srcType === "group" || srcType === "room";
  const isUser = srcType === "user";
  if (!isGroup && !isUser) return;

  const msgType = event.message?.type;

  // Standalone images/audio: answer only in 1:1. Groups/rooms ignore them with zero fetches, KV, and AI.
  if (msgType === "image" || msgType === "audio") {
    if (!isUser) return;
    startLoadingAnimation(env, event);
    if (msgType === "image") return handleDirectImage(event, env);
    return handleDirectAudio(event, env);
  }

  if (msgType !== "text") return;
  const text = typeof event.message.text === "string" ? event.message.text : "";
  if (!text.trim()) return;

  // Wave 4: remember every text message by id (including non-triggered group chatter) so quote-replies can read it.
  // One small KV write, no AI. Awaited so a quick quote-reply right after can find it.
  await cacheTextMessage(env, event.message?.id, text);

  let question;
  if (isGroup) {
    if (!isMentioned(event) && !startsWithTrigger(text)) return; // ordinary group chatter: do nothing
    question = stripTriggers(text, event);
  } else {
    question = text.trim();
  }

  // Only 1:1 chats that will get a reply. Group/room chatter never reaches the loading API.
  if (isUser) startLoadingAnimation(env, event);

  const quotedId = event.message?.quotedMessageId;
  if (!question && !quotedId) {
    await replyLine(env, event.replyToken, EMPTY_CALL_REPLY);
    return;
  }

  const key = conversationKey(event.source);
  const history = await loadMemory(env, key);

  if (quotedId) {
    let quoted = null;
    try {
      quoted = await handleQuotedMedia(env, event, question, history);
    } catch (e) {
      console.log("quoted media failed", String(e));
      quoted = null;
    }
    if (quoted) {
      await replyAndRemember(env, event, key, history, quoted.userText, quoted.answer);
      return;
    }
    // Quoted message is text (content API returns 404 for text). Look it up in the KV cache.
    const quotedText = await loadCachedMessage(env, quotedId);
    if (quotedText) {
      let answer;
      try {
        answer = await answerQuotedText(env, question, quotedText, history);
      } catch (e) {
        console.log("quoted text failed", String(e));
        answer = AI_FAIL_REPLY;
      }
      await replyAndRemember(env, event, key, history, (question ? question + " " : "") + "（回覆：「" + quotedText.slice(0, 200) + "」）", answer);
      return;
    }
    if (isAmbiguousFollowup(question)) {
      if (/(怎麼看|如何|怎樣)/.test(question) && historyMentionsMarket(history)) {
        const answer = await answerMarket(env, { kind: "market", us: true, tw: true, commodities: [], news: true }, question);
        await replyAndRemember(env, event, key, history, question, answer);
        return;
      }
      await replyAndRemember(env, event, key, history, question || "[回覆]", QUOTE_MISSING_REPLY);
      return;
    }
  }

  if (!question) {
    await replyLine(env, event.replyToken, EMPTY_CALL_REPLY);
    return;
  }

  const answer = await answerWithMemory(env, question, history);
  await replyAndRemember(env, event, key, history, question, answer);
}

async function handleWebhook(request, env, ctx) {
  const raw = await request.text();
  const ok = await verifySignature(raw, request.headers.get("x-line-signature"), env.LINE_CHANNEL_SECRET);
  if (!ok) return new Response("invalid signature", { status: 401 });

  let payload;
  try {
    payload = JSON.parse(raw);
  } catch {
    return new Response("OK", { status: 200 });
  }
  const events = Array.isArray(payload?.events) ? payload.events : [];
  if (events.length === 0) return new Response("OK", { status: 200 });

  ctx.waitUntil(
    Promise.allSettled(events.map((ev) => handleEvent(ev, env))).then((rs) => {
      for (const r of rs) if (r.status === "rejected") console.log("event error", String(r.reason));
    })
  );
  return new Response("OK", { status: 200 });
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, "") || "/";
    if (request.method === "GET" && (path === "/" || path === "/health")) {
      return json({ ok: true, bot: BOT_NAME, id: BOT_ID, features: ["chat", "live-fx", "live-stock", "live-news", "vision", "voice", "memory"] });
    }
    if (request.method === "POST" && (path === "/webhook" || path === "/")) {
      return handleWebhook(request, env, ctx);
    }
    return new Response("not found", { status: 404 });
  },
};

// Exported for local unit tests only.
export const _test = {
  stripTriggers,
  isMentioned,
  startsWithTrigger,
  verifySignature,
  handleEvent,
  routeQuestion,
  answerQuestion,
  findAmount,
  findCurrencies,
  parseRssItems,
  formatFx,
  formatQuote,
  formatNewsList,
  fetchNews,
  getQuote,
  detectMarket,
  answerMarket,
  nowContext,
  sortRecentNews,
  cleanTakeaway,
  fetchFxRates,
  clearFxCache,
  FX_CACHE_TTL_MS,
  startLoadingAnimation,
  PRIMARY_TEXT_MODEL,
  TEXT_MODELS,
  VISION_MODEL,
  TEXT_MAX_TOKENS,
  extractNewsTopic,
  SYSTEM_PROMPT,
  conversationKey,
  loadMemory,
  saveMemory,
  trimHistory,
  fetchLineMedia,
  transcribeAudio,
  runVision,
  cacheTextMessage,
  loadCachedMessage,
  answerQuotedText,
  isAmbiguousFollowup,
  isMarketClaim,
};
