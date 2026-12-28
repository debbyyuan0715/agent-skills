// Local unit tests: node --test test/unit.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import worker, { _test as t } from "../src/index.js";

const route = (q) => t.routeQuestion(q);

test("FX routing", () => {
  const cases = {
    "美金換台幣": ["USD", "TWD", 1],
    "100美金換印尼盾": ["USD", "IDR", 100],
    "台幣印尼盾匯率": ["TWD", "IDR", 1],
    "1萬台幣換多少印尼盾": ["TWD", "IDR", 10000],
    "USD to IDR": ["USD", "IDR", 1],
    "1,000 美元等於多少台幣": ["USD", "TWD", 1000],
    "兩千日圓換台幣": ["JPY", "TWD", 2000],
    "５０美元換台幣": ["USD", "TWD", 50],
    "印尼盾換台幣": ["IDR", "TWD", 1],
    "100 TWD to IDR": ["TWD", "IDR", 100],
  };
  for (const [q, [from, to, amount]] of Object.entries(cases)) {
    const r = route(q);
    assert.equal(r.kind, "fx", q);
    assert.equal(r.from, from, q + " from");
    assert.equal(r.to, to, q + " to");
    assert.equal(r.amount, amount, q + " amount");
  }
  assert.equal(route("匯率").kind, "fx");
  assert.equal(route("今天匯率多少").general, true);
});

test("FX does not hijack translation or chat", () => {
  assert.equal(route("幫我把這句翻成印尼文：明天開會").kind, "chat");
  assert.equal(route("你好").kind, "chat");
  assert.equal(route("今天星期幾").kind, "chat");
  assert.equal(route("2026年會怎樣").kind, "chat");
});

test("Stock routing", () => {
  const cases = {
    "2330": "2330.TW",
    "台積電股價": "2330.TW",
    "台積電": "2330.TW",
    "NVDA 股價": "NVDA",
    "查 AAPL": "AAPL",
    "Meta 股價": "META",
    "0050": "0050.TW",
    "00878": "00878.TW",
    "00919 股價": "00919.TW",
    "6488 股價": "6488.TW",
    "6488.TWO": "6488.TWO",
    "大盤": "^TWII",
    "加權指數今天漲跌": "^TWII",
    "鴻海": "2317.TW",
    "比特幣": "BTC-USD",
    "台積電ADR": "TSM",
    "那斯達克": "^IXIC",
  };
  for (const [q, sym] of Object.entries(cases)) {
    const r = route(q);
    assert.equal(r.kind, "stock", q);
    assert.equal(r.symbol, sym, q);
  }
  assert.equal(route("台積電是做什麼的").kind, "chat");
});

test("News routing and topic extraction", () => {
  assert.deepEqual(route("台積電最新新聞"), { kind: "news", topic: "台積電" });
  assert.deepEqual(route("今天台灣有什麼新聞"), { kind: "news", topic: "台灣" });
  assert.deepEqual(route("印尼最新新聞"), { kind: "news", topic: "印尼" });
  assert.equal(route("今天有什麼新聞").topic, "");
  assert.equal(route("頭條").kind, "news");
  assert.equal(route("最近發生什麼大事").kind, "news");
  // news beats stock for "台積電最新新聞"
  assert.equal(route("台積電新聞").kind, "news");
});

test("FX formatting computes in JS", () => {
  const data = { rates: { USD: 1, TWD: 33.034332, IDR: 18431.033576 }, time_last_update_unix: 1798330951 };
  const a = t.formatFx(data, { from: "USD", to: "IDR", amount: 100, general: false });
  assert.match(a, /100 USD（美元） ≈ 1,843,103 IDR/);
  assert.match(a, /1 USD ≈ 18,431\.03 IDR/);
  assert.match(a, /台灣時間/);
  const b = t.formatFx(data, { from: "TWD", to: "IDR", amount: 1, general: false });
  assert.match(b, /1 TWD（台幣） ≈ 557\.94 IDR/);
  const c = t.formatFx(data, { from: "USD", to: "TWD", amount: 1, general: false });
  assert.match(c, /1 USD（美元） ≈ 33\.03 TWD/);
});

test("Quote formatting", () => {
  const s = t.formatQuote({ symbol: "2330.TW", name: "TSMC", price: 2120, prev: 2065, currency: "TWD", time: new Date("2026-12-24T05:30:06Z") }, "台積電");
  assert.match(s, /台積電（2330\.TW）/);
  assert.match(s, /最新價：2,120\.00 TWD/);
  assert.match(s, /漲跌：\+55\.00（\+2\.66%）/);
  assert.match(s, /2026-12-24 13:30 台灣時間（12:30 印尼時間）/);
  assert.doesNotMatch(s, /僅供參考|非投資建議/);
  const d = t.formatQuote({ symbol: "NVDA", name: "NVIDIA", price: 140, prev: 141.83, currency: "USD", time: null }, null);
  assert.match(d, /漲跌：-1\.83（-1\.29%）/);
});

const GOOGLE_XML = '<?xml version="1.0"?><rss><channel><title>x</title><item><title>標題一 &amp; 測試 - 中央社</title><link>https://a</link><pubDate>Sun, 27 Dec 2026 04:04:00 GMT</pubDate><source url="https://cna.com.tw">中央社</source></item><item><title><![CDATA[標題二]]></title><pubDate>Sat, 26 Dec 2026 21:50:00 GMT</pubDate><source url="x">TVBS</source></item></channel></rss>';
const BING_XML = '<rss xmlns:News="x"><channel><item><title>Bing 標題</title><pubDate>Sun, 27 Dec 2026 04:04:00 GMT</pubDate><News:Source>三立新聞網</News:Source></item></channel></rss>';

test("RSS parsing with entities and sources", () => {
  const g = t.parseRssItems(GOOGLE_XML);
  assert.equal(g.length, 2);
  assert.equal(g[0].title, "標題一 & 測試");
  assert.equal(g[0].source, "中央社");
  assert.equal(g[1].title, "標題二");
  const b = t.parseRssItems(BING_XML);
  assert.equal(b[0].source, "三立新聞網");
  const list = t.formatNewsList(g, "台灣", "Google 新聞");
  assert.match(list, /1\. 標題一 & 測試（中央社，12-27 12:04 台灣）/);
});

function mockFetch(handler) {
  const calls = [];
  const orig = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    calls.push(String(url));
    return handler(String(url), init);
  };
  return { calls, restore: () => (globalThis.fetch = orig) };
}

