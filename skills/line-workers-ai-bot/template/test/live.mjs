// Live upstream tests from Node: node test/live.mjs
import { _test as t } from "../src/index.js";
const env = { AI: { run: async (m, o) => { console.log("[mock AI summary input]\n" + o.messages[1].content); return { response: "" }; } } };
const fx = await fetch("https://open.er-api.com/v6/latest/USD");
const fxj = await fx.json();
console.log("FX endpoint status", fx.status, "TWD", fxj.rates.TWD, "IDR", fxj.rates.IDR, "updated", fxj.time_last_update_utc);
for (const s of ["2330.TW", "NVDA"]) {
  const r = await fetch("https://query1.finance.yahoo.com/v8/finance/chart/" + s + "?interval=1d&range=1d", { headers: { "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36" } });
  const m = (await r.json()).chart.result[0].meta;
  console.log("Yahoo", s, "status", r.status, "price", m.regularMarketPrice, "chartPreviousClose", m.chartPreviousClose);
}
for (const u of ["https://news.google.com/rss/search?q=%E5%8F%B0%E7%A9%8D%E9%9B%BB&hl=zh-TW&gl=TW&ceid=TW:zh-Hant", "https://news.google.com/rss?hl=zh-TW&gl=TW&ceid=TW:zh-Hant"]) {
  const t0 = Date.now();
  try { const r = await fetch(u, { signal: AbortSignal.timeout(8000) }); console.log("Google News", u, "status", r.status, Date.now() - t0, "ms"); }
  catch (e) { console.log("Google News", u, "error", String(e)); }
}
for (const q of ["美金換台幣", "100美金換印尼盾", "1萬台幣換多少印尼盾", "2330", "NVDA 股價", "6488 股價", "台積電最新新聞", "今天有什麼新聞"]) {
  const t0 = Date.now();
  const a = await t.answerQuestion(env, q);
  console.log("\n=== " + q + " (" + (Date.now() - t0) + " ms)\n" + a);
}
