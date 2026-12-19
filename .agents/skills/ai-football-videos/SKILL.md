---
name: ai-football-videos
description: Produz vídeos virais longos em 16:9 (YouTube horizontal) sobre futebol usando IA — roteiro de retenção, storyboard, prompts de geração de vídeo/imagem, voz, trilha, edição, thumbnail e QA. Use quando o pedido for criar, atualizar ou padronizar vídeos de futebol com IA.
---

# Vídeos virais longos de futebol com IA (16:9)

Skill para gerar vídeos horizontais de 5–15 minutos, virais, com futebol como tema, usando IA em todo o pipeline: roteiro, imagens, clipes, voz, trilha, edição e empacotamento.

## 1. Formato fixo

- Resolução 1920×1080 (16:9), 24 ou 30 fps, H.264/H.265, bitrate 12–16 Mbps.
- Áudio estéreo 48 kHz, loudness alvo −14 LUFS, pico −1 dBTP.
- Duração: 5–15 min (padrão 8 min). Nada de vídeo "médio": ou Shorts 9:16 derivados, ou longo 16:9.
- Legendas queimadas no estilo esportivo (caixa alta, contorno grosso), dentro da área segura (margem de 5%).
- Identidade visual: paleta de gramado/estádio (verde profundo, branco, amarelo de holofote), tipografia condensada em caixa alta para placas e números.

## 2. Estrutura de retenção (o que faz viralizar)

Blocos com duração para um vídeo de 8 min:

1. **Hook — 0:00–0:15.** Uma pergunta ou promessa impossível ("O time que ninguém queria contratou… e virou campeão"). Corte a cada 2–3 s, sem logo, sem intro.
2. **Promessa explícita — 0:15–0:40.** Diga o que o espectador ganha até o fim (lista, ranking, história completa).
3. **Escalada — 0:40–3:30.** Fatos em ordem crescente de impacto; cada 30–45 s abra um "open loop" ("mas o técnico escondeu isso até o vestiário").
4. **Ponto de virada — 3:30–5:30.** O clímax da história (virada de jogo, contratação improvável, polêmica).
5. **Resolução — 5:30–7:00.** Fecha os loops abertos, um por um.
6. **Payoff + CTA — 7:00–8:00.** Entrega o que foi prometido no hook e chama para o próximo vídeo (nunca "curta e inscreva" solto; ligue ao tema).

Regras de retenção: corte visual a cada 2–4 s; nunca mais de 6 s no mesmo plano; uma pergunta em aberto por vez; recap de 5 s a cada 2 min ("recapitulando…").

## 3. Roteiro

- ~140 palavras por minuto de narração (8 min ≈ 1.100 palavras).
- Escreva em colunas: `tempo | narração | imagem/plano | som`.
- Cada plano tem uma função: provar, exagerar, contrastar ou respirar. Nada decorativo.
- Fatos reais precisam de fonte; se for fictício/hipotético, deixe explícito no roteiro ("cenário hipotético") e na descrição.

## 4. Storyboard e geração de clipes

- **Keyframe primeiro:** gere 1 imagem por plano (Midjourney/Flux) e use como image-to-video — mantém consistência de elenco, uniforme e estádio.
- **Clipes de 5–10 s** em modelos de vídeo (Veo 3, Sora, Kling, Runway Gen-4, Hailuo/MiniMax). Gere 2–3 variações por plano e escolha uma.
- **Continuidade:** fixe seed, "character sheet" (mesmo jogador, mesmo uniforme, mesmo estádio) e reutilize o mesmo prompt-base em todos os planos da mesma cena.
- **Gramática de câmera de futebol:** câmera de transmissão (plano aberto, teleobjetiva, leve tremor), drone de estádio, close no rosto suado, câmera lenta 120 fps no chute, grua de comemoração, vestiário com luz dura.

### Prompt-base (copie e adapte)

```
ESTILO: transmissão esportiva cinematográfica, 16:9, grão de filme leve, cores de estádio noturno
SUJEITO: [jogador fictício, uniforme listrado verde e branco, nº 10]
AÇÃO: [arrancada em diagonal, drible curto, finalização]
CÂMERA: [teleobjetiva de transmissão, plano médio, leve acompanhamento à direita]
LUZ: holofotes, contraluz, haze no gramado
DURAÇÃO: 8s | MOVIMENTO: natural, sem morphing
NEGATIVO: texto, logos, marcas de clube, rostos de pessoas reais, mãos deformadas, membros extras
```

- Evite nomes de jogadores, clubes e competições reais no prompt; use "camisa listrada", "estádio genérico", "torcida em verde".
- Gere áudio separado (narração ElevenLabs + trilha Suno/Udio + SFX de torcida e apito); não dependa do áudio nativo do modelo de vídeo.

## 5. Edição

- Corte seco no ritmo da narração; transições só em mudança de ato (whip pan, flash de estádio).
- Zoom lento (Ken Burns) em imagens estáticas para não congelar o plano.
- Legendas dinâmicas palavra por palavra nos 15 s iniciais; depois blocos de 1–2 linhas.
- Placas de contexto (nome, ano, placar) com a tipografia da identidade visual.
- Música: 20–25% abaixo da voz; suba no clímax e corte no silêncio antes do payoff.

## 6. Empacotamento (metade do viral)

- **Título:** número + tensão + promessa ("7 viradas que ninguém acreditou — a nº 1 mudou o futebol").
- **Thumbnail 1280×720:** 1 rosto em close, 1 número grande, 3–4 palavras, contraste alto. Sem preview enganoso do conteúdo.
- **Primeiros 30 s** decidem o CTR da retenção: nada de logo, intro ou "olá pessoal".
- **Capítulos** com timestamps na descrição; **Shorts 9:16** recortados dos 3 melhores momentos, cada um com hook próprio.
- Marque o vídeo como conteúdo sintético/gerado por IA na plataforma.

## 7. Direitos e segurança

- Não recriar rosto, voz ou nome de pessoa real (jogador, técnico, jornalista) sem autorização — deepfake de pessoa real é bloqueante.
- Sem escudos, uniformes oficiais ou marcas de clube; estilize ("time alviverde", "camisa azul e branca").
- Não inventar resultado de partida real apresentando como fato; histórias fictícias vão marcadas como tal.
- Trilha e voz: usar apenas modelos/contas com licença comercial.

## 8. QA antes de publicar

- [ ] 1920×1080, 16:9, sem barras pretas.
- [ ] Hook nos primeiros 15 s e promessa nos primeiros 40 s.
- [ ] Corte visual a cada ≤4 s; nenhum plano parado >6 s.
- [ ] Nenhum open loop aberto no final.
- [ ] Áudio −14 LUFS, voz sempre acima da trilha.
- [ ] Legendas dentro da área segura e legíveis no celular.
- [ ] Sem rosto/marca real, sem texto deformado nos clipes gerados.
- [ ] Thumbnail e título entregam o que o vídeo mostra.