test("News falls back to Bing when Google fails; AI gets grounded headlines", async () => {
  const m = mockFetch(async (url) => {
    if (url.includes("news.google.com")) return new Response("sorry", { status: 503 });
    if (url.includes("bing.com/news")) return new Response(BING_XML, { status: 200 });
    throw new Error("unexpected " + url);
  });
  let prompt = "";
  const env = { AI: { run: async (_m, o) => { prompt = o.messages[1].content; return { response: "**摘要**：Bing 標題" }; } } };
  try {
    const a = await t.answerQuestion(env, "台積電最新新聞");
    assert.match(prompt, /Bing 標題/);
    assert.match(prompt, /只根據上面的標題/);
    assert.ok(!a.includes("**"));
    assert.match(a, /「台積電」最新新聞（Bing 新聞）/);
  } finally { m.restore(); }
});

test("News failure is polite, never throws", async () => {
  const m = mockFetch(async () => new Response("x", { status: 500 }));
  try {
    assert.match(await t.answerQuestion({ AI: { run: async () => ({ response: "x" }) } }, "今天有什麼新聞"), /新聞暫時抓不到/);
  } finally { m.restore(); }
});

test("Stock OTC fallback .TW -> .TWO", async () => {
  const m = mockFetch(async (url) => {
    if (url.includes("6488.TWO")) return Response.json({ chart: { result: [{ meta: { symbol: "6488.TWO", longName: "GlobalWafers", regularMarketPrice: 524, chartPreviousClose: 516, currency: "TWD", regularMarketTime: 1798090205 } }] } });
    return new Response("{}", { status: 404 });
  });
  try {
    const a = await t.answerQuestion({}, "6488 股價");
    assert.match(a, /6488\.TWO/);
    assert.match(a, /\+8\.00（\+1\.55%）/);
    assert.equal(m.calls.length, 2);
  } finally { m.restore(); }
});

test("FX failure is polite", async () => {
  const m = mockFetch(async () => { throw new Error("timeout"); });
  try {
    assert.match(await t.answerQuestion({}, "美金換台幣"), /匯率資料暫時抓不到/);
  } finally { m.restore(); }
});

test("Ordinary group chatter: no fetch, no AI, no reply", async () => {
  const m = mockFetch(async (url) => { throw new Error("should not fetch " + url); });
  let ai = 0;
  const env = { AI: { run: async () => { ai++; return { response: "x" }; } }, LINE_CHANNEL_ACCESS_TOKEN: "x" };
  try {
    const t0 = performance.now();
    await t.handleEvent({ type: "message", replyToken: "r", source: { type: "group" }, message: { type: "text", text: "今天台積電新聞跟匯率怎樣 2330" } }, env);
    const dt = performance.now() - t0;
    assert.equal(m.calls.length, 0);
    assert.equal(ai, 0);
    assert.ok(dt < 20, "took " + dt);
  } finally { m.restore(); }
});

test("Mentioned group FX question replies with computed rate", async () => {
  const replies = [];
  const m = mockFetch(async (url) => {
    if (url.includes("open.er-api.com")) return Response.json({ result: "success", rates: { USD: 1, TWD: 33, IDR: 18000 }, time_last_update_unix: 1798330951 });
    if (url.includes("api.line.me")) return new Response("{}", { status: 200 });
    throw new Error("unexpected " + url);
  });
  const orig = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    if (String(url).includes("api.line.me")) replies.push(JSON.parse(init.body).messages[0].text);
    return orig(url, init);
  };
  try {
    await t.handleEvent({ type: "message", replyToken: "r", source: { type: "group" }, message: { type: "text", text: "@Helper Bot 100美金換印尼盾", mention: { mentionees: [{ isSelf: true, index: 0, length: 9 }] } } }, { LINE_CHANNEL_ACCESS_TOKEN: "x" });
    assert.equal(replies.length, 1);
    assert.match(replies[0], /100 USD（美元） ≈ 1,800,000 IDR/);
  } finally { m.restore(); }
});

test("Health lists live features; unsigned webhook is 401", async () => {
  const h = await worker.fetch(new Request("https://x/health"), {}, { waitUntil() {} });
  const j = await h.json();
  assert.equal(h.status, 200);
  assert.equal(j.bot, "Helper Bot");
  assert.deepEqual(j.features, ["chat", "live-fx", "live-stock", "live-news", "vision", "voice", "memory"]);
  const w = await worker.fetch(new Request("https://x/webhook", { method: "POST", body: "{}" }), { LINE_CHANNEL_SECRET: "s" }, { waitUntil() {} });
  assert.equal(w.status, 401);
});

test("System prompt no longer claims it cannot look up live data", () => {
  assert.ok(!/查不到即時資料。$/.test(t.SYSTEM_PROMPT) || t.SYSTEM_PROMPT.includes("即時查詢"));
  assert.match(t.SYSTEM_PROMPT, /即時查詢/);
});


function memoryKV(initial = {}) {
  const store = new Map(Object.entries(initial));
  const puts = [];
  const gets = [];
  return {
    store,
    puts,
    gets,
    async get(key, type) {
      gets.push(key);
      if (!store.has(key)) return null;
      const v = store.get(key);
      return type === "json" ? JSON.parse(v) : v;
    },
    async put(key, value, opts) {
      puts.push({ key, value, opts });
      store.set(key, value);
    },
  };
}

function captureReplies() {
  const replies = [];
  const orig = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    if (String(url).includes("api.line.me/v2/bot/message/reply")) {
      replies.push(JSON.parse(init.body).messages[0].text);
      return new Response("{}", { status: 200 });
    }
    return orig(url, init);
  };
  return { replies, restore: () => { globalThis.fetch = orig; } };
}

const PNG_1X1 = Uint8Array.from(atob("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=="), (c) => c.charCodeAt(0));

test("KV memory save/load/trim and 400-char clip", async () => {
  const kv = memoryKV();
  const env = { MEMORY: kv };
  const key = t.conversationKey({ type: "group", groupId: "G1" });
  assert.equal(key, "chat:v2:G1");
  assert.equal(t.conversationKey({ type: "room", roomId: "R1" }), "chat:v2:R1");
  assert.equal(t.conversationKey({ type: "user", userId: "U1" }), "chat:v2:U1");

  let history = [];
  for (let i = 0; i < 8; i++) {
    await t.saveMemory(env, key, history, "問" + i + "x".repeat(500), "答" + i);
    history = await t.loadMemory(env, key);
  }
  assert.equal(history.length, 12);
  assert.equal(history[0].content.startsWith("問2"), true);
  assert.equal(history.at(-1).content, "答7");
  assert.ok(history.every((m) => m.content.length <= 400));
  assert.equal(kv.puts.at(-1).opts.expirationTtl, 86400);
  assert.equal(kv.puts.at(-1).key, "chat:v2:G1");
});

