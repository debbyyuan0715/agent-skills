#!/usr/bin/env python3
"""Generate the five-language catalog homepage for the GitHub Pages site."""
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SITE = "https://debbyyuan0715.github.io/agent-skills"
GH = "https://github.com/debbyyuan0715/agent-skills"

LANGS = [
    ("en", "en", "English", "index.html", f"{SITE}/"),
    ("zh-Hant", "zh-Hant", "繁體中文", "zh-Hant/index.html", f"{SITE}/zh-Hant/"),
    ("id", "id", "Bahasa Indonesia", "id/index.html", f"{SITE}/id/"),
    ("ja", "ja", "日本語", "ja/index.html", f"{SITE}/ja/"),
    ("pt-BR", "pt-BR", "Português (Brasil)", "pt-BR/index.html", f"{SITE}/pt-BR/"),
]

SKILLS = [
    ("comment-mining", "content",
     {"en": "Comment Mining and Viral Topic Distillation",
      "zh-Hant": "留言挖礦與爆款選題蒸餾",
      "id": "Penambangan Komentar dan Distilasi Topik Viral",
      "ja": "コメント採掘とバズる題材の抽出",
      "pt-BR": "Mineração de Comentários e Destilação de Temas Virais"},
     {"en": "Mine comments for buyer intent, pain points and viral topic ideas.",
      "zh-Hant": "從貼文與影片留言挖出購買意圖、痛點與爆款選題。",
      "id": "Menggali niat beli, titik nyeri, dan ide topik viral dari komentar.",
      "ja": "コメントから購買意図、課題、バズる題材のアイデアを掘り出す。",
      "pt-BR": "Extrair intenção de compra, dores e ideias de temas virais a partir de comentários."}),
    ("content-repurpose", "content",
     {"en": "One Source to Multi-Platform Drafts",
      "zh-Hant": "一份素材改寫多平台草稿",
      "id": "Satu Sumber menjadi Draf Multiplatform",
      "ja": "1 つの素材を複数プラットフォーム向け下書きに",
      "pt-BR": "Uma Fonte para Rascunhos Multiplataforma"},
     {"en": "Turn one source into Threads, Shorts, newsletter and other platform drafts.",
      "zh-Hant": "把一份素材改寫成 Threads、Shorts、方格子、電子報等平台草稿。",
      "id": "Mengubah satu sumber menjadi draf Threads, Shorts, buletin, dan platform lain.",
      "ja": "1 つの素材を Threads、Shorts、ニュースレターなど各プラットフォーム向け下書きにする。",
      "pt-BR": "Transformar uma fonte em rascunhos para Threads, Shorts, newsletter e outras plataformas."}),
    ("voice-article-writing", "content",
     {"en": "Writing Long-Form Articles in the Author's Own Voice",
      "zh-Hant": "用作者本人的語氣寫長文",
      "id": "Menulis Artikel Panjang dengan Suara Penulis Sendiri",
      "ja": "著者本人の声で長文を書く",
      "pt-BR": "Escrever Artigos Longos na Voz do Próprio Autor"},
     {"en": "Draft long-form articles in the author's own voice from real notes, without inventing facts.",
      "zh-Hant": "依作者本人語氣，從真實筆記寫長文，不編造事實。",
      "id": "Menyusun artikel panjang dengan suara penulis sendiri dari catatan nyata, tanpa mengarang fakta.",
      "ja": "実際のメモから著者本人の声で長文を書き、事実を捏造しない。",
      "pt-BR": "Redigir artigos longos na voz do autor a partir de notas reais, sem inventar fatos."}),
    ("editorial-infographic-cards", "content",
     {"en": "Editorial Infographic Cards",
      "zh-Hant": "報紙雜誌風雙欄圖解卡",
      "id": "Kartu Infografis Gaya Editorial",
      "ja": "新聞・雑誌風インフォグラフィックカード",
      "pt-BR": "Cartões Infográficos Editoriais"},
     {"en": "Make 4:5 editorial infographic cards locally at no cost.",
      "zh-Hant": "本機零成本產出 4:5 報紙雜誌風雙欄圖解卡。",
      "id": "Membuat kartu infografis editorial 4:5 secara lokal tanpa biaya.",
      "ja": "4:5 の編集風インフォグラフィックカードをローカルで無料作成する。",
      "pt-BR": "Produzir cartões infográficos editoriais 4:5 localmente, sem custo."}),
    ("seo-content-audit", "content",
     {"en": "SEO Audit for Content Sites",
      "zh-Hant": "SEO 內容站審查",
      "id": "Audit SEO Situs Konten",
      "ja": "コンテンツサイトの SEO 監査",
      "pt-BR": "Auditoria de SEO para Sites de Conteúdo"},
     {"en": "SEO audit and weekly improvement notes for content and affiliate sites.",
      "zh-Hant": "內容與聯盟網站的 SEO 審查與每週改善建議。",
      "id": "Audit SEO dan catatan perbaikan mingguan untuk situs konten dan afiliasi.",
      "ja": "コンテンツサイトとアフィリエイトサイトの SEO 監査と週次の改善提案。",
      "pt-BR": "Auditoria de SEO e notas semanais de melhoria para sites de conteúdo e afiliados."}),
    ("social-publisher", "content",
     {"en": "Multi-Platform Scheduled Posting",
      "zh-Hant": "多平台排程發文",
      "id": "Penjadwalan Unggahan Multiplatform",
      "ja": "複数プラットフォーム予約投稿",
      "pt-BR": "Publicação Agendada Multiplataforma"},
     {"en": "Schedule or publish posts via SocialClaw and check delivery.",
      "zh-Hant": "透過 SocialClaw 排程或發布多平台貼文，並查詢發送狀態。",
      "id": "Menjadwalkan atau menerbitkan unggahan lewat SocialClaw dan memeriksa status kiriman.",
      "ja": "SocialClaw で投稿を予約または公開し、配信状況を確認する。",
      "pt-BR": "Agendar ou publicar posts via SocialClaw e conferir a entrega."}),
    ("aeo-site-audit", "content",
     {"en": "SEO + AEO Site Audit",
      "zh-Hant": "SEO 加 AEO 網站健檢",
      "id": "Audit Situs SEO + AEO",
      "ja": "SEO + AEO サイト診断",
      "pt-BR": "Auditoria de Site SEO + AEO"},
     {"en": "SEO audit plus AI search visibility testing, with a ranked fix list.",
      "zh-Hant": "SEO 健檢加上 AI 搜尋能見度實測，並排出改善優先順序。",
      "id": "Audit SEO plus uji visibilitas pencarian AI, dengan daftar perbaikan berperingkat.",
      "ja": "SEO 診断に加え、AI 検索での露出を試し、改善の優先順位を付ける。",
      "pt-BR": "Auditoria de SEO mais teste de visibilidade em busca por IA, com lista de correções ranqueada."}),
    ("bilingual-1plus1-resource-card", "content",
     {"en": "Bilingual 1+1 Resource Card",
      "zh-Hant": "雙語易翻譯 1+1 免費資源圖卡",
      "id": "Kartu Sumber Daya 1+1 Dwibahasa",
      "ja": "二言語 1+1 無料リソースカード",
      "pt-BR": "Cartão Bilíngue 1+1 de Recurso"},
     {"en": "Make a high-contrast 4:5 card pairing a mainstream and a hidden-gem free site.",
      "zh-Hant": "把主流與冷門寶藏免費網站做成高對比 4:5 圖卡，方便各國讀者翻譯。",
      "id": "Membuat kartu 4:5 berkontras tinggi yang memasangkan situs gratis arus utama dan permata tersembunyi.",
      "ja": "定番サイトと隠れた名サイトを組み合わせた高コントラストの 4:5 カードを作る。",
      "pt-BR": "Criar um cartão 4:5 de alto contraste que combina um site gratuito conhecido e uma joia escondida."}),
    ("pseudo-r2v-face-lock", "video",
     {"en": "Pseudo-R2V Face-Lock Character Video",
      "zh-Hant": "擬 R2V 角色鎖臉生片",
      "id": "Video Karakter Kunci Wajah Pseudo-R2V",
      "ja": "擬似 R2V 顔固定キャラクター動画",
      "pt-BR": "Vídeo de Personagem com Trava de Rosto Pseudo-R2V"},
     {"en": "Keep an AI character's face consistent across video shots with a multi-angle sheet.",
      "zh-Hant": "用多角度角色設定表，讓 AI 角色影片跨鏡頭保持臉部一致。",
      "id": "Menjaga wajah karakter AI tetap konsisten antar shot dengan lembar multi-sudut.",
      "ja": "多角度のキャラクター設定表で、AI キャラクターの顔をショット間で一貫させる。",
      "pt-BR": "Manter o rosto de um personagem de IA consistente entre os planos com uma folha de vários ângulos."}),
    ("video-director-kit", "video",
     {"en": "Short-Form Video Director Kit",
      "zh-Hant": "短片導演工具包",
      "id": "Kit Sutradara Video Pendek",
      "ja": "短尺動画ディレクターキット",
      "pt-BR": "Kit de Direção de Vídeo Curto"},
     {"en": "Short-form planning, storyboards, hooks, thumbnails and edit lists.",
      "zh-Hant": "短片企劃、分鏡、開頭鉤子、縮圖與剪輯清單。",
      "id": "Perencanaan video pendek, storyboard, hook, thumbnail, dan daftar sunting.",
      "ja": "短尺の企画、絵コンテ、フック、サムネイル、編集リスト。",
      "pt-BR": "Planejamento de vídeo curto, storyboards, ganchos, miniaturas e listas de edição."}),
    ("ai-video-storyboard-first", "video",
     {"en": "AI Video Storyboard-First",
      "zh-Hant": "AI 影片先做分鏡",
      "id": "Video AI: Storyboard Dulu",
      "ja": "AI 動画は先に絵コンテ",
      "pt-BR": "Vídeo com IA: Storyboard Primeiro"},
     {"en": "Plan a 3×3 storyboard before spending video quota, and do not rerun without approval.",
      "zh-Hant": "消耗影片額度前先做 3×3 分鏡、鎖住連貫性，未經同意不重跑。",
      "id": "Merencanakan storyboard 3×3 sebelum memakai kuota video, dan tidak mengulang tanpa persetujuan.",
      "ja": "動画枠を使う前に 3×3 の絵コンテを作り、承認なしに再実行しない。",
      "pt-BR": "Planejar um storyboard 3×3 antes de gastar cota de vídeo e não reexecutar sem aprovação."}),
    ("tts-audio-qc", "video",
     {"en": "TTS and Narration Audio QC",
      "zh-Hant": "TTS 與旁白音訊品管",
      "id": "QC Audio TTS dan Narasi",
      "ja": "TTS とナレーション音声 QC",
      "pt-BR": "QC de Áudio TTS e Narração"},
     {"en": "Check TTS and narration audio for pops, pitch, loudness, subtitle timing and pronunciation.",
      "zh-Hant": "檢查 TTS 與旁白音檔的爆音、音高、響度、字幕時間與讀音。",
      "id": "Memeriksa audio TTS dan narasi untuk letupan, nada, kenyaringan, waktu subtitle, dan pelafalan.",
      "ja": "TTS とナレーション音声のポップノイズ、音高、ラウドネス、字幕タイミング、読みを確認する。",
      "pt-BR": "Conferir áudio de TTS e narração quanto a estalos, tom, volume, tempo das legendas e pronúncia."}),
    ("niche-market-research", "research",
     {"en": "Niche Market and Competitor Research",
      "zh-Hant": "利基市場與競品研究",
      "id": "Riset Pasar Niche dan Pesaing",
      "ja": "ニッチ市場と競合調査",
      "pt-BR": "Pesquisa de Nicho e Concorrentes"},
     {"en": "Sourced niche and competitor research with a go/no-go brief.",
      "zh-Hant": "有來源的利基市場與競品研究，產出做或不做的簡報。",
      "id": "Riset niche dan pesaing yang bersumber, dengan brief go/no-go.",
      "ja": "出典付きのニッチ・競合調査と go/no-go ブリーフ。",
      "pt-BR": "Pesquisa de nicho e concorrentes com fontes e um brief de go/no-go."}),
    ("idea-validation", "research",
     {"en": "Idea Validation",
      "zh-Hant": "點子驗證",
      "id": "Validasi Ide",
      "ja": "アイデア検証",
      "pt-BR": "Validação de Ideia"},
     {"en": "Go/no-go diagnosis, current-state check and ICE ranking for new ideas.",
      "zh-Hant": "新點子的做或不做診斷、現況健檢與 ICE 排名。",
      "id": "Diagnosis go/no-go, pemeriksaan kondisi saat ini, dan peringkat ICE untuk ide baru.",
      "ja": "新しいアイデアの go/no-go 診断、現状確認、ICE ランキング。",
      "pt-BR": "Diagnóstico go/no-go, checagem do estado atual e ranking ICE para ideias novas."}),
    ("deep-fact-research", "research",
     {"en": "Evidence-First Research and Briefing",
      "zh-Hant": "證據優先研究與情報整理",
      "id": "Riset dan Briefing yang Mengutamakan Bukti",
      "ja": "証拠優先の調査とブリーフィング",
      "pt-BR": "Pesquisa e Briefing com Evidência em Primeiro Lugar"},
     {"en": "Sourced and dated fact-checks and cross-platform mention digests; read-only.",
      "zh-Hant": "附來源與日期的查證、跨平台提及摘要，只讀不發。",
      "id": "Pemeriksaan fakta bersumber dan bertanggal serta ringkasan sebutan lintas platform; hanya membaca.",
      "ja": "出典と日付付きの事実確認と、横断的な言及ダイジェスト。読み取り専用。",
      "pt-BR": "Checagens de fatos com fonte e data e resumos de menções entre plataformas; somente leitura."}),
    ("product-launch-critic", "research",
     {"en": "Digital Product Planning and Sales Page Critique",
      "zh-Hant": "數位商品企劃與銷售頁評論",
      "id": "Perencanaan Produk Digital dan Kritik Halaman Penjualan",
      "ja": "デジタル商品企画と販売ページ批評",
      "pt-BR": "Planejamento de Produto Digital e Crítica da Página de Vendas"},
     {"en": "Extract SOPs, stress-test product ideas, and critique sales pages as a first-time buyer.",
      "zh-Hant": "拆解專家流程、壓力測試產品點子、以首次買家角度評論銷售頁。",
      "id": "Mengekstrak SOP, menguji ide produk, dan mengkritik halaman penjualan sebagai pembeli pertama.",
      "ja": "専門家の手順から SOP を抽出し、商品アイデアを試し、初回購入者の目で販売ページを批評する。",
      "pt-BR": "Extrair SOPs, testar ideias de produto e criticar páginas de venda como um comprador de primeira viagem."}),
    ("gemini-toolkit", "tools",
     {"en": "Gemini Toolkit",
      "zh-Hant": "Gemini 工具組",
      "id": "Toolkit Gemini",
      "ja": "Gemini ツールキット",
      "pt-BR": "Kit de Ferramentas Gemini"},
     {"en": "Cost-aware use of the Google and Gemini family of tools.",
      "zh-Hant": "Google 與 Gemini 系列工具的省錢使用方式。",
      "id": "Penggunaan hemat biaya keluarga alat Google dan Gemini.",
      "ja": "Google と Gemini ファミリーツールのコストを意識した使い方。",
      "pt-BR": "Uso consciente de custo da família de ferramentas Google e Gemini."}),
    ("self-verify", "tools",
     {"en": "Self-Verify",
      "zh-Hant": "做完自己先檢查",
      "id": "Verifikasi Sendiri",
      "ja": "完了前に自分で確認する",
      "pt-BR": "Autoverificação"},
     {"en": "Run real checks with evidence before reporting done, with project principle templates.",
      "zh-Hant": "回報完成前實際驗收並附證據，附專案原則範本。",
      "id": "Menjalankan pemeriksaan nyata beserta bukti sebelum melaporkan selesai, dengan templat prinsip proyek.",
      "ja": "完了報告の前に証拠付きの実チェックを行い、プロジェクト原則の雛形を添える。",
      "pt-BR": "Rodar checagens reais com evidência antes de declarar concluído, com modelos de princípios do projeto."}),
    ("design-md", "tools",
     {"en": "Write and Follow a DESIGN.md Design System",
      "zh-Hant": "寫出並遵守 DESIGN.md 設計規範",
      "id": "Menulis dan Mengikuti Sistem Desain DESIGN.md",
      "ja": "DESIGN.md デザインシステムを書いて守る",
      "pt-BR": "Escrever e Seguir um Sistema de Design DESIGN.md"},
     {"en": "Write, check and follow DESIGN.md design tokens so a site keeps one visual style.",
      "zh-Hant": "依 DESIGN.md 規格寫、檢查並遵守設計 token，讓網站改版風格不跑掉。",
      "id": "Menulis, memeriksa, dan mengikuti token desain DESIGN.md agar situs menjaga satu gaya visual.",
      "ja": "DESIGN.md のデザイントークンを書き、確認し、守り、サイトの見た目を揃える。",
      "pt-BR": "Escrever, conferir e seguir os tokens de design do DESIGN.md para o site manter um único estilo visual."}),
    ("skill-router", "tools",
     {"en": "Check the Skill Index First",
      "zh-Hant": "先查技能總表，再用對的技能",
      "id": "Periksa Indeks Skill Terlebih Dahulu",
      "ja": "まずスキル索引を確認する",
      "pt-BR": "Consulte Primeiro o Índice de Skills"},
     {"en": "Check a skill index at the start of a task and use a matching installed skill.",
      "zh-Hant": "任務開始先對照技能總表，找出已安裝但不在目前清單裡的合適技能。",
      "id": "Memeriksa indeks skill di awal tugas dan memakai skill terpasang yang cocok.",
      "ja": "作業開始時にスキル索引を確認し、合うインストール済みスキルを使う。",
      "pt-BR": "Consultar um índice de skills no início da tarefa e usar uma skill instalada correspondente."}),
    ("line-workers-ai-bot", "tools",
     {"en": "LINE Bot Template on Cloudflare Workers AI",
      "zh-Hant": "LINE × Cloudflare Workers AI 機器人範本",
      "id": "Templat Bot LINE di Cloudflare Workers AI",
      "ja": "Cloudflare Workers AI 上の LINE ボット雛形",
      "pt-BR": "Modelo de Bot do LINE no Cloudflare Workers AI"},
     {"en": "Low-token LINE webhook: group replies only when addressed, memory, vision, voice, live FX/stock/news.",
      "zh-Hant": "省 token 的 LINE webhook：群組被叫到才回覆、短期記憶、看圖、語音、即時匯率／股價／新聞。",
      "id": "Webhook LINE hemat token: membalas di grup hanya jika dipanggil, memori, visi, suara, kurs/saham/berita langsung.",
      "ja": "トークン節約型 LINE webhook。グループでは呼ばれたときだけ返信し、記憶、画像、音声、為替／株価／ニュースに対応。",
      "pt-BR": "Webhook do LINE com baixo uso de tokens: responde em grupos só quando chamado, com memória, visão, voz e câmbio/ações/notícias ao vivo."}),
    ("garment-line-balancing", "factory",
     {"en": "Sewing Line Balancing and Hourly Output",
      "zh-Hant": "車縫產線平衡與小時產量效率",
      "id": "Penyeimbangan Lini Jahit dan Output per Jam",
      "ja": "縫製ラインバランシングと時間当たり生産",
      "pt-BR": "Balanceamento da Linha de Costura e Produção por Hora"},
     {"en": "Takt, bottleneck, balancing rate, Pitch diagram, SAM and hourly efficiency.",
      "zh-Hant": "節拍、瓶頸、平衡率、Pitch 圖、SAM 與小時效率看板。",
      "id": "Takt, bottleneck, tingkat keseimbangan, diagram Pitch, SAM, dan efisiensi per jam.",
      "ja": "タクト、ボトルネック、バランス率、Pitch 図、SAM、時間当たり効率。",
      "pt-BR": "Takt, gargalo, taxa de balanceamento, diagrama Pitch, SAM e eficiência por hora."}),
    ("garment-aql-inspection", "factory",
     {"en": "AQL Finished-Goods Inspection",
      "zh-Hant": "AQL 成品抽檢",
      "id": "Inspeksi Barang Jadi AQL",
      "ja": "AQL 完成品抜取検査",
      "pt-BR": "Inspeção AQL de Produto Acabado"},
     {"en": "ANSI/ASQ Z1.4 normal single sampling: sample size, Ac/Re and PASS/FAIL.",
      "zh-Hant": "ANSI/ASQ Z1.4 正常一次抽樣：樣本數、Ac/Re 與 PASS/FAIL 判定。",
      "id": "Sampling tunggal normal ANSI/ASQ Z1.4: ukuran sampel, Ac/Re, dan PASS/FAIL.",
      "ja": "ANSI/ASQ Z1.4 通常一回抜取：サンプル数、Ac/Re、PASS/FAIL。",
      "pt-BR": "Amostragem simples normal ANSI/ASQ Z1.4: tamanho da amostra, Ac/Re e PASS/FAIL."}),
    ("garment-fabric-inventory", "factory",
     {"en": "Fabric Roll and Trims Inventory",
      "zh-Hant": "布捲與輔料盤點及 QR 標籤",
      "id": "Inventaris Gulungan Kain dan Aksesori",
      "ja": "反物と副資材の棚卸",
      "pt-BR": "Inventário de Rolos de Tecido e Aviamentos"},
     {"en": "Fabric-roll and trims inventory, yards-meters conversion and QR labels.",
      "zh-Hant": "布捲與輔料盤點、碼與公尺換算、QR 標籤。",
      "id": "Inventaris gulungan kain dan aksesori, konversi yard-meter, dan label QR.",
      "ja": "反物と副資材の棚卸、ヤードとメートルの換算、QR ラベル。",
      "pt-BR": "Inventário de rolos de tecido e aviamentos, conversão jardas-metros e etiquetas QR."}),
    ("zh-id-factory-translate", "factory",
     {"en": "Chinese and Bahasa Indonesia Factory Translation",
      "zh-Hant": "中文與印尼文工廠訊息翻譯",
      "id": "Terjemahan Pesan Pabrik Mandarin dan Bahasa Indonesia",
      "ja": "中国語とインドネシア語の工場メッセージ翻訳",
      "pt-BR": "Tradução de Mensagens de Fábrica em Chinês e Bahasa Indonesia"},
     {"en": "Chinese and Bahasa Indonesia translation for the garment-factory floor.",
      "zh-Hant": "成衣工廠現場的中文與印尼文訊息互譯。",
      "id": "Terjemahan Mandarin dan Bahasa Indonesia untuk lantai pabrik garmen.",
      "ja": "縫製工場現場向けの中国語とインドネシア語の相互翻訳。",
      "pt-BR": "Tradução entre chinês e Bahasa Indonesia para o chão de fábrica de confecção."}),
    ("bot-onboarding-guardrails", "assistants",
     {"en": "Bot Onboarding and Low-Token Guardrails",
      "zh-Hant": "新助理入職與省額度把關",
      "id": "Onboarding Bot dan Pengaman Token Rendah",
      "ja": "ボット導入と低トークンのガードレール",
      "pt-BR": "Integração de Bot e Travas de Baixo Consumo de Tokens"},
     {"en": "Set up a new assistant in four stages, stay quiet on no-change runs, and report in four lines.",
      "zh-Hant": "依四階段設定新助理，沒變化就安靜結束，四行回報。",
      "id": "Menyiapkan asisten baru dalam empat tahap, diam jika tidak ada perubahan, dan melapor dalam empat baris.",
      "ja": "新しいアシスタントを 4 段階で設定し、変化がなければ静かに終え、4 行で報告する。",
      "pt-BR": "Configurar um novo assistente em quatro etapas, ficar em silêncio quando nada muda e relatar em quatro linhas."}),
    ("free-resources-1plus1-site", "sites",
     {"en": "Free Resources 1+1 Static Site",
      "zh-Hant": "免費資源 1+1 靜態網站",
      "id": "Situs Statis Sumber Daya Gratis 1+1",
      "ja": "無料リソース 1+1 静的サイト",
      "pt-BR": "Site Estático de Recursos Gratuitos 1+1"},
     {"en": "Generate a bilingual GitHub Pages free-resource library with search and filters.",
      "zh-Hant": "用純 Python 產生 GitHub Pages 雙語免費資源庫，附搜尋與篩選。",
      "id": "Menghasilkan pustaka sumber daya gratis GitHub Pages dwibahasa dengan pencarian dan filter.",
      "ja": "検索とフィルター付きの二言語 GitHub Pages 無料リソース庫を生成する。",
      "pt-BR": "Gerar uma biblioteca bilíngue de recursos gratuitos no GitHub Pages com busca e filtros."}),
]

