# agent-skills

Idiomas: [English](README.md) · [繁體中文](README.zh-Hant.md) · [Bahasa Indonesia](README.id.md) · [日本語](README.ja.md) · [Português (Brasil)](README.pt-BR.md)

Uma coleção de skills personalizadas para assistentes de IA (Claude, Cursor, Codex e outras ferramentas que usam o formato `SKILL.md`), 27 no total, para criação de conteúdo, pesquisa de mercado, operação no chão de fábrica de confecção, ferramentas Gemini, integração de assistentes, compartilhamento de recursos gratuitos, bots do LINE e QC de áudio. Os arquivos das skills continuam em chinês tradicional e inglês para que as ferramentas que as carregam sigam funcionando; este README, o [NOTICE.md](NOTICE.md) e o catálogo e os artigos do GitHub Pages em `docs/` estão disponíveis em cinco idiomas.

## Skills (27)

| Categoria | Skill | Finalidade |
|---|---|---|
| Conteúdo | [comment-mining](skills/comment-mining/SKILL.md)<br>Mineração de Comentários e Destilação de Temas Virais | Extrair intenção de compra, dores e ideias de temas virais a partir de comentários. |
| Conteúdo | [content-repurpose](skills/content-repurpose/SKILL.md)<br>Uma Fonte → Rascunhos Multiplataforma | Transformar uma fonte em rascunhos nativos de cada plataforma. |
| Conteúdo | [voice-article-writing](skills/voice-article-writing/SKILL.md)<br>Escrever Artigos Longos na Voz do Próprio Autor | Redigir artigos longos na voz do próprio autor. |
| Conteúdo | [editorial-infographic-cards](skills/editorial-infographic-cards/SKILL.md)<br>Cartões Infográficos Editoriais | Produzir cartões infográficos editoriais 4:5 localmente, sem custo. |
| Conteúdo | [seo-content-audit](skills/seo-content-audit/SKILL.md)<br>Auditoria de SEO para Sites de Conteúdo (Edição para Não Engenheiros) | Auditoria de SEO e correções semanais de páginas com GSC/GA4 para sites de conteúdo. |
| Conteúdo | [social-publisher](skills/social-publisher/SKILL.md)<br>Publicação Agendada Multiplataforma (SocialClaw) | Agendar ou publicar posts via SocialClaw e conferir a entrega. |
| Conteúdo | [aeo-site-audit](skills/aeo-site-audit/SKILL.md)<br>Auditoria de Site SEO + AEO | Auditoria de SEO em seis áreas, teste de visibilidade em busca por IA, ranking P0/P1/P2 e briefs de redação. |
| Conteúdo | [bilingual-1plus1-resource-card](skills/bilingual-1plus1-resource-card/SKILL.md)<br>Cartão Bilíngue 1+1 de Recurso Gratuito, Fácil de Traduzir | Criar um cartão 4:5 de alto contraste que combina um site gratuito conhecido e uma joia escondida, fácil de traduzir em qualquer país, com rascunho em texto simples e script de renderização. |
| Vídeo | [pseudo-r2v-face-lock](skills/pseudo-r2v-face-lock/SKILL.md)<br>Fluxo de Vídeo de Personagem com Trava de Rosto Pseudo-R2V | Manter o rosto de um personagem de IA consistente entre os planos do vídeo. |
| Vídeo | [video-director-kit](skills/video-director-kit/SKILL.md)<br>Kit de Direção de Vídeo Curto | Planejamento de vídeo curto, storyboards, ganchos, escolha de destaques, miniaturas e listas de edição com movimento. |
| Vídeo | [ai-video-storyboard-first](skills/ai-video-storyboard-first/SKILL.md)<br>Vídeo com IA: Storyboard Primeiro | Planejar um storyboard 3×3 antes de gastar cota de vídeo, manter a continuidade dos planos e não reexecutar sem aprovação. |
| Vídeo | [tts-audio-qc](skills/tts-audio-qc/SKILL.md)<br>QC de Áudio TTS e Narração | Desembrulhar WAVs de TTS com duplo encapsulamento que causam estalos, conferir tom, volume, timbre e cliques por trecho, alinhar legendas e verificar a pronúncia. |
| Pesquisa | [niche-market-research](skills/niche-market-research/SKILL.md)<br>Pesquisa de Nicho / Concorrentes | Pesquisa de nicho e concorrentes com fontes e um brief de go/no-go. |
| Pesquisa | [idea-validation](skills/idea-validation/SKILL.md)<br>Validação de Ideia: Pense Antes de Construir | Diagnóstico go/no-go e ranking ICE para ideias novas. |
| Pesquisa | [deep-fact-research](skills/deep-fact-research/SKILL.md)<br>Pesquisa e Briefing com Evidência em Primeiro Lugar | Checagens de fatos com fonte e data, resumos de menções entre plataformas, briefs do X, auditoria de assinaturas e contas; somente leitura. |
| Pesquisa | [product-launch-critic](skills/product-launch-critic/SKILL.md)<br>Planejamento de Produto Digital e Crítica da Página de Vendas | Extrair SOPs de fluxos de especialistas, testar ideias de produto sob pressão, criticar páginas de venda como um comprador de primeira viagem; apenas rascunhos. |
| Ferramentas | [gemini-toolkit](skills/gemini-toolkit/SKILL.md)<br>Kit de Ferramentas Gemini | Uso consciente de custo da família Google/Gemini e da CLI da API Gemini. |
| Ferramentas | [self-verify](skills/self-verify/SKILL.md)<br>Autoverificação | Rodar checagens reais com evidência antes de declarar concluído, com três modelos de princípios do projeto (`templates/`) e linhas vermelhas para economizar tokens. |
| Ferramentas | [design-md](skills/design-md/SKILL.md)<br>Escrever e Seguir um Sistema de Design DESIGN.md | Escrever, conferir e seguir os tokens de design do DESIGN.md para o site manter um único estilo visual entre revisões. |
| Ferramentas | [skill-router](skills/skill-router/SKILL.md)<br>Consulte Primeiro o Índice de Skills | Consultar um índice de skills no início da tarefa e usar uma skill instalada correspondente, mesmo que ela não esteja no catálogo atual. |
| Ferramentas | [line-workers-ai-bot](skills/line-workers-ai-bot/SKILL.md)<br>Modelo de Bot do LINE no Cloudflare Workers AI | Modelo de webhook do LINE com baixo uso de tokens: responde em grupos só quando chamado, memória de curto prazo em KV, visão, transcrição de voz, câmbio/ações/notícias ao vivo e gratuitos, com 46 testes unitários. |
| Fábrica de confecção | [garment-line-balancing](skills/garment-line-balancing/SKILL.md)<br>Balanceamento da Linha de Costura e Produção & Eficiência por Hora | Balanceamento da linha de costura (takt, gargalo, taxa de balanceamento, diagrama Pitch, SAM) e produção / eficiência por hora (bilíngue). |
| Fábrica de confecção | [garment-aql-inspection](skills/garment-aql-inspection/SKILL.md)<br>Inspeção AQL de Produto Acabado | Inspeção AQL por amostragem simples normal ANSI/ASQ Z1.4: tamanho da amostra, Ac/Re e PASS/FAIL (bilíngue). |
| Fábrica de confecção | [garment-fabric-inventory](skills/garment-fabric-inventory/SKILL.md)<br>Inventário de Rolos de Tecido e Aviamentos e Etiquetas QR | Inventário de rolos de tecido / aviamentos, conversão jardas ↔ metros e etiquetas QR (bilíngue). |
| Fábrica de confecção | [zh-id-factory-translate](skills/zh-id-factory-translate/SKILL.md)<br>Tradução de Mensagens de Fábrica Chinês ↔ Bahasa Indonesia | Tradução chinês ↔ Bahasa Indonesia para o chão de fábrica. |
| Assistentes | [bot-onboarding-guardrails](skills/bot-onboarding-guardrails/SKILL.md)<br>Integração de Bot e Travas de Baixo Consumo de Tokens | Configurar um novo assistente em quatro etapas (Hire / Train / Automate / Guard), ficar em silêncio quando nada muda, relatar em quatro linhas; inclui modelo da primeira mensagem. |
| Sites | [free-resources-1plus1-site](skills/free-resources-1plus1-site/SKILL.md)<br>Site Estático de Recursos Gratuitos 1+1 | Gerar uma biblioteca bilíngue de recursos gratuitos no GitHub Pages com Python puro, adicionar um par 1+1 por dia, com troca de idioma, busca e filtros. |