test("KV errors fall back to empty history and do not throw", async () => {
  const env = {
    MEMORY: {
      async get() { throw new Error("kv down"); },
      async put() { throw new Error("kv write quota"); },
    },
  };
  assert.deepEqual(await t.loadMemory(env, "chat:U1"), []);
  await t.saveMemory(env, "chat:U1", [], "hi", "hello");
});

test("Chat passes recent history into the model and stores the new turn", async () => {
  const kv = memoryKV({
    "chat:v2:U9": JSON.stringify([
      { role: "user", content: "我叫小明" },
      { role: "assistant", content: "你好小明" },
    ]),
  });
  const seen = [];
  const replies = [];
  const m = mockFetch(async (url, init) => {
    if (String(url).includes("api.line.me")) {
      replies.push(JSON.parse(init.body).messages[0].text);
      return new Response("{}", { status: 200 });
    }
    throw new Error("unexpected " + url);
  });
  const env = {
    MEMORY: kv,
    LINE_CHANNEL_ACCESS_TOKEN: "x",
    AI: { run: async (_model, o) => { seen.push(o.messages); return { response: "你剛剛說你叫小明" }; } },
  };
  try {
    await t.handleEvent({ type: "message", replyToken: "r", source: { type: "user", userId: "U9" }, message: { type: "text", text: "我叫什麼" } }, env);
    assert.equal(replies[0], "你剛剛說你叫小明");
    const roles = seen[0].map((x) => x.role + ":" + x.content);
    assert.ok(roles.some((x) => x.includes("我叫小明")));
    assert.ok(roles.some((x) => x.includes("你好小明")));
    const saved = JSON.parse(kv.store.get("chat:v2:U9"));
    assert.equal(saved.at(-2).content, "我叫什麼");
    assert.equal(saved.at(-1).content, "你剛剛說你叫小明");
  } finally { m.restore(); }
});

test("FX reply is remembered so a follow-up can use context", async () => {
  const kv = memoryKV();
  const m = mockFetch(async (url) => {
    if (String(url).includes("open.er-api.com")) return Response.json({ result: "success", rates: { USD: 1, TWD: 33, IDR: 18000 }, time_last_update_unix: 1798330951 });
    if (String(url).includes("api.line.me")) return new Response("{}", { status: 200 });
    throw new Error("unexpected " + url);
  });
  try {
    await t.handleEvent({ type: "message", replyToken: "r", source: { type: "user", userId: "Ufx" }, message: { type: "text", text: "美金換台幣" } }, { MEMORY: kv, LINE_CHANNEL_ACCESS_TOKEN: "x" });
    const saved = JSON.parse(kv.store.get("chat:v2:Ufx"));
    assert.equal(saved[0].content, "美金換台幣");
    assert.match(saved[1].content, /USD/);
  } finally { m.restore(); }
});

test("1:1 DM image runs vision", async () => {
  const kv = memoryKV();
  const replies = [];
  let visionInput = null;
  const m = mockFetch(async (url) => {
    if (String(url).includes("api-data.line.me") && String(url).includes("/img1/content")) {
      return new Response(PNG_1X1, { status: 200, headers: { "content-type": "image/png" } });
    }
    if (String(url).includes("api.line.me")) return new Response("{}", { status: 200 });
    throw new Error("unexpected " + url);
  });
  const orig = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    if (String(url).includes("/message/reply")) replies.push(JSON.parse(init.body).messages[0].text);
    return orig(url, init);
  };
  const env = {
    MEMORY: kv,
    LINE_CHANNEL_ACCESS_TOKEN: "tok",
    AI: {
      run: async (model, o) => {
        visionInput = { model, o };
        return { response: "這是一張測試圖" };
      },
    },
  };
  try {
    await t.handleEvent({ type: "message", replyToken: "r", source: { type: "user", userId: "Uimg" }, message: { type: "image", id: "img1" } }, env);
    assert.equal(replies[0], "這是一張測試圖");
    assert.equal(visionInput.model, "@cf/meta/llama-4-scout-17b-16e-instruct");
    const parts = visionInput.o.messages.at(-1).content;
    assert.equal(parts[1].type, "image_url");
    assert.match(parts[1].image_url.url, /^data:image\/png;base64,/);
    const saved = JSON.parse(kv.store.get("chat:v2:Uimg"));
    assert.equal(saved.at(-1).content, "這是一張測試圖");
  } finally { m.restore(); }
});

test("Group reply-to-image with mention runs vision", async () => {
  const replies = [];
  let sawImage = false;
  const m = mockFetch(async (url) => {
    if (String(url).includes("api-data.line.me") && String(url).includes("/quoted-img/content")) {
      return new Response(PNG_1X1, { status: 200, headers: { "content-type": "image/jpeg" } });
    }
    if (String(url).includes("api.line.me")) return new Response("{}", { status: 200 });
    throw new Error("unexpected " + url);
  });
  const orig = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    if (String(url).includes("/message/reply")) replies.push(JSON.parse(init.body).messages[0].text);
    return orig(url, init);
  };
  const env = {
    LINE_CHANNEL_ACCESS_TOKEN: "tok",
    AI: {
      run: async (_model, o) => {
        const parts = o.messages.at(-1).content;
        sawImage = Array.isArray(parts) && parts.some((p) => p.type === "image_url");
        const q = Array.isArray(parts) ? parts.find((p) => p.type === "text")?.text : "";
        return { response: "圖上寫著：" + q };
      },
    },
  };
  try {
    await t.handleEvent({
      type: "message",
      replyToken: "r",
      source: { type: "group", groupId: "Gimg" },
      message: {
        type: "text",
        text: "@Helper Bot 這張圖寫什麼",
        quotedMessageId: "quoted-img",
        mention: { mentionees: [{ isSelf: true, index: 0, length: 9 }] },
      },
    }, env);
    assert.equal(sawImage, true);
    assert.match(replies[0], /這張圖寫什麼/);
  } finally { m.restore(); }
});

test("1:1 DM audio is transcribed and routed, with transcript prefix", async () => {
  const replies = [];
  const models = [];
  const audio = new Uint8Array([0, 0, 0, 24, 0x66, 0x74, 0x79, 0x70, 0x4d, 0x34, 0x41, 0x20]);
  const m = mockFetch(async (url) => {
    if (String(url).includes("api-data.line.me") && String(url).includes("/aud1/content")) {
      return new Response(audio, { status: 200, headers: { "content-type": "audio/x-m4a" } });
    }
    if (String(url).includes("api.line.me")) return new Response("{}", { status: 200 });
    throw new Error("unexpected " + url);
  });
  const orig = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    if (String(url).includes("/message/reply")) replies.push(JSON.parse(init.body).messages[0].text);
    return orig(url, init);
  };
  const env = {
    LINE_CHANNEL_ACCESS_TOKEN: "tok",
    AI: {
      run: async (model, o) => {
        models.push(model);
        if (model.includes("whisper")) {
          assert.equal(typeof o.audio, "string");
          return { text: "你好嗎" };
        }
        return { response: "我很好，謝謝" };
      },
    },
  };
  try {
    await t.handleEvent({ type: "message", replyToken: "r", source: { type: "user", userId: "Uaud" }, message: { type: "audio", id: "aud1" } }, env);
    assert.ok(models.includes("@cf/openai/whisper-large-v3-turbo"));
    assert.equal(replies[0], "（語音內容：你好嗎）\n\n我很好，謝謝");
  } finally { m.restore(); }
});

