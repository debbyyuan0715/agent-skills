# agent-skills

Bahasa: [English](README.md) · [繁體中文](README.zh-Hant.md) · [Bahasa Indonesia](README.id.md) · [日本語](README.ja.md) · [Português (Brasil)](README.pt-BR.md)

Kumpulan skill kustom untuk asisten AI (Claude, Cursor, Codex, dan alat lain yang memakai format `SKILL.md`), 27 skill secara keseluruhan, untuk pembuatan konten, riset pasar, operasi lantai pabrik garmen, perkakas Gemini, onboarding asisten, berbagi sumber daya gratis, bot LINE, dan QC audio. Berkas skill sendiri ditulis dalam bahasa Mandarin Tradisional dan bahasa Inggris agar alat yang memuatnya tetap berjalan; README ini, [NOTICE.md](NOTICE.md), serta katalog dan artikel GitHub Pages di `docs/` tersedia dalam lima bahasa.

## Daftar skill (27)

| Kategori | Skill | Kegunaan |
|---|---|---|
| Konten | [comment-mining](skills/comment-mining/SKILL.md)<br>Penambangan Komentar dan Distilasi Topik Viral | Menggali niat beli, titik nyeri, dan ide topik viral dari komentar. |
| Konten | [content-repurpose](skills/content-repurpose/SKILL.md)<br>Satu Sumber → Draf Multiplatform | Mengubah satu sumber menjadi draf yang sesuai tiap platform. |
| Konten | [voice-article-writing](skills/voice-article-writing/SKILL.md)<br>Menulis Artikel Panjang dengan Suara Penulis Sendiri | Menyusun artikel panjang dengan suara penulis sendiri. |
| Konten | [editorial-infographic-cards](skills/editorial-infographic-cards/SKILL.md)<br>Kartu Infografis Gaya Editorial | Membuat kartu infografis editorial 4:5 secara lokal tanpa biaya. |
| Konten | [seo-content-audit](skills/seo-content-audit/SKILL.md)<br>Audit SEO Situs Konten (Edisi Non-Insinyur) | Audit SEO dan perbaikan halaman mingguan GSC/GA4 untuk situs konten. |
| Konten | [social-publisher](skills/social-publisher/SKILL.md)<br>Penjadwalan Unggahan Multiplatform (SocialClaw) | Menjadwalkan atau menerbitkan unggahan lewat SocialClaw dan memeriksa status kiriman. |
| Konten | [aeo-site-audit](skills/aeo-site-audit/SKILL.md)<br>Audit Situs SEO + AEO | Audit SEO enam area plus uji visibilitas pencarian AI, peringkat P0/P1/P2, dan brief penulisan. |
| Konten | [bilingual-1plus1-resource-card](skills/bilingual-1plus1-resource-card/SKILL.md)<br>Kartu Sumber Daya 1+1 Dwibahasa yang Mudah Diterjemahkan | Membuat kartu 4:5 berkontras tinggi yang memasangkan situs gratis arus utama dan permata tersembunyi, mudah diterjemahkan pembaca di mana pun, lengkap dengan draf teks biasa dan skrip render. |
| Video | [pseudo-r2v-face-lock](skills/pseudo-r2v-face-lock/SKILL.md)<br>Alur Video Karakter Kunci Wajah Pseudo-R2V | Menjaga wajah karakter AI tetap konsisten antar shot video. |
| Video | [video-director-kit](skills/video-director-kit/SKILL.md)<br>Kit Sutradara Video Pendek | Perencanaan video pendek, storyboard, hook, pemilihan cuplikan, thumbnail, dan daftar sunting gerak. |
| Video | [ai-video-storyboard-first](skills/ai-video-storyboard-first/SKILL.md)<br>Video AI: Storyboard Dulu | Merencanakan storyboard 3×3 sebelum memakai kuota video, menjaga kesinambungan shot, dan tidak mengulang tanpa persetujuan. |
| Video | [tts-audio-qc](skills/tts-audio-qc/SKILL.md)<br>QC Audio TTS dan Narasi | Membuka WAV TTS berlapis ganda yang menimbulkan letupan, memeriksa nada, kenyaringan, timbre, dan klik per segmen, menyelaraskan subtitle, serta memverifikasi pelafalan. |
| Riset | [niche-market-research](skills/niche-market-research/SKILL.md)<br>Riset Pasar Niche / Pesaing | Riset niche dan pesaing yang bersumber, dengan brief go/no-go. |
| Riset | [idea-validation](skills/idea-validation/SKILL.md)<br>Validasi Ide: Pikirkan Dulu Sebelum Membangun | Diagnosis go/no-go dan peringkat ICE untuk ide baru. |
| Riset | [deep-fact-research](skills/deep-fact-research/SKILL.md)<br>Riset dan Briefing yang Mengutamakan Bukti | Pemeriksaan fakta bersumber dan bertanggal, ringkasan sebutan lintas platform, brief X, audit langganan dan tagihan; hanya membaca. |
| Riset | [product-launch-critic](skills/product-launch-critic/SKILL.md)<br>Perencanaan Produk Digital dan Kritik Halaman Penjualan | Mengekstrak SOP dari alur kerja pakar, menguji ide produk, mengkritik halaman penjualan sebagai pembeli pertama; hanya draf. |
| Alat | [gemini-toolkit](skills/gemini-toolkit/SKILL.md)<br>Toolkit Gemini | Penggunaan hemat biaya keluarga Google/Gemini dan Gemini API CLI. |
| Alat | [self-verify](skills/self-verify/SKILL.md)<br>Verifikasi Sendiri | Menjalankan pemeriksaan nyata beserta bukti sebelum melaporkan selesai, dengan tiga templat prinsip proyek (`templates/`) dan garis merah penghematan token. |
| Alat | [design-md](skills/design-md/SKILL.md)<br>Menulis dan Mengikuti Sistem Desain DESIGN.md | Menulis, memeriksa, dan mengikuti token desain DESIGN.md agar situs menjaga satu gaya visual di setiap revisi. |
| Alat | [skill-router](skills/skill-router/SKILL.md)<br>Periksa Indeks Skill Terlebih Dahulu | Memeriksa indeks skill di awal tugas dan memakai skill terpasang yang cocok meski tidak ada di katalog saat ini. |
| Alat | [line-workers-ai-bot](skills/line-workers-ai-bot/SKILL.md)<br>Templat Bot LINE di Cloudflare Workers AI | Templat webhook LINE hemat token: membalas di grup hanya jika dipanggil, memori jangka pendek KV, visi, transkripsi suara, kurs/saham/berita langsung gratis, dengan 46 uji unit. |
| Pabrik garmen | [garment-line-balancing](skills/garment-line-balancing/SKILL.md)<br>Penyeimbangan Lini Jahit serta Output & Efisiensi per Jam | Penyeimbangan lini jahit (takt, bottleneck, tingkat keseimbangan, diagram Pitch, SAM) serta output / efisiensi per jam (dwibahasa). |
| Pabrik garmen | [garment-aql-inspection](skills/garment-aql-inspection/SKILL.md)<br>Inspeksi Barang Jadi AQL | Inspeksi AQL sampling tunggal normal ANSI/ASQ Z1.4: ukuran sampel, Ac/Re, dan PASS/FAIL (dwibahasa). |
| Pabrik garmen | [garment-fabric-inventory](skills/garment-fabric-inventory/SKILL.md)<br>Inventaris Gulungan Kain & Aksesori serta Label QR | Inventaris gulungan kain / aksesori, konversi yard ↔ meter, dan label QR (dwibahasa). |
| Pabrik garmen | [zh-id-factory-translate](skills/zh-id-factory-translate/SKILL.md)<br>Terjemahan Pesan Pabrik Mandarin ↔ Bahasa Indonesia | Terjemahan Mandarin ↔ Bahasa Indonesia untuk lantai pabrik. |
| Asisten | [bot-onboarding-guardrails](skills/bot-onboarding-guardrails/SKILL.md)<br>Onboarding Bot & Pengaman Token Rendah | Menyiapkan asisten baru dalam empat tahap (Hire / Train / Automate / Guard), diam jika tidak ada perubahan, melapor dalam empat baris; termasuk templat pesan pertama. |
| Situs | [free-resources-1plus1-site](skills/free-resources-1plus1-site/SKILL.md)<br>Situs Statis Sumber Daya Gratis 1+1 | Menghasilkan pustaka sumber daya gratis GitHub Pages dwibahasa dengan Python murni, menambah satu pasangan 1+1 per hari, dengan sakelar bahasa, pencarian, dan filter. |