Quer uma planilha Excel pronta para uso? Veja o [Excel de inspeção AQL trilíngue (US$9)](https://debbydreams6.gumroad.com/l/ziqdhf) ou a [calculadora online gratuita](https://debbyyuan0715.github.io/garment-floor-tools/).

## Versão Excel paga

- Relatório de inspeção AQL trilíngue em Excel que segue a mesma lógica de amostragem de `garment-aql-inspection`: informe o tamanho do lote, o nível de inspeção e o AQL para obter o tamanho da amostra n e Ac/Re, com veredito automático PASS/FAIL. US$9.
  [Gumroad](https://debbydreams6.gumroad.com/l/ziqdhf) · Ferramenta online gratuita: https://debbyyuan0715.github.io/garment-floor-tools/offline/

## Progresso rumo a 100 skills

**27 / 100** (atualizado em 2026-12-28: 5 skills originais novas). Revisado a cada três semanas para empacotar e publicar skills originais ou recombinadas.

## Como usar

1. Copie a pasta da skill de que precisa para o diretório de skills da sua ferramenta, por exemplo `~/.claude/skills/` no Claude Code ou `.claude/skills/` dentro de um projeto.
2. A maioria das pastas de skill contém apenas `SKILL.md` (`self-verify` também inclui três modelos de arquivos de princípios em `templates/`); `bot-onboarding-guardrails`, `bilingual-1plus1-resource-card`, `free-resources-1plus1-site`, `line-workers-ai-bot` e `tts-audio-qc` também trazem modelos ou scripts prontos. Scripts auxiliares ou ferramentas offline citados por algumas skills (indicados como `<scripts-dir>` / `<tool-dir>`) **não estão incluídos**; prepare os seus ou use um equivalente.
3. Skills que precisam de chaves de API leem essas chaves só de variáveis de ambiente; nunca grave chaves em arquivos.

## Licença

[MIT](LICENSE). Seis skills foram adaptadas de [affaan-m/everything-claude-code](https://github.com/affaan-m/everything-claude-code) (MIT); veja [NOTICE.md](NOTICE.md).