test("Group standalone image and audio are ignored with 0 calls", async () => {
  const m = mockFetch(async (url) => { throw new Error("should not fetch " + url); });
  let ai = 0;
  let kv = 0;
  const env = {
    LINE_CHANNEL_ACCESS_TOKEN: "tok",
    AI: { run: async () => { ai++; return { response: "x" }; } },
    MEMORY: {
      async get() { kv++; return null; },
      async put() { kv++; },
    },
  };
  try {
    await t.handleEvent({ type: "message", replyToken: "r", source: { type: "group", groupId: "G0" }, message: { type: "image", id: "img" } }, env);
    await t.handleEvent({ type: "message", replyToken: "r", source: { type: "room", roomId: "R0" }, message: { type: "audio", id: "aud" } }, env);
    await t.handleEvent({ type: "message", replyToken: "r", source: { type: "group", groupId: "G0" }, message: { type: "text", text: "看看這張圖", quotedMessageId: "img" } }, env);
    assert.equal(m.calls.length, 0);
    assert.equal(ai, 0);
    assert.equal(kv, 0);
  } finally { m.restore(); }
});

test("Group quoted text message falls through to normal chat", async () => {
  const replies = [];
  const m = mockFetch(async (url) => {
    if (String(url).includes("api-data.line.me")) return new Response("not found", { status: 404 });
    if (String(url).includes("api.line.me")) return new Response("{}", { status: 200 });
    throw new Error("unexpected " + url);
  });
  const orig = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    if (String(url).includes("/message/reply")) replies.push(JSON.parse(init.body).messages[0].text);
    return orig(url, init);
  };
  try {
    await t.handleEvent({
      type: "message",
      replyToken: "r",
      source: { type: "group", groupId: "Gq" },
      message: { type: "text", text: "@Helper Bot 你好", quotedMessageId: "text-msg", mention: { mentionees: [{ isSelf: true, index: 0, length: 9 }] } },
    }, { LINE_CHANNEL_ACCESS_TOKEN: "tok", AI: { run: async () => ({ response: "你好呀" }) } });
    assert.equal(replies[0], "你好呀");
  } finally { m.restore(); }
});

test("KV failure still replies", async () => {
  const replies = [];
  const m = mockFetch(async (url) => {
    if (String(url).includes("api.line.me")) return new Response("{}", { status: 200 });
    throw new Error("unexpected " + url);
  });
  const orig = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    if (String(url).includes("/message/reply")) replies.push(JSON.parse(init.body).messages[0].text);
    return orig(url, init);
  };
  try {
    await t.handleEvent(
      { type: "message", replyToken: "r", source: { type: "user", userId: "Uk" }, message: { type: "text", text: "你好" } },
      {
        LINE_CHANNEL_ACCESS_TOKEN: "tok",
        MEMORY: { async get() { throw new Error("quota"); }, async put() { throw new Error("quota"); } },
        AI: { run: async () => ({ response: "嗨" }) },
      }
    );
    assert.equal(replies[0], "嗨");
  } finally { m.restore(); }
});

// ---------- speed optimizations ----------

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

test("News race: fast Bing wins while Google is still slow", async () => {
  const m = mockFetch(async (url) => {
    if (url.includes("news.google.com")) {
      await sleep(800);
      return new Response(GOOGLE_XML, { status: 200 });
    }
    if (url.includes("bing.com/news")) return new Response(BING_XML, { status: 200 });
    throw new Error("unexpected " + url);
  });
  try {
    const t0 = performance.now();
    const news = await t.fetchNews("台積電");
    const dt = performance.now() - t0;
    assert.equal(news.provider, "Bing 新聞");
    assert.equal(news.items[0].title, "Bing 標題");
    assert.ok(dt < 400, "race waited " + dt + "ms");
    assert.equal(m.calls.length, 2);
  } finally { m.restore(); }
});

test("News race: fast Google wins; empty Google loses to Bing", async () => {
  let m = mockFetch(async (url) => {
    if (url.includes("news.google.com")) return new Response(GOOGLE_XML, { status: 200 });
    if (url.includes("bing.com/news")) {
      await sleep(300);
      return new Response(BING_XML, { status: 200 });
    }
    throw new Error("unexpected " + url);
  });
  try {
    const news = await t.fetchNews("");
    assert.equal(news.provider, "Google 新聞");
    assert.equal(news.items.length, 2);
  } finally { m.restore(); }

  m = mockFetch(async (url) => {
    if (url.includes("news.google.com")) return new Response("<rss><channel></channel></rss>", { status: 200 });
    if (url.includes("bing.com/news")) return new Response(BING_XML, { status: 200 });
    throw new Error("unexpected " + url);
  });
  try {
    const news = await t.fetchNews("台灣");
    assert.equal(news.provider, "Bing 新聞");
  } finally { m.restore(); }
});

test("FX cache hit skips the second network call within 10 minutes", async () => {
  t.clearFxCache();
  assert.equal(t.FX_CACHE_TTL_MS, 10 * 60 * 1000);
  const m = mockFetch(async (url) => {
    if (url.includes("open.er-api.com")) return Response.json({ result: "success", rates: { USD: 1, TWD: 32, IDR: 17000 }, time_last_update_unix: 1798330951 });
    throw new Error("unexpected " + url);
  });
  try {
    const a = await t.fetchFxRates("USD");
    const b = await t.fetchFxRates("USD");
    assert.equal(a, b);
    assert.equal(m.calls.filter((u) => u.includes("open.er-api.com")).length, 1);
    const answer = await t.answerQuestion({}, "美金換台幣");
    assert.match(answer, /32/);
    assert.equal(m.calls.filter((u) => u.includes("open.er-api.com")).length, 1);
  } finally {
    m.restore();
    t.clearFxCache();
  }
});

