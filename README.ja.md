# agent-skills

言語: [English](README.md) · [繁體中文](README.zh-Hant.md) · [Bahasa Indonesia](README.id.md) · [日本語](README.ja.md) · [Português (Brasil)](README.pt-BR.md)

AI アシスタント（Claude、Cursor、Codex など `SKILL.md` 形式に対応したツール）向けのカスタムスキル集です。全 27 件で、コンテンツ制作、市場調査、縫製工場の現場作業、Gemini ツール、アシスタントのオンボーディング、無料リソース共有、LINE ボット、音声 QC を扱います。スキル本体は、読み込むツールが動き続けるよう繁体字中国語と英語で書かれています。この README、[NOTICE.md](NOTICE.md)、および `docs/` 配下の GitHub Pages カタログと記事は 5 言語で用意しています。

## スキル一覧（27）

| 分類 | スキル | 用途 |
|---|---|---|
| コンテンツ | [comment-mining](skills/comment-mining/SKILL.md)<br>コメント採掘とバズる題材の抽出 | コメントから購買意図、課題、バズる題材のアイデアを掘り出す。 |
| コンテンツ | [content-repurpose](skills/content-repurpose/SKILL.md)<br>1 つの素材 → 複数プラットフォーム向け下書き | 1 つの素材を各プラットフォーム向けの下書きに書き換える。 |
| コンテンツ | [voice-article-writing](skills/voice-article-writing/SKILL.md)<br>著者本人の声で長文を書く | 著者本人の声で長文記事を下書きする。 |
| コンテンツ | [editorial-infographic-cards](skills/editorial-infographic-cards/SKILL.md)<br>新聞・雑誌風インフォグラフィックカード | 4:5 の編集風インフォグラフィックカードをローカルで無料作成する。 |
| コンテンツ | [seo-content-audit](skills/seo-content-audit/SKILL.md)<br>コンテンツサイトの SEO 監査（非エンジニア版） | コンテンツサイト向けの SEO 監査と、週次の GSC/GA4 ページ改善。 |
| コンテンツ | [social-publisher](skills/social-publisher/SKILL.md)<br>複数プラットフォーム予約投稿（SocialClaw） | SocialClaw で投稿を予約または公開し、配信状況を確認する。 |
| コンテンツ | [aeo-site-audit](skills/aeo-site-audit/SKILL.md)<br>SEO + AEO サイト診断 | 6 領域の SEO 診断に加え、AI 検索での露出テスト、P0/P1/P2 の優先順位、執筆ブリーフを出す。 |
| コンテンツ | [bilingual-1plus1-resource-card](skills/bilingual-1plus1-resource-card/SKILL.md)<br>翻訳しやすい二言語 1+1 無料リソースカード | 定番サイトと隠れた名サイトを組み合わせた高コントラストの 4:5 カードを作り、どこでも翻訳しやすくする。プレーンテキスト下書きと描画スクリプト付き。 |
| 映像 | [pseudo-r2v-face-lock](skills/pseudo-r2v-face-lock/SKILL.md)<br>擬似 R2V 顔固定キャラクター動画ワークフロー | AI キャラクターの顔をショット間で一貫させる。 |
| 映像 | [video-director-kit](skills/video-director-kit/SKILL.md)<br>短尺動画ディレクターキット | 短尺の企画、絵コンテ、フック、ハイライト抽出、サムネイル、モーション編集リスト。 |
| 映像 | [ai-video-storyboard-first](skills/ai-video-storyboard-first/SKILL.md)<br>AI 動画は先に絵コンテ | 動画枠を使う前に 3×3 の絵コンテを作り、ショットの連続性を保ち、承認なしに再実行しない。 |
| 映像 | [tts-audio-qc](skills/tts-audio-qc/SKILL.md)<br>TTS とナレーション音声 QC | ポップノイズの原因になる二重ラップ TTS WAV を展開し、区間ごとに音高・ラウドネス・音色・クリックを確認し、字幕を合わせ、読みを検証する。 |
| 調査 | [niche-market-research](skills/niche-market-research/SKILL.md)<br>ニッチ市場／競合調査 | 出典付きのニッチ・競合調査と go/no-go ブリーフ。 |
| 調査 | [idea-validation](skills/idea-validation/SKILL.md)<br>アイデア検証：作る前に考える | 新しいアイデアの go/no-go 診断と ICE ランキング。 |
| 調査 | [deep-fact-research](skills/deep-fact-research/SKILL.md)<br>証拠優先の調査とブリーフィング | 出典と日付付きの事実確認、横断的な言及ダイジェスト、X ブリーフ、サブスクと請求の棚卸し。読み取り専用。 |
| 調査 | [product-launch-critic](skills/product-launch-critic/SKILL.md)<br>デジタル商品企画と販売ページ批評 | 専門家の手順から SOP を抽出し、商品アイデアをストレステストし、初回購入者の目で販売ページを批評する。下書きのみ。 |
| ツール | [gemini-toolkit](skills/gemini-toolkit/SKILL.md)<br>Gemini ツールキット | Google/Gemini ファミリーと Gemini API CLI のコストを意識した使い方。 |
| ツール | [self-verify](skills/self-verify/SKILL.md)<br>完了前に自分で確認する | 完了報告の前に証拠付きの実チェックを行い、プロジェクト原則の 3 テンプレート（`templates/`）とトークン節約の禁止事項を添える。 |
| ツール | [design-md](skills/design-md/SKILL.md)<br>DESIGN.md デザインシステムを書いて守る | DESIGN.md のデザイントークンを書き、確認し、守ることで、改訂を重ねてもサイトの見た目を揃える。 |
| ツール | [skill-router](skills/skill-router/SKILL.md)<br>まずスキル索引を確認する | 作業開始時にスキル索引を確認し、現在のカタログに無くてもインストール済みの合うスキルを使う。 |
| ツール | [line-workers-ai-bot](skills/line-workers-ai-bot/SKILL.md)<br>Cloudflare Workers AI 上の LINE ボット雛形 | トークン節約型の LINE webhook 雛形。グループでは呼ばれたときだけ返信し、KV 短期記憶、画像理解、音声文字起こし、無料の為替／株価／ニュース、46 件の単体テスト付き。 |
| 縫製工場 | [garment-line-balancing](skills/garment-line-balancing/SKILL.md)<br>縫製ラインバランシングと時間当たり生産・効率 | 縫製ラインバランシング（タクト、ボトルネック、バランス率、Pitch 図、SAM）と時間当たり生産・効率（二言語）。 |
| 縫製工場 | [garment-aql-inspection](skills/garment-aql-inspection/SKILL.md)<br>AQL 完成品抜取検査 | ANSI/ASQ Z1.4 通常一回抜取の AQL 検査：サンプル数、Ac/Re、PASS/FAIL（二言語）。 |
| 縫製工場 | [garment-fabric-inventory](skills/garment-fabric-inventory/SKILL.md)<br>反物／副資材の棚卸と QR ラベル | 反物／副資材の棚卸、ヤード ↔ メートル換算、QR ラベル（二言語）。 |
| 縫製工場 | [zh-id-factory-translate](skills/zh-id-factory-translate/SKILL.md)<br>中国語 ↔ インドネシア語の工場メッセージ翻訳 | 縫製工場現場向けの中国語 ↔ インドネシア語翻訳。 |
| アシスタント | [bot-onboarding-guardrails](skills/bot-onboarding-guardrails/SKILL.md)<br>ボット導入と低トークンのガードレール | 新しいアシスタントを 4 段階（Hire / Train / Automate / Guard）で設定し、変化がなければ静かに終え、4 行で報告する。初回メッセージの雛形付き。 |
| サイト | [free-resources-1plus1-site](skills/free-resources-1plus1-site/SKILL.md)<br>無料リソース 1+1 静的サイト | 純粋な Python で二言語の GitHub Pages 無料リソース庫を生成し、毎日 1 組の 1+1 を追加する。言語切替、検索、フィルター付き。 |

