---
name: design-md
description: >-
  Write, update, check and follow a DESIGN.md design-system file (Google DESIGN.md
  format): YAML design tokens (colors, typography, rounded, spacing, motion,
  components) plus prose sections in the spec order, so websites and pages keep one
  consistent visual style across revisions and across agents.
  撰寫、更新、檢查並遵守 DESIGN.md 設計規範，讓網站與頁面在改版和不同代理之間維持一致的視覺風格。
  中文觸發：做設計規範、寫 DESIGN.md、建立 DESIGN.md、DESIGN.md、網站風格不要跑掉、
  照設計規範改網站、統一網站風格、檢查設計規範。
  回覆與說明一律使用繁體中文（DESIGN.md 內的 token 名稱用英文）。
  Reply in Traditional Chinese unless the user asks for another language.
---

# 寫出並遵守 DESIGN.md 設計規範 / Write and Follow a DESIGN.md Design System (design-md)

> 本技能依 Google 公開的 DESIGN.md 規格改寫（上游 google-labs-code/design.md，Apache-2.0）。不需要 Stitch，也不呼叫任何付費 API。規格以該專案公開文件為準。
> This skill is rewritten from Google's public DESIGN.md specification (upstream google-labs-code/design.md, Apache-2.0). It does not need Stitch and does not call any paid API. Treat that project's public docs as the source of truth for the spec.

## 什麼時候用 / When to use
- 要幫一個網站或品牌「做設計規範」、固定配色、字體、間距。
  When a site or brand needs a design spec that fixes colors, type and spacing.
- 改版時「網站風格不要跑掉」：先讀專案的 DESIGN.md，再動手。
  When revising a site and the visual style must not drift: read the project's DESIGN.md before editing.
- 已從網址或程式碼抽出風格，要整理成正式規範。
  When a style has already been extracted from a URL or source code and needs to become a formal spec.
- 補設計提示詞時，把 DESIGN.md 的 token 寫進去。
  When expanding a design prompt, include the DESIGN.md tokens.

適用：品牌網站、內容手冊、圖庫網站、離線工具等。
Fits brand sites, handbook sites, gallery sites, offline tools, and similar pages.

## DESIGN.md 的兩部分 / Two parts of DESIGN.md
1. **YAML 設計 token**：放在檔案開頭的 front matter（以單獨一行 `---` 包住），或放在對應章節的 yaml 區塊。token 是「規範值」。
   **YAML design tokens:** in front matter at the top of the file (bounded by a line containing only `---`), or in a yaml block in the matching section. Tokens are the specified values.
2. **Markdown 說明文字**：說明為什麼這樣設計、怎麼套用。文字裡可用描述性色名（如 Midnight Forest Green），對應 token 名（如 `primary`）。
   **Markdown prose:** explains why the design is this way and how to apply it. Prose may use descriptive color names (e.g. Midnight Forest Green) that map to token names (e.g. `primary`).

## 最小範本 / Minimal template
```markdown
---
version: alpha
name: Example Shop
description: A warm, clean shop site built around lifestyle photos.
colors:
  primary: "#2F5D50"
  secondary: "#C8A27A"
  surface: "#FBF7F1"
  on-surface: "#2B2B2B"
typography:
  headline-lg:
    fontFamily: Noto Serif TC
    fontSize: 40px
    fontWeight: 600
    lineHeight: 1.2
  body-md:
    fontFamily: Noto Sans TC
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.7
rounded:
  md: 12px
  full: 9999px
spacing:
  unit: 8px
  md: 16px
  lg: 32px
---

## Overview
（品牌個性、氛圍，一兩段 / brand personality and mood, one or two paragraphs）

## Colors
（每個顏色：描述性名稱、色碼、用途 / each color: descriptive name, code, use）

## Typography
（字體、字級層級、中文字體注意事項 / fonts, type scale, notes for Chinese fonts）

## Layout
（最大寬度、欄數、留白策略、斷點 / max width, columns, whitespace, breakpoints）

## Components
（按鈕、卡片等的樣式與狀態 / buttons, cards, and their states）

## Do's and Don'ts
- Do ...
- Don't ...
```
（以上色碼僅為範本示範，實際值要從品牌或網站取得。）
(The colors above are only a template example. Take real values from the brand or the site.)

## 規格重點 / Spec highlights
- 章節順序（都用 `##`）：Overview（或 Brand & Style）、Colors、Typography、Layout（或 Layout & Spacing）、Elevation & Depth、Shapes、Motion & Micro-interaction、Voice & Content Strategy、Components、Do's and Don'ts。不相關的可省略，但出現的要照這個順序。
  Section order (all `##`): Overview (or Brand & Style), Colors, Typography, Layout (or Layout & Spacing), Elevation & Depth, Shapes, Motion & Micro-interaction, Voice & Content Strategy, Components, Do's and Don'ts. Unrelated sections may be omitted, but sections that appear must follow this order.