Ingin spreadsheet Excel siap pakai? Lihat [Excel inspeksi AQL tiga bahasa (US$9)](https://debbydreams6.gumroad.com/l/ziqdhf), atau [kalkulator daring gratis](https://debbyyuan0715.github.io/garment-floor-tools/).

## Versi Excel berbayar

- Laporan inspeksi AQL tiga bahasa di Excel yang mengikuti logika sampling yang sama dengan `garment-aql-inspection`: masukkan ukuran lot, tingkat inspeksi, dan AQL untuk mendapatkan ukuran sampel n serta Ac/Re, dengan putusan PASS/FAIL otomatis. US$9.
  [Gumroad](https://debbydreams6.gumroad.com/l/ziqdhf) · Alat daring gratis: https://debbyyuan0715.github.io/garment-floor-tools/offline/

## Kemajuan menuju 100 skill

**27 / 100** (diperbarui 2026-12-28: 5 skill orisinal baru). Ditinjau setiap tiga minggu untuk mengemas dan menerbitkan skill orisinal atau hasil rekombinasi yang baru.

## Cara memakai

1. Salin folder skill yang dibutuhkan ke direktori skill alat Anda, misalnya `~/.claude/skills/` untuk Claude Code atau `.claude/skills/` di dalam proyek.
2. Sebagian besar folder skill hanya berisi `SKILL.md` (`self-verify` juga menyertakan tiga templat berkas prinsip di `templates/`); `bot-onboarding-guardrails`, `bilingual-1plus1-resource-card`, `free-resources-1plus1-site`, `line-workers-ai-bot`, dan `tts-audio-qc` juga menyertakan templat atau skrip siap pakai. Skrip bantu atau alat luring yang disebut beberapa skill (ditulis sebagai `<scripts-dir>` / `<tool-dir>`) **tidak disertakan**; siapkan sendiri atau gunakan yang setara.
3. Skill yang membutuhkan kunci API hanya membacanya dari variabel lingkungan; jangan pernah menulis kunci ke dalam berkas.

## Lisensi

[MIT](LICENSE). Enam skill diadaptasi dari [affaan-m/everything-claude-code](https://github.com/affaan-m/everything-claude-code) (MIT); lihat [NOTICE.md](NOTICE.md).
