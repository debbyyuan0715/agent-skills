# AQL Sampling Calculator

A single-page calculator for ANSI/ASQ Z1.4 normal inspection, single sampling. The interface is in Traditional Chinese, Bahasa Indonesia and English. It works offline: open `index.html` directly, or upload the contents of `aql-calculator.zip` to any static host.

## Files

| Path | Purpose |
|---|---|
| `index.html`, `css/style.css` | Page and styles |
| `js/aql-core.js` | Tables and calculation, used by both the browser and Node |
| `js/i18n.js` | All text in three languages |
| `js/app.js` | Page behaviour |
| `tests/aql.test.js` | Core tests, results in `tests/results.txt` |
| `tools/smoke.js` | Browser test, results in `tests/smoke-results.txt` |
| `tools/shots.js` | Saves PNGs into `screenshots/` |
| `tools/build-zip.py` | Builds `aql-calculator.zip` (page, css and js only) |

## Checks

```
node tests/aql.test.js
node tools/smoke.js
node tools/shots.js
python3 tools/build-zip.py
```

`smoke.js` and `shots.js` load Playwright from an absolute path on the shared computer. Change that path to run them elsewhere.

## Rules used

- Lot size and inspection level give the code letter (Table I). The letter and AQL give the plan (Table II-A).
- An arrow moves to the first plan below or above it. That row's sample size is used too.
- If the sample size equals or exceeds the lot size, every piece is inspected. The Ac/Re shown are still those of the plan.
- Defects at or below Ac pass; at or above Re fail. One failed class fails the lot. There is no verdict until every active class has a count, unless one has already failed.
- Critical "0" is a contract rule, not a Table II-A value. It uses the largest sample of the other classes, or the code letter's sample if no other class is active.
- `1,200`, `1.200` and `1 200` are all read as 1200.

## Limits

Normal inspection and single sampling only: no tightened or reduced inspection, switching rules, or double and multiple sampling. The contract and buyer manual take priority.

## Source

ANSI/ASQ Z1.4-2003 (R2018), Tables I and II-A. ISO 2859-1 is the international counterpart.

Made by R先生.