UI = {
    "en": {
        "html_lang": "en",
        "title": "AI Tools and Open-Source Skills | 27 skills and 200 free AI bots",
        "desc": "27 open-source AI skills, plus a five-day series of 200 free AI bots.",
        "brand": "AI Tools and Open-Source Skills",
        "nav_skills": "27 open-source skills",
        "nav_series": "200 free AI bots",
        "nav_articles": "Tech columns",
        "kicker": "Free · Open source · Ready to use",
        "h1": "AI Tools and Open-Source Skills",
        "lead": "Two kinds of takeaway live here: 27 open-source skills for AI assistants, and the five-day series 200 Free AI Bots. Each item has a source link; pick what you will actually use.",
        "series_h": "200 Free AI Bots | Five-day series",
        "series_p": "Forty tools a day, grouped into personal productivity, content, sites and monetization, research and data, and teams and development. All five days are live, 200 free tools in total.",
        "live": "Live",
        "days": [
            ("Day 1 | Personal productivity, inbox, calendar and daily automation", "en/200-ai-bots/day1.html"),
            ("Day 2 | Content, short video, social growth and marketing", "en/200-ai-bots/day2.html"),
            ("Day 3 | Site building, SEO and AI search, digital-product monetization", "en/200-ai-bots/day3.html"),
            ("Day 4 | Business research, finance and data analysis", "en/200-ai-bots/day4.html"),
            ("Day 5 | Team collaboration, software development and open-source AI agents", "en/200-ai-bots/day5.html"),
        ],
        "articles_h": "Tech columns",
        "articles": [
            ("A 1,000× cost gap: how AI short dramas are rewriting the film and TV business", "en/ai-short-drama-2026/", "New article"),
            ("The foldable iPhone lost to one person and a lobster: Taiwan's top 10 tech stories of 2026", "en/tech-2026/top10.html", "New article"),
        ],
        "skills_h": "27 open-source AI skills",
        "skills_p": "They use the <code>SKILL.md</code> format and can go into Claude, Cursor, Codex and other tools that support it. All of them are published under the MIT license in the <a href=\"https://github.com/debbyyuan0715/agent-skills\" target=\"_blank\" rel=\"noopener\">GitHub repository</a>. Skill files stay in Traditional Chinese and English so those tools keep working.",
        "cats": {
            "content": "Content", "video": "Video", "research": "Research",
            "tools": "Tools", "factory": "Garment factory", "assistants": "Assistants", "sites": "Sites",
        },
        "cta_h": "Garment-floor tools",
        "cta_p": "Free online tools cover line balancing, AQL inspection verdicts and fabric inventory. A paid Excel template is available if you need an offline, ready-to-hand-over trilingual report.",
        "cta_free": "Free garment-floor tools",
        "cta_paid": "Trilingual AQL inspection Excel (US$9)",
        "related": "Related links",
        "repo": "agent-skills open-source repository",
        "floor": "Garment-floor tools (free)",
        "langs_label": "Languages",
        "note_articles": "The five-day bot series and the two tech columns are available in the same five languages as this catalog.",
        "prefix": "",
        "home": "/agent-skills/",
    },
    "zh-Hant": {
        "html_lang": "zh-Hant",
        "title": "AI 工具與開源技能站｜27 個開源技能與 200 個免費 AI 機器人",
        "desc": "27 個開源 AI 技能，以及 200 個免費 AI 機器人五日系列，Day 1 到 Day 5 全部上線。",
        "brand": "AI 工具與開源技能站",
        "nav_skills": "27 個開源技能",
        "nav_series": "200 個免費 AI 機器人",
        "nav_articles": "科技話題專欄",
        "kicker": "免費・開源・可直接使用",
        "h1": "AI 工具與開源技能站",
        "lead": "這裡整理兩類可以直接拿走的東西：27 個給 AI 助理使用的開源技能，以及《200 個免費 AI 機器人》五日系列。每一項都附來源連結，挑真正用得到的就好。",
        "series_h": "200 個免費 AI 機器人｜五日系列",
        "series_p": "每天 40 個，分成個人效率、內容創作、網站與變現、研究與數據、團隊與開發五個主題。五天全部上線，共 200 個免費工具。",
        "live": "已上線",
        "days": [
            ("Day 1｜個人效率、收件匣、行程與日常自動化", "../200-ai-bots/day1.html"),
            ("Day 2｜內容創作、短影音、社群成長與行銷", "../200-ai-bots/day2.html"),
            ("Day 3｜網站建置、SEO 與 AI 搜尋、數位產品變現", "../200-ai-bots/day3.html"),
            ("Day 4｜商業研究、財務與數據分析", "../200-ai-bots/day4.html"),
            ("Day 5｜團隊協作、程式開發與開源 AI Agent 生態", "../200-ai-bots/day5.html"),
        ],
        "articles_h": "科技話題專欄",
        "articles": [
            ("1000 倍成本差：AI 短劇正在改寫全球影視業的真相與數據全解析", "../ai-short-drama-2026/", "新文章"),
            ("摺疊 iPhone 輸給一個人和一隻龍蝦：2026 台灣年度十大科技話題全盤點", "../tech-2026/top10.html", "新文章"),
        ],
        "skills_h": "27 個開源 AI 技能",
        "skills_p": "採用 <code>SKILL.md</code> 格式，可放進 Claude、Cursor、Codex 等支援此格式的工具。全部以 MIT 授權公開在 <a href=\"https://github.com/debbyyuan0715/agent-skills\" target=\"_blank\" rel=\"noopener\">GitHub 倉庫</a>。技能檔本身維持繁體中文搭配英文，方便這些工具繼續載入。",
        "cats": {
            "content": "內容創作", "video": "影像創作", "research": "研究與驗證",
            "tools": "工具", "factory": "成衣工廠", "assistants": "助理管理", "sites": "網站",
        },
        "cta_h": "成衣現場工具",
        "cta_p": "免費線上工具可做產線平衡、AQL 抽檢判定與布料盤點。若需要可離線填寫、直接交付的三語 Excel 報表，另有付費範本。",
        "cta_free": "免費成衣現場工具",
        "cta_paid": "三語 AQL 抽檢報表 Excel（US$9）",
        "related": "相關連結",
        "repo": "agent-skills 開源倉庫",
        "floor": "成衣現場工具（免費）",
        "langs_label": "語言",
        "note_articles": "五日機器人系列與兩篇科技專欄提供與本目錄相同的五種語言。",
        "prefix": "../",
        "home": "/agent-skills/zh-Hant/",
    },
    "id": {
        "html_lang": "id",
        "title": "Alat AI dan Skill Sumber Terbuka | 27 skill dan 200 bot AI gratis",
        "desc": "27 skill AI sumber terbuka, plus seri lima hari berisi 200 bot AI gratis.",
        "brand": "Alat AI dan Skill Sumber Terbuka",
        "nav_skills": "27 skill sumber terbuka",
        "nav_series": "200 bot AI gratis",
        "nav_articles": "Kolom teknologi",
        "kicker": "Gratis · Sumber terbuka · Siap dipakai",
        "h1": "Alat AI dan Skill Sumber Terbuka",
        "lead": "Ada dua jenis bahan yang bisa langsung diambil: 27 skill sumber terbuka untuk asisten AI, dan seri lima hari 200 Bot AI Gratis. Setiap item punya tautan sumber; pilih yang benar-benar akan Anda pakai.",
        "series_h": "200 Bot AI Gratis | Seri lima hari",
        "series_p": "Empat puluh alat per hari, dikelompokkan menjadi produktivitas pribadi, konten, situs dan monetisasi, riset dan data, serta tim dan pengembangan. Kelima hari sudah tayang, total 200 alat gratis.",
        "live": "Tayang",
        "days": [
            ("Hari 1 | Produktivitas pribadi, kotak masuk, kalender, dan otomatisasi harian", "200-ai-bots/day1.html"),
            ("Hari 2 | Konten, video pendek, pertumbuhan sosial, dan pemasaran", "200-ai-bots/day2.html"),
            ("Hari 3 | Pembangunan situs, SEO dan pencarian AI, monetisasi produk digital", "200-ai-bots/day3.html"),
            ("Hari 4 | Riset bisnis, keuangan, dan analisis data", "200-ai-bots/day4.html"),
            ("Hari 5 | Kolaborasi tim, pengembangan perangkat lunak, dan agen AI sumber terbuka", "200-ai-bots/day5.html"),
        ],
        "articles_h": "Kolom teknologi",
        "articles": [
            ("Selisih biaya 1.000 kali: bagaimana drama pendek AI menulis ulang industri film dan TV", "ai-short-drama-2026/", "Artikel baru"),
            ("iPhone lipat kalah dari satu orang dan seekor lobster: 10 topik teknologi Taiwan 2026", "tech-2026/top10.html", "Artikel baru"),
        ],
        "skills_h": "27 skill AI sumber terbuka",
        "skills_p": "Skill memakai format <code>SKILL.md</code> dan bisa dimasukkan ke Claude, Cursor, Codex, serta alat lain yang mendukungnya. Semuanya diterbitkan dengan lisensi MIT di <a href=\"https://github.com/debbyyuan0715/agent-skills\" target=\"_blank\" rel=\"noopener\">repositori GitHub</a>. Berkas skill tetap dalam bahasa Mandarin Tradisional dan Inggris agar alat itu tetap berjalan.",
        "cats": {
            "content": "Konten", "video": "Video", "research": "Riset",
            "tools": "Alat", "factory": "Pabrik garmen", "assistants": "Asisten", "sites": "Situs",
        },
        "cta_h": "Alat lantai pabrik garmen",
        "cta_p": "Alat daring gratis mencakup penyeimbangan lini, putusan inspeksi AQL, dan inventaris kain. Templat Excel berbayar tersedia jika Anda membutuhkan laporan tiga bahasa yang bisa diisi luring dan langsung diserahkan.",
        "cta_free": "Alat lantai pabrik garmen gratis",
        "cta_paid": "Excel inspeksi AQL tiga bahasa (US$9)",
        "related": "Tautan terkait",
        "repo": "Repositori sumber terbuka agent-skills",
        "floor": "Alat lantai pabrik garmen (gratis)",
        "langs_label": "Bahasa",
        "note_articles": "Seri bot lima hari dan dua kolom teknologi tersedia dalam lima bahasa yang sama dengan katalog ini.",
        "prefix": "../",
        "home": "/agent-skills/id/",
    },
    "ja": {
        "html_lang": "ja",
        "title": "AI ツールとオープンソーススキル｜27 件のスキルと 200 の無料 AI ボット",
        "desc": "27 件のオープンソース AI スキルと、200 の無料 AI ボットの 5 日シリーズ。",
        "brand": "AI ツールとオープンソーススキル",
        "nav_skills": "27 件のオープンソーススキル",
        "nav_series": "200 の無料 AI ボット",
        "nav_articles": "テックコラム",
        "kicker": "無料・オープンソース・すぐ使える",
        "h1": "AI ツールとオープンソーススキル",
        "lead": "ここにはすぐ持ち帰れるものが 2 種類あります。AI アシスタント向けのオープンソーススキル 27 件と、『200 の無料 AI ボット』5 日シリーズです。どれにも出典リンクがあります。本当に使うものだけ選んでください。",
        "series_h": "200 の無料 AI ボット｜5 日シリーズ",
        "series_p": "1 日 40 件。個人の生産性、コンテンツ、サイトと収益化、調査とデータ、チームと開発の 5 テーマです。5 日分すべて公開済みで、無料ツールは合計 200 件です。",
        "live": "公開中",
        "days": [
            ("Day 1｜個人の生産性、受信箱、予定、日常の自動化", "200-ai-bots/day1.html"),
            ("Day 2｜コンテンツ、短尺動画、SNS 成長、マーケティング", "200-ai-bots/day2.html"),
            ("Day 3｜サイト構築、SEO と AI 検索、デジタル商品の収益化", "200-ai-bots/day3.html"),
            ("Day 4｜ビジネス調査、財務、データ分析", "200-ai-bots/day4.html"),
            ("Day 5｜チーム協働、ソフトウェア開発、オープンソース AI エージェント", "200-ai-bots/day5.html"),
        ],
        "articles_h": "テックコラム",
        "articles": [
            ("1,000 倍のコスト差：AI ショートドラマが世界の映像産業をどう書き換えているか", "ai-short-drama-2026/", "新着記事"),
            ("折りたたみ iPhone は一人と一匹のロブスターに負けた：2026 年台湾のテック話題トップ 10", "tech-2026/top10.html", "新着記事"),
        ],
        "skills_h": "27 件のオープンソース AI スキル",
        "skills_p": "<code>SKILL.md</code> 形式で、Claude、Cursor、Codex などこの形式に対応したツールに入れられます。すべて MIT ライセンスで <a href=\"https://github.com/debbyyuan0715/agent-skills\" target=\"_blank\" rel=\"noopener\">GitHub リポジトリ</a>に公開しています。スキル本体は、それらのツールが読み込み続けられるよう繁体字中国語と英語のままです。",
        "cats": {
            "content": "コンテンツ", "video": "映像", "research": "調査",
            "tools": "ツール", "factory": "縫製工場", "assistants": "アシスタント", "sites": "サイト",
        },
        "cta_h": "縫製現場ツール",
        "cta_p": "無料のオンラインツールで、ラインバランシング、AQL 検査判定、生地棚卸ができます。オフラインで記入してそのまま渡せる三言語 Excel レポートが必要なら、有料テンプレートもあります。",
        "cta_free": "無料の縫製現場ツール",
        "cta_paid": "三言語 AQL 検査 Excel（US$9）",
        "related": "関連リンク",
        "repo": "agent-skills オープンソースリポジトリ",
        "floor": "縫製現場ツール（無料）",
        "langs_label": "言語",
        "note_articles": "5 日のボットシリーズと 2 本のテックコラムも、このカタログと同じ 5 言語で用意しています。",
        "prefix": "../",
        "home": "/agent-skills/ja/",
    },
    "pt-BR": {
        "html_lang": "pt-BR",
        "title": "Ferramentas de IA e Skills de Código Aberto | 27 skills e 200 bots de IA gratuitos",
        "desc": "27 skills de IA de código aberto, além de uma série de cinco dias com 200 bots de IA gratuitos.",
        "brand": "Ferramentas de IA e Skills de Código Aberto",
        "nav_skills": "27 skills de código aberto",
        "nav_series": "200 bots de IA gratuitos",
        "nav_articles": "Colunas de tecnologia",
        "kicker": "Grátis · Código aberto · Pronto para usar",
        "h1": "Ferramentas de IA e Skills de Código Aberto",
        "lead": "Há dois tipos de material para levar daqui: 27 skills de código aberto para assistentes de IA e a série de cinco dias 200 Bots de IA Gratuitos. Cada item tem um link de origem; escolha o que você realmente vai usar.",
        "series_h": "200 Bots de IA Gratuitos | Série de cinco dias",
        "series_p": "Quarenta ferramentas por dia, agrupadas em produtividade pessoal, conteúdo, sites e monetização, pesquisa e dados, e equipes e desenvolvimento. Os cinco dias estão no ar, 200 ferramentas gratuitas no total.",
        "live": "No ar",
        "days": [
            ("Dia 1 | Produtividade pessoal, caixa de entrada, agenda e automação do dia a dia", "200-ai-bots/day1.html"),
            ("Dia 2 | Conteúdo, vídeo curto, crescimento social e marketing", "200-ai-bots/day2.html"),
            ("Dia 3 | Criação de sites, SEO e busca por IA, monetização de produtos digitais", "200-ai-bots/day3.html"),
            ("Dia 4 | Pesquisa de negócios, finanças e análise de dados", "200-ai-bots/day4.html"),
            ("Dia 5 | Colaboração em equipe, desenvolvimento de software e agentes de IA de código aberto", "200-ai-bots/day5.html"),
        ],
        "articles_h": "Colunas de tecnologia",
        "articles": [
            ("Uma diferença de custo de 1.000 vezes: como os dramas curtos com IA estão reescrevendo o cinema e a TV", "ai-short-drama-2026/", "Artigo novo"),
            ("O iPhone dobrável perdeu para uma pessoa e uma lagosta: os 10 temas de tecnologia de Taiwan em 2026", "tech-2026/top10.html", "Artigo novo"),
        ],
        "skills_h": "27 skills de IA de código aberto",
        "skills_p": "Elas usam o formato <code>SKILL.md</code> e podem ir para Claude, Cursor, Codex e outras ferramentas que o suportam. Todas estão publicadas sob a licença MIT no <a href=\"https://github.com/debbyyuan0715/agent-skills\" target=\"_blank\" rel=\"noopener\">repositório no GitHub</a>. Os arquivos das skills permanecem em chinês tradicional e inglês para que essas ferramentas continuem carregando-as.",
        "cats": {
            "content": "Conteúdo", "video": "Vídeo", "research": "Pesquisa",
            "tools": "Ferramentas", "factory": "Fábrica de confecção", "assistants": "Assistentes", "sites": "Sites",
        },
        "cta_h": "Ferramentas do chão de fábrica",
        "cta_p": "As ferramentas online gratuitas cobrem balanceamento de linha, veredito de inspeção AQL e inventário de tecido. Há um modelo Excel pago se você precisar de um relatório trilíngue para preencher offline e entregar.",
        "cta_free": "Ferramentas gratuitas do chão de fábrica",
        "cta_paid": "Excel de inspeção AQL trilíngue (US$9)",
        "related": "Links relacionados",
        "repo": "Repositório de código aberto agent-skills",
        "floor": "Ferramentas do chão de fábrica (grátis)",
        "langs_label": "Idiomas",
        "note_articles": "A série de bots de cinco dias e as duas colunas de tecnologia estão disponíveis nos mesmos cinco idiomas deste catálogo.",
        "prefix": "../",
        "home": "/agent-skills/pt-BR/",
    },
}