test("FX failures are not cached", async () => {
  t.clearFxCache();
  let n = 0;
  const m = mockFetch(async (url) => {
    if (!url.includes("open.er-api.com")) throw new Error("unexpected " + url);
    n++;
    if (n === 1) return new Response("no", { status: 500 });
    return Response.json({ result: "success", rates: { USD: 1, TWD: 31 }, time_last_update_unix: 1798330951 });
  });
  try {
    await assert.rejects(() => t.fetchFxRates("USD"));
    const data = await t.fetchFxRates("USD");
    assert.equal(data.rates.TWD, 31);
    assert.equal(n, 2);
  } finally {
    m.restore();
    t.clearFxCache();
  }
});

test("1:1 message starts LINE loading animation without blocking the reply", async () => {
  const loading = [];
  const replies = [];
  const m = mockFetch(async (url, init) => {
    if (String(url).includes("/chat/loading/start")) {
      loading.push({ url: String(url), method: init.method, auth: init.headers.Authorization || init.headers.authorization, body: JSON.parse(init.body) });
      await sleep(200);
      return new Response("{}", { status: 200 });
    }
    if (String(url).includes("/message/reply")) {
      replies.push(JSON.parse(init.body).messages[0].text);
      return new Response("{}", { status: 200 });
    }
    throw new Error("unexpected " + url);
  });
  try {
    const t0 = performance.now();
    await t.handleEvent(
      { type: "message", replyToken: "r", source: { type: "user", userId: "Uload" }, message: { type: "text", text: "你好" } },
      { LINE_CHANNEL_ACCESS_TOKEN: "tok-1", AI: { run: async () => ({ response: "嗨" }) } }
    );
    const dt = performance.now() - t0;
    assert.equal(replies[0], "嗨");
    assert.ok(dt < 150, "reply waited for loading animation: " + dt);
    assert.equal(loading.length, 1);
    assert.equal(loading[0].url, "https://api.line.me/v2/bot/chat/loading/start");
    assert.equal(loading[0].method, "POST");
    assert.equal(loading[0].auth, "Bearer tok-1");
    assert.deepEqual(loading[0].body, { chatId: "Uload", loadingSeconds: 15 });
    await sleep(250);
  } finally { m.restore(); }
});

test("Loading animation failure never breaks the 1:1 reply; groups never call it", async () => {
  const replies = [];
  let loadingCalls = 0;
  const m = mockFetch(async (url, init) => {
    if (String(url).includes("/chat/loading/start")) {
      loadingCalls++;
      throw new Error("loading down");
    }
    if (String(url).includes("/message/reply")) {
      replies.push(JSON.parse(init.body).messages[0].text);
      return new Response("{}", { status: 200 });
    }
    throw new Error("unexpected " + url);
  });
  try {
    await t.handleEvent(
      { type: "message", replyToken: "r", source: { type: "user", userId: "Ufail" }, message: { type: "text", text: "你好" } },
      { LINE_CHANNEL_ACCESS_TOKEN: "tok", AI: { run: async () => ({ response: "還在" }) } }
    );
    assert.equal(replies[0], "還在");
    assert.equal(loadingCalls, 1);

    await t.handleEvent(
      { type: "message", replyToken: "r", source: { type: "group", groupId: "Gload" }, message: { type: "text", text: "@Helper Bot 你好", mention: { mentionees: [{ isSelf: true, index: 0, length: 9 }] } } },
      { LINE_CHANNEL_ACCESS_TOKEN: "tok", AI: { run: async () => ({ response: "群組回覆" }) } }
    );
    assert.equal(replies[1], "群組回覆");
    assert.equal(loadingCalls, 1);

    await t.handleEvent(
      { type: "message", replyToken: "r", source: { type: "group", groupId: "Gload" }, message: { type: "text", text: "大家聊天" } },
      { LINE_CHANNEL_ACCESS_TOKEN: "tok", AI: { run: async () => ({ response: "不該回" }) } }
    );
    assert.equal(loadingCalls, 1);
    assert.equal(replies.length, 2);
  } finally { m.restore(); }
});

test("Text chat and news use GLM-4.7-Flash primary with fallbacks and max_tokens 240; vision stays on scout", async () => {
  assert.equal(t.PRIMARY_TEXT_MODEL, "@cf/zai-org/glm-4.7-flash");
  assert.deepEqual(t.TEXT_MODELS, [
      "@cf/zai-org/glm-4.7-flash",
      "@cf/google/gemma-4-26b-a4b-it",
      "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
      "@cf/meta/llama-3.1-8b-instruct-fast",
      "@cf/meta/llama-4-scout-17b-16e-instruct"
  ]);
  assert.equal(t.VISION_MODEL, "@cf/meta/llama-4-scout-17b-16e-instruct");
  assert.equal(t.TEXT_MAX_TOKENS, 240);

  const chatCalls = [];
  const chat = await t.answerQuestion({
    AI: { run: async (model, o) => { chatCalls.push({ model, max: o.max_tokens }); return { response: "你好" }; } },
  }, "你好");
  assert.equal(chat, "你好");
  assert.deepEqual(chatCalls, [{ model: "@cf/zai-org/glm-4.7-flash", max: 240 }]);

  const fallback = [];
  const fb = await t.answerQuestion({
    AI: {
      run: async (model, o) => {
        fallback.push(model);
        if (model === "@cf/zai-org/glm-4.7-flash") throw new Error("primary down");
        assert.equal(o.max_tokens, 240);
        return { response: "備援回答" };
      },
    },
  }, "哈囉");
  assert.equal(fb, "備援回答");
  assert.deepEqual(fallback, ["@cf/zai-org/glm-4.7-flash", "@cf/google/gemma-4-26b-a4b-it"]);

  const newsModels = [];
  const m = mockFetch(async (url) => {
    if (url.includes("news.google.com")) return new Response(GOOGLE_XML, { status: 200 });
    if (url.includes("bing.com/news")) return new Response(BING_XML, { status: 200 });
    throw new Error("unexpected " + url);
  });
  try {
    await t.answerQuestion({
      AI: { run: async (model, o) => { newsModels.push({ model, max: o.max_tokens }); return { response: "新聞摘要" }; } },
    }, "今天有什麼新聞");
  } finally { m.restore(); }
  assert.deepEqual(newsModels, [{ model: "@cf/zai-org/glm-4.7-flash", max: 240 }]);

  let visionModel = "";
  const text = await t.runVision(
    { AI: { run: async (model) => { visionModel = model; return { response: "圖" }; } } },
    "看圖",
    { contentType: "image/png", base64: "AAAA" }
  );
  assert.equal(text, "圖");
  assert.equal(visionModel, "@cf/meta/llama-4-scout-17b-16e-instruct");
});


// ---------- Wave 3: broad-market overview ----------

const WAVE3_NOW = new Date("2026-12-28T00:35:00Z"); // Monday 08:35 Taiwan, pre-market

