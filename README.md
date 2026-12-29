# agent-skills

Languages: [English](README.md) · [繁體中文](README.zh-Hant.md) · [Bahasa Indonesia](README.id.md) · [日本語](README.ja.md) · [Português (Brasil)](README.pt-BR.md)

A collection of custom agent skills (the `SKILL.md` format used by Claude, Cursor, Codex and similar tools), 27 in total, for content creation, market research, garment-factory floor operations, Gemini tooling, assistant onboarding, free-resource sharing, LINE bots and audio QC. Skill files themselves are written in Traditional Chinese and English so the tools that load them keep working; this README, [NOTICE.md](NOTICE.md), and the GitHub Pages catalog and articles under `docs/` are available in five languages.

## Skills (27)

| Category | Skill | Purpose |
|---|---|---|
| Content | [comment-mining](skills/comment-mining/SKILL.md)<br>Comment Mining and Viral Topic Distillation | Mine comments for buyer intent, pain points and viral topic ideas. |
| Content | [content-repurpose](skills/content-repurpose/SKILL.md)<br>One Source → Multi-Platform Drafts | Turn one source into platform-native drafts. |
| Content | [voice-article-writing](skills/voice-article-writing/SKILL.md)<br>Writing Long-Form Articles in the Author's Own Voice | Draft long-form articles in the author's own voice. |
| Content | [editorial-infographic-cards](skills/editorial-infographic-cards/SKILL.md)<br>Editorial Infographic Cards | Make 4:5 editorial infographic cards locally at no cost. |
| Content | [seo-content-audit](skills/seo-content-audit/SKILL.md)<br>SEO Audit for Content Sites (Non-Engineer Edition) | SEO audit and weekly GSC/GA4 page fixes for content sites. |
| Content | [social-publisher](skills/social-publisher/SKILL.md)<br>Multi-Platform Scheduled Posting (SocialClaw) | Schedule or publish posts via SocialClaw and check delivery. |
| Content | [aeo-site-audit](skills/aeo-site-audit/SKILL.md)<br>SEO + AEO Site Audit | Six-area SEO audit plus AI search visibility testing, P0/P1/P2 ranking and writing briefs. |
| Content | [bilingual-1plus1-resource-card](skills/bilingual-1plus1-resource-card/SKILL.md)<br>Bilingual, Translation-Friendly 1+1 Resource Card | Make a high-contrast bilingual 4:5 card pairing a mainstream and a hidden-gem free site, easy for readers anywhere to translate, with a plain-text draft and render script. |
| Video | [pseudo-r2v-face-lock](skills/pseudo-r2v-face-lock/SKILL.md)<br>Pseudo-R2V Face-Lock Character Video Workflow | Keep an AI character's face consistent across video shots. |
| Video | [video-director-kit](skills/video-director-kit/SKILL.md)<br>Short-Form Video Director Kit | Short-form planning, storyboards, hooks, highlight picking, thumbnails and motion-edit lists. |
| Video | [ai-video-storyboard-first](skills/ai-video-storyboard-first/SKILL.md)<br>AI Video Storyboard-First | Plan a 3×3 storyboard before spending video quota, keep shot continuity, and do not rerun without approval. |
| Video | [tts-audio-qc](skills/tts-audio-qc/SKILL.md)<br>TTS and Narration Audio QC | Unwrap double-wrapped TTS WAVs that cause pops, check pitch, loudness, timbre and clicks per segment, align subtitles and verify pronunciation. |
| Research | [niche-market-research](skills/niche-market-research/SKILL.md)<br>Niche Market / Competitor Research | Sourced niche and competitor research with a go/no-go brief. |
| Research | [idea-validation](skills/idea-validation/SKILL.md)<br>Idea Validation: Think It Through Before Building | Go/no-go diagnosis and ICE ranking for new ideas. |
| Research | [deep-fact-research](skills/deep-fact-research/SKILL.md)<br>Evidence-First Research and Briefing | Sourced and dated fact-checks, cross-platform mention digests, X briefs, subscription and bill audits; read-only. |
| Research | [product-launch-critic](skills/product-launch-critic/SKILL.md)<br>Digital Product Planning and Sales Page Critique | Extract SOPs from expert workflows, stress-test product ideas, critique sales pages as a first-time buyer; drafts only. |
| Tools | [gemini-toolkit](skills/gemini-toolkit/SKILL.md)<br>Gemini Toolkit | Cost-aware use of the Google/Gemini family and the Gemini API CLI. |
| Tools | [self-verify](skills/self-verify/SKILL.md)<br>Self-Verify | Run real checks with evidence before reporting done, with three project principle templates (`templates/`) and token-saving red lines. |
| Tools | [design-md](skills/design-md/SKILL.md)<br>Write and Follow a DESIGN.md Design System | Write, check and follow DESIGN.md design tokens so a site keeps one visual style across revisions. |
| Tools | [skill-router](skills/skill-router/SKILL.md)<br>Check the Skill Index First | Check a skill index at the start of a task and use a matching installed skill even if it is not in the current catalog. |
| Tools | [line-workers-ai-bot](skills/line-workers-ai-bot/SKILL.md)<br>LINE Bot Template on Cloudflare Workers AI | Low-token LINE webhook template: replies in groups only when addressed, KV short-term memory, vision, voice transcription, free live FX/stock/news, with 46 unit tests. |
| Garment factory | [garment-line-balancing](skills/garment-line-balancing/SKILL.md)<br>Sewing Line Balancing and Hourly Output & Efficiency | Sewing line balancing (takt, bottleneck, balancing rate, Pitch diagram, SAM) and hourly output / efficiency (bilingual). |
| Garment factory | [garment-aql-inspection](skills/garment-aql-inspection/SKILL.md)<br>AQL Finished-Goods Inspection | ANSI/ASQ Z1.4 normal single-sampling AQL inspection: sample size, Ac/Re and PASS/FAIL (bilingual). |
| Garment factory | [garment-fabric-inventory](skills/garment-fabric-inventory/SKILL.md)<br>Fabric Roll & Trims Inventory and QR Labels | Fabric-roll / trims inventory, yards ↔ meters conversion and QR labels (bilingual). |
| Garment factory | [zh-id-factory-translate](skills/zh-id-factory-translate/SKILL.md)<br>Chinese ↔ Bahasa Indonesia Factory Message Translation | Chinese ↔ Bahasa Indonesia translation for the factory floor. |
| Assistants | [bot-onboarding-guardrails](skills/bot-onboarding-guardrails/SKILL.md)<br>Bot Onboarding & Low-Token Guardrails | Set up a new assistant in four stages (Hire / Train / Automate / Guard), stay quiet on no-change runs, report in four lines; includes a first-message template. |
| Sites | [free-resources-1plus1-site](skills/free-resources-1plus1-site/SKILL.md)<br>Free Resources 1+1 Static Site | Generate a bilingual GitHub Pages free-resource library with pure Python, add one 1+1 pair per day, with language toggle, search and filters. |