すぐ使える Excel が必要なら、[三言語 AQL 検査 Excel（US$9）](https://debbydreams6.gumroad.com/l/ziqdhf)、または[無料のオンライン計算ツール](https://debbyyuan0715.github.io/garment-floor-tools/)を見てください。

## 有料 Excel 版

- `garment-aql-inspection` と同じ抜取ロジックの三言語 AQL 検査レポート Excel。ロットサイズ、検査水準、AQL を入れるとサンプル数 n と Ac/Re が出て、PASS/FAIL を自動判定します。US$9。
  [Gumroad](https://debbydreams6.gumroad.com/l/ziqdhf) · 無料オンラインツール: https://debbyyuan0715.github.io/garment-floor-tools/offline/

## 100 スキルへの進捗

**27 / 100**（2026-12-28 更新：新規オリジナルスキル 5 件）。3 週間ごとに見直し、新しいオリジナルまたは再構成したスキルを整えて公開します。

## 使い方

1. 必要なスキルフォルダを、ツールがスキルを読むディレクトリへコピーします。例: Claude Code なら `~/.claude/skills/`、プロジェクト内なら `.claude/skills/`。
2. ほとんどのスキルフォルダは `SKILL.md` のみです（`self-verify` は `templates/` に原則ファイルの雛形 3 つを同梱）。`bot-onboarding-guardrails`、`bilingual-1plus1-resource-card`、`free-resources-1plus1-site`、`line-workers-ai-bot`、`tts-audio-qc` はすぐ使える雛形やスクリプトも同梱します。一部スキルが参照する補助スクリプトやオフラインツール（`<scripts-dir>` / `<tool-dir>` と表記）は**このリポジトリに含まれません**。自分で用意するか、同等のものを使ってください。
3. API キーが必要なスキルは環境変数からのみ読み取ります。キーをファイルに書かないでください。

## ライセンス

[MIT](LICENSE)。6 件のスキルは [affaan-m/everything-claude-code](https://github.com/affaan-m/everything-claude-code)（MIT）を改変したものです。詳細は [NOTICE.md](NOTICE.md) を参照してください。