CSS = """:root{--bg:#f7f6f2;--card:#fff;--ink:#1d2433;--muted:#5b6475;--line:#e4e1d8;--accent:#1f5f4a;--accent2:#c8742b;--soft:#eef4f0}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--ink);font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","Noto Sans","Noto Sans TC","Noto Sans JP","PingFang TC","Hiragino Sans","Microsoft JhengHei",sans-serif;line-height:1.75;font-size:17px}
a{color:var(--accent);text-decoration-thickness:1px;text-underline-offset:3px}
a:hover{color:var(--accent2)}
.wrap{max-width:960px;margin:0 auto;padding:0 18px}
header.top{border-bottom:1px solid var(--line);background:#fff}
header.top .wrap{display:flex;justify-content:space-between;align-items:center;padding-top:14px;padding-bottom:14px;gap:12px;flex-wrap:wrap}
.brand{font-weight:800;letter-spacing:.02em;color:var(--ink);text-decoration:none}
nav a{margin-left:14px;font-size:15px;text-decoration:none}
.langs{display:flex;flex-wrap:wrap;gap:8px 12px;font-size:14px;margin:12px 0 0}
.langs span{color:var(--muted)}
.hero{padding:44px 0 18px}
.hero h1{font-size:clamp(28px,5vw,42px);line-height:1.25;margin:0 0 14px;letter-spacing:-.01em}
.lead{font-size:18px;color:var(--muted);max-width:720px;margin:0}
.kicker{display:inline-block;font-size:13px;font-weight:700;letter-spacing:.08em;color:var(--accent);background:var(--soft);padding:4px 10px;border-radius:999px;margin-bottom:14px}
h2{font-size:clamp(22px,3.4vw,28px);margin:46px 0 12px;line-height:1.35}
h3{font-size:20px;margin:28px 0 8px}
p{margin:0 0 14px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:14px;margin:16px 0}
.card{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:16px 16px 14px}
.card h3{margin:0 0 6px;font-size:17px}
.card h3 a{text-decoration:none}
.tag{display:inline-block;font-size:12px;color:var(--muted);border:1px solid var(--line);border-radius:999px;padding:1px 8px;margin-bottom:8px}
.card p{font-size:15px;color:#333b4a;margin:0 0 8px}
.meta{font-size:13.5px;color:var(--muted);margin:0 0 8px}
.series{display:grid;gap:10px;margin:16px 0}
.day{display:flex;justify-content:space-between;align-items:center;gap:12px;background:#fff;border:1px solid var(--line);border-radius:12px;padding:14px 16px;text-decoration:none;color:var(--ink)}
.day.live{border-color:#bcd6c8}
.badge{font-size:13px;font-weight:700;white-space:nowrap;border-radius:999px;padding:3px 10px}
.badge.on{background:var(--accent);color:#fff}
.cta{background:#173f33;color:#f4f7f5;border-radius:18px;padding:24px 22px;margin:42px 0 20px}
.cta h2{margin-top:0;color:#fff}
.cta a{color:#ffe2b8}
.cta .btns{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}
.btn{display:inline-block;background:#fff;color:#173f33!important;text-decoration:none;font-weight:700;border-radius:10px;padding:10px 14px}
.btn.alt{background:transparent;color:#fff!important;border:1px solid #ffffff88}
footer{border-top:1px solid var(--line);margin-top:36px;padding:26px 0 40px;color:var(--muted);font-size:15px}
footer .links{display:flex;flex-wrap:wrap;gap:8px 18px}
.note{font-size:14.5px;color:var(--muted)}
@media (max-width:560px){body{font-size:16px}.day{align-items:flex-start;flex-direction:column}}
"""