Want a ready-to-use Excel spreadsheet? See the [trilingual AQL inspection Excel (US$9)](https://debbydreams6.gumroad.com/l/ziqdhf), or the [free online calculator](https://debbyyuan0715.github.io/garment-floor-tools/).

## Paid Excel version

- A trilingual AQL inspection report in Excel that follows the same sampling logic as `garment-aql-inspection`: enter lot size, inspection level and AQL to get sample size n and Ac/Re, with an automatic PASS/FAIL verdict. US$9.
  [Gumroad](https://debbydreams6.gumroad.com/l/ziqdhf) · Free online tool: https://debbyyuan0715.github.io/garment-floor-tools/offline/

## Progress Toward 100 Skills

**27 / 100** (updated 2026-12-28: 5 new original skills). Reviewed every three weeks to package and publish new original or recomposed skills.

## Usage

1. Copy the skill folder you need into your tool's skills directory, e.g. `~/.claude/skills/` for Claude Code or `.claude/skills/` inside a project.
2. Most skill folders contain only `SKILL.md` (`self-verify` also includes three principle-file templates in `templates/`); `bot-onboarding-guardrails`, `bilingual-1plus1-resource-card`, `free-resources-1plus1-site`, `line-workers-ai-bot` and `tts-audio-qc` also ship ready-to-use templates or scripts. Helper scripts or offline tools referenced by some skills (shown as `<scripts-dir>` / `<tool-dir>`) are **not included**; supply your own or use an equivalent.
3. Skills that need API keys read them from environment variables only; never write keys into files.

## License

[MIT](LICENSE). Six skills are adapted from [affaan-m/everything-claude-code](https://github.com/affaan-m/everything-claude-code) (MIT); see [NOTICE.md](NOTICE.md).