function yahooChart(symbol, price, prev, timeIso) {
  return Response.json({
    chart: { result: [{ meta: {
      symbol, regularMarketPrice: price, chartPreviousClose: prev,
      currency: symbol.endsWith(".TW") ? "TWD" : "USD",
      regularMarketTime: Math.floor(new Date(timeIso).getTime() / 1000),
    }, indicators: { quote: [{ close: [price] }] } }] },
  });
}

const WAVE3_QUOTES = {
  "^DJI": [50539.15, 50106.5, "2026-12-24T18:50:51Z"],
  "^GSPC": [7430.93, 7378.44, "2026-12-24T18:41:06Z"],
  "^IXIC": [25187.15, 25029, "2026-12-24T19:15:59Z"],
  "^SOX": [9743.25, 9831.27, "2026-12-24T19:15:59Z"],
  "TSM": [348.11, 349.85, "2026-12-24T18:00:02Z"],
  "^TWII": [38040.02, 37271.1, "2026-12-24T05:33:25Z"],
  "2330.TW": [2120, 2065, "2026-12-24T05:30:06Z"],
  "BTC-USD": [49083.75, 49241.27, "2026-12-28T00:47:38Z"],
  "ETH-USD": [1573.33, 1560, "2026-12-28T00:47:35Z"],
  "GC=F": [3631.7, 3646.7, "2026-12-28T00:37:31Z"],
  "CL=F": [80.18, 80.93, "2026-12-28T00:37:36Z"],
};

const MARKET_RSS = '<rss><channel>' +
  '<item><title>台股盤前／川普改口不簽晶片法 封關週聚焦跨年行情</title><pubDate>Sun, 27 Dec 2026 14:30:00 GMT</pubDate><News:Source>Yahoo股市</News:Source></item>' +
  '<item><title>12月28日盤前／晶片出口管制不確定性干擾 台股區間震盪</title><pubDate>Sun, 27 Dec 2026 15:00:00 GMT</pubDate><News:Source>鉅亨網</News:Source></item>' +
  '<item><title>美股收盤／耶誕行情來了？標普六天漲6.6%</title><pubDate>Thu, 24 Dec 2026 22:10:00 GMT</pubDate><News:Source>Yahoo股市</News:Source></item>' +
  '<item><title>舊聞不該排前面</title><pubDate>Fri, 11 Dec 2026 01:00:00 GMT</pubDate><News:Source>舊</News:Source></item>' +
  '</channel></rss>';

function wave3Fetch(opts = {}) {
  return mockFetch(async (url) => {
    const y = /finance\/chart\/([^?]+)/.exec(url);
    if (y) {
      const sym = decodeURIComponent(y[1]);
      const q = WAVE3_QUOTES[sym];
      if (!q || opts.yahooFail) return new Response("{}", { status: 404 });
      return yahooChart(sym, q[0], q[1], q[2]);
    }
    if (url.includes("news.google.com")) return new Response("blocked", { status: 503 });
    if (url.includes("bing.com/news")) {
      if (opts.newsFail) return new Response("x", { status: 500 });
      return new Response(MARKET_RSS, { status: 200 });
    }
    throw new Error("unexpected " + url);
  });
}

test("Wave 3 routing: broad-market questions go to market overview, old routes unchanged", () => {
  for (const q of ["昨天美股如何，今天台股好嗎？", "美股怎麼樣", "今天台股大盤", "美股", "台股明天會漲嗎", "櫃買指數今天怎麼樣", "華爾街昨天表現"]) {
    assert.equal(route(q).kind, "market", q);
  }
  const both = route("昨天美股如何，今天台股好嗎？");
  assert.equal(both.us, true);
  assert.equal(both.tw, true);
  assert.equal(both.news, true);
  assert.equal(route("美股怎麼樣").tw, false);
  assert.equal(route("今天台股大盤").us, false);
  // unchanged single-quote routes
  assert.equal(route("大盤").kind, "stock");
  assert.equal(route("台股").kind, "stock");
  assert.equal(route("加權指數今天漲跌").kind, "stock");
  assert.equal(route("那斯達克").kind, "stock");
  assert.equal(route("比特幣").kind, "stock");
  assert.equal(route("台積電股價").symbol, "2330.TW");
  assert.equal(route("美股新聞").kind, "news");
  assert.equal(route("台積電最新新聞").kind, "news");
  assert.equal(route("美金換台幣").kind, "fx");
  // commodity shortcuts
  assert.equal(route("比特幣現在多少").symbol, "BTC-USD");
  assert.equal(route("黃金價格").symbol, "GC=F");
  assert.equal(route("金價多少").symbol, "GC=F");
  assert.equal(route("以太幣多少").symbol, "ETH-USD");
  assert.equal(route("油價").symbol, "CL=F");
  assert.equal(route("比特幣走勢怎麼樣").kind, "market");
});