def lang_switcher(current, prefix):
    links = []
    for code, _html, label, path, _url in LANGS:
        folder = "" if path == "index.html" else path.replace("index.html", "")
        href = ("./" if folder == "" else folder) if prefix == "" else ("../" if folder == "" else "../" + folder)
        if code == current:
            links.append(f'<strong lang="{code}">{label}</strong>')
        else:
            links.append(f'<a href="{href}" hreflang="{code}" lang="{code}">{label}</a>')
    return " · ".join(links)


def hreflang_tags():
    tags = []
    for _code, html_lang, _label, _path, url in LANGS:
        tags.append(f'<link rel="alternate" hreflang="{html_lang}" href="{url}">')
    tags.append(f'<link rel="alternate" hreflang="x-default" href="{SITE}/">')
    return "\n".join(tags)


def render(code):
    ui = UI[code]
    prefix = ui["prefix"]
    days = "\n".join(
        f'<a class="day live" href="{href}"><span>{title}</span><span class="badge on">{ui["live"]}</span></a>'
        for title, href in ui["days"]
    )
    articles = "\n".join(
        f'<a class="day live" href="{href}"><span>{title}</span><span class="badge on">{badge}</span></a>'
        for title, href, badge in ui["articles"]
    )
    cards = []
    for slug, cat, titles, descs in SKILLS:
        cards.append(
            "<article class=\"card\">"
            f"<span class=\"tag\">{ui['cats'][cat]}</span>"
            f"<h3><a href=\"{GH}/tree/main/skills/{slug}\" target=\"_blank\" rel=\"noopener\">{titles[code]}</a></h3>"
            f"<p class=\"meta\">{slug}</p>"
            f"<p>{descs[code]}</p>"
            "</article>"
        )
    canonical = f"{SITE}/" if code == "en" else f"{SITE}/{code}/"
    home = ui["home"]
    return f"""<!DOCTYPE html>
<html lang="{ui['html_lang']}">
<head>
<script async src="https://www.googletagmanager.com/gtag/js?id=G-4WNPQZCG3G"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){{dataLayer.push(arguments);}}
  gtag('js', new Date());
  gtag('config', 'G-4WNPQZCG3G');
</script>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{ui['title']}</title>
<meta name="description" content="{ui['desc']}">
<link rel="canonical" href="{canonical}">
{hreflang_tags()}
<style>
{CSS}</style>
</head>
<body>
<header class="top"><div class="wrap">
<a class="brand" href="{home}">{ui['brand']}</a>
<nav><a href="#skills">{ui['nav_skills']}</a><a href="#series">{ui['nav_series']}</a><a href="#articles">{ui['nav_articles']}</a><a href="{GH}" target="_blank" rel="noopener">GitHub</a></nav>
</div></header>

<main class="wrap">
<p class="langs"><span>{ui['langs_label']}:</span> {lang_switcher(code, prefix)}</p>
<section class="hero">
<span class="kicker">{ui['kicker']}</span>
<h1>{ui['h1']}</h1>
<p class="lead">{ui['lead']}</p>
</section>

<section id="series">
<h2>{ui['series_h']}</h2>
<p>{ui['series_p']}</p>
<p class="note">{ui['note_articles']}</p>
<div class="series">
{days}
</div>
</section>

<section id="articles">
<h2>{ui['articles_h']}</h2>
<div class="series">
{articles}
</div>
</section>

<section id="skills">
<h2>{ui['skills_h']}</h2>
<p>{ui['skills_p']}</p>
<div class="grid">
{''.join(cards)}
</div>
</section>

<section class="cta">
<h2>{ui['cta_h']}</h2>
<p>{ui['cta_p']}</p>
<div class="btns">
<a class="btn" href="https://debbyyuan0715.github.io/garment-floor-tools/" target="_blank" rel="noopener">{ui['cta_free']}</a>
<a class="btn alt" href="https://debbydreams6.gumroad.com/l/ziqdhf" target="_blank" rel="noopener">{ui['cta_paid']}</a>
</div>
</section>
</main>
<footer><div class="wrap">
<p>{ui['related']}</p>
<div class="links">
<a href="{GH}" target="_blank" rel="noopener">{ui['repo']}</a>
<a href="https://debbyyuan0715.github.io/garment-floor-tools/" target="_blank" rel="noopener">{ui['floor']}</a>
<a href="https://debbydreams6.gumroad.com/l/ziqdhf" target="_blank" rel="noopener">{ui['cta_paid']}</a>
</div>
</div></footer>

</body>
</html>
"""


def main():
    (ROOT / "index.html").write_text(render("en"), encoding="utf-8")
    for code in ("zh-Hant", "id", "ja", "pt-BR"):
        dest = ROOT / code
        dest.mkdir(exist_ok=True)
        (dest / "index.html").write_text(render(code), encoding="utf-8")
    print("wrote catalog pages")


if __name__ == "__main__":
    main()