- 同一個 `##` 標題不能重複；同一個最上層 YAML 鍵（如 `colors`）只能定義一次，分散在 front matter 和區塊裡重複定義會出錯。
  The same `##` heading must not repeat. The same top-level YAML key (e.g. `colors`) may be defined only once; defining it in both front matter and a block is an error.
- 顏色：建議用 `#RRGGBB`；也接受其他 CSS 顏色寫法。
  Colors: prefer `#RRGGBB`; other CSS color syntax is accepted.
- 尺寸：帶單位 `px`、`em`、`rem`；時間：`ms`。
  Sizes use units `px`, `em`, `rem`; time uses `ms`.
- 字級 token 欄位：`fontFamily`、`fontSize`、`fontWeight`、`lineHeight`、`letterSpacing`（另有 `fontFeature`、`fontVariation`）。`lineHeight` 建議用不帶單位的倍數。
  Type-scale token fields: `fontFamily`, `fontSize`, `fontWeight`, `lineHeight`, `letterSpacing` (also `fontFeature`, `fontVariation`). Prefer a unitless multiplier for `lineHeight`.
- 動效 token：`duration`、`delay`、`timingFunction`。
  Motion tokens: `duration`, `delay`, `timingFunction`.
- token 互相引用用 `{colors.primary}` 這種大括號加點號路徑。
  Token references use brace-and-dot paths such as `{colors.primary}`.
- 元件 token 常用屬性：`backgroundColor`、`textColor`、`typography`、`rounded`、`padding`、`size`、`height`、`width`；狀態用 `button-primary-hover` 這類名稱。
  Common component-token properties: `backgroundColor`, `textColor`, `typography`, `rounded`, `padding`, `size`, `height`, `width`. States use names such as `button-primary-hover`.
- 刻意不寫的區塊，可用 `omitted` 註明原因。
  A section left out on purpose may be marked `omitted`, with the reason.
- 常用名稱（非強制）：顏色 `primary`、`secondary`、`tertiary`、`neutral`、`surface`、`on-surface`、`error`；字級 `headline-display`、`headline-lg`、`body-md`、`label-sm` 等；圓角 `none`、`sm`、`md`、`lg`、`xl`、`full`。
  Common names (not required): colors `primary`, `secondary`, `tertiary`, `neutral`, `surface`, `on-surface`, `error`; type `headline-display`, `headline-lg`, `body-md`, `label-sm`; radius `none`, `sm`, `md`, `lg`, `xl`, `full`.
- 未知的章節或 token 名稱會被保留，不會報錯。
  Unknown section or token names are kept and do not cause an error.

## 寫一份新的 DESIGN.md / Write a new DESIGN.md
1. 找來源：現有網站或程式碼先抽出風格；只有描述時，列出使用者說過的顏色、字體、感覺，缺的先問一句再定。
   Find sources: extract the style from an existing site or its code. If there is only a description, list the colors, fonts and mood the user stated, and ask once about anything missing before deciding.
2. 先寫 front matter token，再照章節順序寫說明。
   Write the front-matter tokens first, then the prose in section order.
3. 每個顏色寫「名稱＋色碼＋用途」；看不到或沒決定的值標「待定」，不要編造。
   For each color, write name + code + use. Mark unseen or undecided values as pending; do not invent them.
4. 繁體中文網站要寫出中文字體（如 Noto Sans TC / Noto Serif TC）和適合中文的行高。
   For Traditional Chinese sites, name the Chinese fonts (e.g. Noto Sans TC / Noto Serif TC) and a line height that suits Chinese text.
5. 存成專案根目錄的 `DESIGN.md`。
   Save it as `DESIGN.md` in the project root.

## 改版時遵守 DESIGN.md / Follow DESIGN.md when revising
1. 開工前先讀專案的 `DESIGN.md`；沒有就先提議建立。
   Before starting, read the project's `DESIGN.md`. If there is none, propose creating one.
2. 顏色、字體、圓角、間距一律用 token 值；需要新值時先更新 DESIGN.md，再改頁面。
   Use token values for colors, fonts, radius and spacing. If a new value is needed, update DESIGN.md first, then change the page.
3. 完成前逐項對照 Do's and Don'ts 和 token，列出不一致處。
   Before finishing, check Do's and Don'ts and the tokens item by item, and list mismatches.

## 檢查 / Check
- 若沒有官方檢查工具（`@google/design.md` CLI），就用手動檢查。
  If the official checker (`@google/design.md` CLI) is not available, check by hand.
- 手動檢查：front matter 能解析、章節順序正確、沒有重複標題或重複鍵、顏色都有用途說明。
  Manual check: front matter parses, section order is correct, no duplicate headings or keys, and every color has a stated use.