test("Wave 3: 昨天美股如何，今天台股好嗎？ combines live indices, trading dates, fresh headlines and takeaway", async () => {
  const m = wave3Fetch();
  const aiCalls = [];
  const env = { AI: { run: async (model, o) => {
    aiCalls.push({ model, o });
    return { choices: [{ message: { content: "最新一個交易日 12/24（週四）美股三大指數收紅、費半小跌，台股加權也漲了 2.06%；今天盤前新聞提到晶片管制不確定性，開盤後再看實際走勢。" } }] };
  } } };
  try {
    const a = await t.answerMarket(env, route("昨天美股如何，今天台股好嗎？"), "昨天美股如何，今天台股好嗎？", WAVE3_NOW);
    assert.match(a, /2026-12-28（週一）08:35 台灣時間/);
    assert.match(a, /【美股】最新一個交易日收盤 12\/24（週四），報價時間 2026-12-25 02:50 台灣時間/);
    assert.match(a, /道瓊 50,539\.15（\+432\.65，\+0\.86%）/);
    assert.match(a, /標普500 7,430\.93（\+52\.49，\+0\.71%）/);
    assert.match(a, /那斯達克 25,187\.15/);
    assert.match(a, /費城半導體 9,743\.25（-88\.02，-0\.90%）|費城半導體 9,743\.25（-88\.01，-0\.90%）/);
    assert.match(a, /台積電ADR 348\.11/);
    assert.match(a, /【台股】最新一個交易日收盤 12\/24（週四），報價時間 2026-12-24 13:33 台灣時間，今天 09:00 開盤/);
    assert.match(a, /加權指數 38,040\.02（\+768\.92，\+2\.06%）/);
    assert.match(a, /台積電 2,120\.00（\+55\.00，\+2\.66%）/);
    assert.match(a, /最新財經新聞：/);
    assert.match(a, /1\. 12月28日盤前/); // newest first
    assert.ok(!a.includes("舊聞不該排前面"));
    assert.match(a, /重點：最新一個交易日 12\/24/);
    assert.ok(!a.includes("查不到"));
    assert.ok(!/\*\*|###/.test(a));
    assert.equal(aiCalls.length, 1);
    assert.equal(aiCalls[0].model, "@cf/zai-org/glm-4.7-flash");
    assert.deepEqual(aiCalls[0].o.chat_template_kwargs, { enable_thinking: false });
    assert.match(aiCalls[0].o.messages[0].content, /現在時間：台灣 2026-12-28（週一）/);
    const yahooCalls = m.calls.filter((u) => u.includes("finance/chart"));
    assert.equal(yahooCalls.length, 7);
    assert.ok(m.calls.some((u) => u.includes("bing.com/news")));
  } finally { m.restore(); }
});

test("Wave 3: bad AI takeaway (查不到, invented numbers, empty) falls back to grounded rule takeaway", async () => {
  for (const bad of ["美股昨天的行情我查不到，請你查網路資訊。", "台股今天預計上漲 9.99%。", ""]) {
    const m = wave3Fetch();
    try {
      const a = await t.answerQuestion({ AI: { run: async () => ({ response: bad }) } }, "昨天美股如何，今天台股好嗎？");
      assert.ok(!a.includes("查不到"), bad);
      assert.ok(!a.includes("9.99"), bad);
      assert.match(a, /重點：美股最新一個交易日道瓊與那斯達克都收紅，費半下跌 0\.90%；台股加權最新一個交易日上漲 2\.06%/);
    } finally { m.restore(); }
  }
});

test("Wave 3: single-market overviews and commodity quotes", async () => {
  let m = wave3Fetch();
  const env = { AI: { run: async () => ({ response: "" }) } };
  try {
    const us = await t.answerQuestion(env, "美股怎麼樣");
    assert.match(us, /【美股】/);
    assert.ok(!us.includes("【台股】"));
    assert.equal(m.calls.filter((u) => u.includes("finance/chart")).length, 5);
    const tw = await t.answerQuestion(env, "今天台股大盤");
    assert.match(tw, /【台股】最新一個交易日收盤/);
    assert.match(tw, /加權指數 38,040\.02/);
    assert.ok(!tw.includes("【美股】"));
    const btc = await t.answerQuestion(env, "比特幣現在多少");
    assert.match(btc, /比特幣（BTC-USD）/);
    assert.match(btc, /最新價：49,083\.75 USD/);
    const gold = await t.answerQuestion(env, "黃金價格");
    assert.match(gold, /黃金期貨（GC=F）/);
    assert.match(gold, /最新價：3,631\.70 USD/);
    assert.match(gold, /-15\.00|-15\.0/);
  } finally { m.restore(); }
});

test("Wave 3: market data failure is polite and never says 查不到網路", async () => {
  const m = wave3Fetch({ yahooFail: true, newsFail: true });
  try {
    const a = await t.answerQuestion({ AI: { run: async () => ({ response: "x" }) } }, "昨天美股如何，今天台股好嗎？");
    assert.match(a, /大盤資料暫時抓不到/);
  } finally { m.restore(); }
  const m2 = wave3Fetch({ newsFail: true });
  try {
    const a = await t.answerQuestion({ AI: { run: async () => ({ response: "" }) } }, "美股怎麼樣");
    assert.match(a, /道瓊 50,539\.15/);
    assert.ok(!a.includes("相關新聞"));
  } finally { m2.restore(); }
});

test("Wave 3: chat system prompt carries live Taiwan and Jakarta clock", async () => {
  const fixed = new Date("2026-12-28T00:35:00Z");
  const ctx = t.nowContext(fixed);
  assert.match(ctx, /台灣 2026-12-28（週一）08:35（UTC\+8）/);
  assert.match(ctx, /印尼 2026-12-28（週一）07:35（UTC\+7）/);
  assert.match(ctx, /台股：尚未開盤/);
  let sys = "";
  await t.answerQuestion({ AI: { run: async (_m, o) => { sys = o.messages[0].content; return { response: "嗨" }; } } }, "你好");
  assert.match(sys, /現在時間：台灣 \d{4}-\d{2}-\d{2}（週[日一二三四五六]）/);
  assert.match(sys, /印尼 \d{4}-\d{2}-\d{2}/);
  assert.ok(!/請你查網路資訊。$/.test(t.SYSTEM_PROMPT));
});

test("Wave 3: thinking blocks are stripped and empty primary falls back", async () => {
  const calls = [];
  const a = await t.answerQuestion({ AI: { run: async (model) => {
    calls.push(model);
    if (model === "@cf/zai-org/glm-4.7-flash") return { choices: [{ message: { content: "", reasoning: "thinking..." } }] };
    return { response: "<think>hmm</think>備援的回答" };
  } } }, "哈囉");
  assert.equal(a, "備援的回答");
  assert.deepEqual(calls, ["@cf/zai-org/glm-4.7-flash", "@cf/google/gemma-4-26b-a4b-it"]);
});

test("Wave 3b: breaking / current-event questions without 新聞 trigger live news lookup", async () => {
  for (const q of ["快訊", "剛剛有什麼快訊", "發生什麼事", "川普", "關稅", "財經消息", "川普關稅怎麼了"]) {
    assert.equal(route(q).kind, "news", q);
  }
  assert.equal(route("東森快訊說美股怎樣").kind, "market");
  assert.equal(route("美股新聞").kind, "news");
  assert.equal(route("你好").kind, "chat");
  const m = mockFetch(async (url) => {
    if (url.includes("news.google.com")) return new Response("blocked", { status: 503 });
    if (url.includes("bing.com/news")) return new Response(MARKET_RSS, { status: 200 });
    throw new Error("unexpected " + url);
  });
  try {
    const a = await t.answerQuestion({ AI: { run: async () => ({ response: "" }) } }, "川普關稅怎麼了");
    assert.match(a, /台股盤前/);
    assert.ok(m.calls.some((u) => decodeURIComponent(u).includes("川普關稅")));
  } finally { m.restore(); }
});

test("Wave 3b: market overview always includes 2-3 finance headlines with sources", async () => {
  const m = wave3Fetch();
  try {
    for (const q of ["美股", "今天台股大盤", "昨天美股如何，今天台股好嗎？"]) {
      const a = await t.answerQuestion({ AI: { run: async () => ({ response: "" }) } }, q);
      assert.match(a, /最新財經新聞：/, q);
      const heads = a.split("最新財經新聞：\n")[1].split("\n").filter((l) => /^\d\. /.test(l));
      assert.ok(heads.length >= 2 && heads.length <= 3, q + " headlines " + heads.length);
      assert.ok(heads.every((l) => /（[^）]+，\d\d-\d\d/.test(l)), q + " sources");
    }
  } finally { m.restore(); }
});

// ---------- Wave 4: quote-reply cache + fact-check ----------

function wave4Mocks(handler) {
  const replies = [];
  const m = mockFetch(async (url, init) => {
    if (url.includes("/message/reply")) {
      replies.push(JSON.parse(init.body).messages[0].text);
      return new Response("{}", { status: 200 });
    }
    if (url.includes("open.er-api.com")) return Response.json({ result: "success", rates: { USD: 1, TWD: 33.047, IDR: 18000 }, time_last_update_unix: 1798330951 });
    if (url.includes("api-data.line.me")) return new Response("not found", { status: 404 });
    return handler(url, init);
  });
  return { replies, calls: m.calls, restore: m.restore };
}

const W4_GROUP = { type: "group", groupId: "G40" };
const HONG = "美台積跌2塊美金、約64台幣、64/5=12.8 台股至少跌200";

function wave4Upstream(url) {
  const y = /finance\/chart\/([^?]+)/.exec(url);
  if (y) {
    const sym = decodeURIComponent(y[1]);
    const q = WAVE3_QUOTES[sym];
    if (!q) return new Response("{}", { status: 404 });
    return yahooChart(sym, q[0], q[1], q[2]);
  }
  if (url.includes("news.google.com")) return new Response("blocked", { status: 503 });
  if (url.includes("bing.com/news")) return new Response(MARKET_RSS, { status: 200 });
  throw new Error("unexpected " + url);
}

test("Wave 4: non-triggered group text is cached at msg:<id> with no AI and no reply", async () => {
  const kv = memoryKV();
  let ai = 0;
  const m = wave4Mocks(async (url) => { throw new Error("unexpected " + url); });
  try {
    await t.handleEvent({ type: "message", source: W4_GROUP, message: { type: "text", id: "hong1", text: HONG } }, { MEMORY: kv, AI: { run: async () => { ai++; return { response: "x" }; } } });
    assert.equal(kv.store.get("msg:hong1"), HONG);
    assert.equal(kv.puts.find((p) => p.key === "msg:hong1").opts.expirationTtl, 86400);
    assert.equal(ai, 0);
    assert.equal(m.replies.length, 0);
  } finally { m.restore(); }
});

test("Wave 4: quote-reply 對嗎？你怎麼看 to classmate claim resolves quote and fact-checks with live TSM/2330/TWII/FX", async () => {
  const kv = memoryKV({ "msg:hong1": HONG });
  const m = wave4Mocks(wave4Upstream);
  let prompt = "";
  let system = "";
  try {
    await t.handleEvent({
      type: "message", replyToken: "r", source: W4_GROUP,
      message: { type: "text", id: "bot1", text: "@Helper Bot 對嗎？你怎麼看", quotedMessageId: "hong1" },
    }, { MEMORY: kv, LINE_CHANNEL_ACCESS_TOKEN: "tok", AI: { run: async (_m, o) => { system = o.messages[0].content; prompt = o.messages.at(-1).content; return { response: "換算大致對：ADR 跌 2 美元約 66 台幣，除以 5 約 13 元；但台積電跌 13 元不等於大盤至少跌 200 點，還要看其他權值股。" }; } } });
    const a = m.replies[0];
    assert.match(a, /被回覆的原話：「美台積跌2塊美金/);
    assert.match(a, /台積電ADR TSM 348\.11 USD/);
    assert.match(a, /台積電 2330 2,120\.00 TWD/);
    assert.match(a, /台股加權指數 38,040\.02/);
    assert.match(a, /美元兌台幣 33\.047/);
    assert.match(a, /1 ADR = 5 股/);
    assert.match(a, /最新財經新聞：/);
    assert.match(a, /判斷：換算大致對/);
    assert.ok(!/僅供參考|非投資建議/.test(a));
    assert.match(prompt, /美台積跌2塊美金/);
    assert.match(system, /1 單位台積電 ADR/);
    const urls = m.calls.map(decodeURIComponent).join(" ");
    assert.match(urls, /TSM/);
    assert.match(urls, /2330\.TW/);
    assert.match(urls, /\^TWII/);
  } finally { m.restore(); }
});

test("Wave 4: quote-reply 現在怎麼看 to the earlier market question triggers live US+TW overview", async () => {
  const kv = memoryKV({ "msg:q1": "@Helper Bot 昨天美股如何，今天台股好嗎？" });
  const m = wave4Mocks(wave4Upstream);
  try {
    await t.handleEvent({
      type: "message", replyToken: "r", source: W4_GROUP,
      message: { type: "text", id: "bot2", text: "@Helper Bot 現在怎麼看", quotedMessageId: "q1" },
    }, { MEMORY: kv, LINE_CHANNEL_ACCESS_TOKEN: "tok", AI: { run: async () => ({ response: "" }) } });
    const a = m.replies[0];
    assert.match(a, /【美股】最新一個交易日收盤/);
    assert.match(a, /【台股】最新一個交易日收盤/);
    assert.match(a, /道瓊 50,539\.15/);
    assert.match(a, /加權指數 38,040\.02/);
    assert.match(a, /最新財經新聞：/);
    assert.ok(!a.includes("查不到"));
  } finally { m.restore(); }
});

test("Wave 4: quote-reply to uncached old message with short question says it cannot see the original", async () => {
  const kv = memoryKV({ "chat:v2:G40": JSON.stringify([{ role: "assistant", content: "我剛才說了美股我查不到" }]) });
  const m = wave4Mocks(async (url) => { throw new Error("unexpected " + url); });
  let ai = 0;
  try {
    await t.handleEvent({
      type: "message", replyToken: "r", source: W4_GROUP,
      message: { type: "text", id: "bot3", text: "@Helper Bot 對嗎？", quotedMessageId: "old-before-upgrade" },
    }, { MEMORY: kv, LINE_CHANNEL_ACCESS_TOKEN: "tok", AI: { run: async () => { ai++; return { response: "亂講" }; } } });
    assert.equal(m.replies[0], "這則被回覆的訊息比較早，我看不到原文喔；把重點貼給我或直接說要查哪個指數／股票，我馬上幫你抓即時數據！");
    assert.equal(ai, 0);
  } finally { m.restore(); }
});

test("Wave 4: memory key prefix bumped to chat:v2 and prompts ban clichés and disclaimers", () => {
  assert.equal(t.conversationKey({ type: "group", groupId: "G40" }), "chat:v2:G40");
  assert.match(t.SYSTEM_PROMPT, /別太貪心，有賺就跑/);
  assert.match(t.SYSTEM_PROMPT, /我沒有這個本事/);
  assert.match(t.SYSTEM_PROMPT, /持平/);
});
