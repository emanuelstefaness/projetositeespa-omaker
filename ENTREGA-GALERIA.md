# Entrega — galeria helicoidal e continuidade narrativa

Estado atualizado: implementação local. Abertura preservada; proposta A aprovada pelo usuário e aplicada. As pendências de aprovação descritas abaixo registram a entrega anterior. Nenhum envio ao GitHub nesta etapa.

## Diagnóstico e checkpoint

Checkpoint local `d3758cb` criado antes das alterações. React + TypeScript + Three.js, sem dependências novas. Um canvas WebGL, modelos procedurais para o M–01 e ambientes; os GLBs da cabeça/cérebro permanecem intactos. A coreografia utiliza progresso editorial, câmera por spline e partículas em BufferGeometry. O controle wheel tinha descarte de movimento e limites de velocidade por frase; fora da abertura aprovada, esse filtro foi removido, mantendo a interpolação visual de 0,12 s.

Problemas observados: régua cruzando a mensagem no desenho; bancada ainda presente na experimentação; travessa e objeto excessivamente próximos à coluna tipográfica na fabricação; permanência longa da mensagem verde; marca final dividindo atenção com o produto. Não há dados ou fotos de cases reais no repositório.

## Alterações

- Abertura: cabeça, cérebro, shaders visuais, distribuição, densidade, escala, câmera e comportamento preservados. O shader de partículas ganhou apenas um caminho exclusivo para a galeria; a execução da abertura usa o caminho anterior.
- Mensagem verde: antes 12%–20,5%; agora 12,8%–15,8%, incluindo entrada e saída. A saída do campo verde ocorre entre 14% e 15,8%. A aproximação aprovada anterior a 12,8% permanece igual. A contagem é da introdução, sem diluição pela galeria.
- Demais intervalos da introdução continuam: concepção 22%–32%; desenho 32%–44%; dimensão 44%–58%; experimentação 58%–72%; fabricação 72%–88%; realidade 88%–95%; assinatura 95%–100%.
- Experimentação: bancada recua após 58% e deixa a composição em 61,5%; aproximação evolui entre testar/aprender/transformar. Preservadas as ações existentes de abertura da garra, tentativa e correção.
- Fabricação: enquadramento mais aberto e deslocado para a direita enquanto a frase aparece. Mesmos modelos, plano de construção e componentes mecânicos.
- Encerramento: frase preservada; cenário desaparece progressivamente de 96,3% a 97,4%; nome monumental isolado a partir de 97,5%. Na extensão da rolagem, a marca desaparece e as partículas formam o eixo.
- Galeria: três estudos provisórios do mesmo M–01, explicitamente identificados. Não são três cases reais nem alegações de clientes ou resultados. O conteúdo definitivo depende de fotos e informações reais.

## Arquitetura e edição

`src/Gallery.tsx` centraliza CASES e HELIX. CASES contém id, título, categoria, imagem e descrição. Adicionar/remover itens recalcula duração, indicador e distribuição; não há quantidade fixa na interface. Imagens WebP são carregadas antecipadamente ao final da introdução. Não foram criadas páginas de cases.

A galeria reaproveita o mesmo THREE.Points, material e renderer da introdução. Um atributo aHelix contém distribuição estável: núcleo volumétrico e faixa helicoidal. A formação expande o núcleo e a altura progressivamente. A galeria usa até 18.000 pontos do buffer existente; o cérebro conserva sua quantidade original. Os cards são planos DOM com perspective e translate3d, acessíveis por teclado, distribuídos por seno/cosseno em x/z e avanço vertical em y. Não existe snapping. A seleção de um projeto secundário atualiza a mesma posição de scroll; o ativo abre um painel com retorno e Escape. O movimento ambiente não altera o projeto ativo.

Parâmetros: altura, raio, espessura do núcleo, voltas, densidade, tamanho/intensidade dos pontos, velocidade ambiente, raio orbital, espaçamento vertical e passo angular. O passo da hélice deriva de altura/voltas. Imagens e textos ficam independentes da geometria. O layout tem ajustes para telas estreitas; a alternativa de movimento reduzido apresenta os projetos em lista.

Arquivos de implementação: App.tsx, Gallery.tsx (novo), Narrative.tsx, art-direction.ts, journey.ts, scene.ts, scroll-motion.ts e style.css. Recursos novos: public/cases/*.webp, public/studies/plan.webp e public/propostas-desenho.html. Não alterados: head.ts, anatomy.ts, subdivide.ts, arquivos GLB e geometria procedural dos modelos.

## Propostas protegidas

Abrir `/propostas-desenho.html`: três mockups de interface isolados, construídos com capturas dos modelos atuais, com conceito, composição, movimento proposto, continuidade, implementação, impacto esperado e limitações.

A — Composição lateral: coluna tipográfica à esquerda e conjunto completo à direita. Recomendação por resolver o conflito com menor alteração na coreografia.

B — Direção editorial: legenda no alto, desenho em maior escala, aproximação de detalhes e régua na margem.

C — Continuidade plano/volume: mensagem sai antes da extrusão e câmera acompanha o mesmo objeto. Mudança mais ampla, com maior trabalho de sincronização.

São estudos de composição, não demonstrações de animações implementadas. Nenhuma proposta foi aplicada à experiência. Aprovação exigida pela seção 2.2 do briefing: “Não execute nenhuma alteração visual ou estrutural na etapa de planejamento e desenho técnico sem minha aprovação explícita.”

## Validação

Build TypeScript/Vite passou. Permanece o aviso conhecido de bundle Three.js acima de 500 kB. `git diff --check` passou, com avisos de conversão LF/CRLF do Git.

Comparação contra servidor independente do checkpoint, mesmo Chromium, viewport e relógio: abertura em 0%, 8% e 12% idêntica pixel a pixel; concepção em 26% e desenho em 37% idênticos; dimensão em 49% com 31 pixels diferentes em 1.440.000 pixels (rasterização). Retorno da galeria ao desenho e à abertura: zero pixels diferentes. Dados em `qa/gallery/protected-comparison.json`.

Navegação e abertura/fechamento do detalhe, seleção pelo indicador, avanço/recuo wheel, reversão e viewport 1280×800 testados. Nenhum erro de página ou shader nas verificações concluídas. Screenshots cobrem transições, experimentação, fabricação, limpeza, marca, formação e três cases ativos. Testes automatizados em `verify-gallery.mjs`; resultados em `qa/gallery/verification.json`.

Antes: `qa/gallery/baseline/`. Depois: `qa/gallery/frame-*.png`. Comparações protegidas: `qa/gallery/protected-*.png`. Galeria final: `qa/gallery/final-gallery.png`. Propostas: `qa/gallery/proposal-A.png`, B e C.

## Limitações e pendências

- Fotos e conteúdo real dos cases ainda não disponíveis; os estudos são placeholders identificados.
- Desenho técnico aguardando escolha explícita entre as propostas, ou outra direção.
- Chromium de teste usa SwiftShader (renderização por software); medições locais não comprovam 60 FPS em GPU física. É necessária validação na máquina do usuário para avaliar a fluidez final.
- Mouse foi simulado via wheel; trackpad físico não foi testado. Viewports emuladas não substituem aparelhos físicos.
- Não foi implementada a parte institucional, contato ou páginas completas de projetos.

## Medições comparativas locais

Chromium headless com SwiftShader, viewport 1440×1000; 30 intervalos de requestAnimationFrame por estado. Não são benchmarks de GPU física e incluem escalonamento do navegador.

| Estado | Média (ms) | Mediana (ms) | P95 (ms) |
|---|---:|---:|---:|
| Checkpoint — experimentação parada | 75.0 | 33.3 | 566.7 |
| Atual — experimentação parada | 33.3 | 33.3 | 33.4 |
| Atual — galeria com movimento ambiente | 55.5 | 33.3 | 266.6 |

A galeria mantém trabalho de GPU enquanto o eixo está visível; a experimentação parada não redesenha continuamente. Os valores não são diretamente equivalentes em carga. A meta de 60 FPS não foi comprovada neste ambiente. Valores brutos em `qa/gallery/performance.json`.

## Referência visual mais recente

Aplicada à galeria: núcleo azul com 0,60 de raio, faixa helicoidal verde com raio 2,65, 2,5 voltas ao longo de 18 unidades, fundo azul profundo e destaque tipográfico em verde. A cabeça e o cérebro não receberam essas alterações.

- [Abertura antes](C:/Users/celei/Documents/Codex/2026-12-02/files-pasted-by-the-user-espa/outputs/espaco-maker/qa/gallery/baseline/protected-0.png)
- [Abertura depois](C:/Users/celei/Documents/Codex/2026-12-02/files-pasted-by-the-user-espa/outputs/espaco-maker/qa/gallery/protected-0.png)
- [Desenho preservado](C:/Users/celei/Documents/Codex/2026-12-02/files-pasted-by-the-user-espa/outputs/espaco-maker/qa/gallery/protected-370.png)
- [Fabricação refinada](C:/Users/celei/Documents/Codex/2026-12-02/files-pasted-by-the-user-espa/outputs/espaco-maker/qa/gallery/frame-760.png)
- [Revelação da marca](C:/Users/celei/Documents/Codex/2026-12-02/files-pasted-by-the-user-espa/outputs/espaco-maker/qa/gallery/frame-990.png)
- [Galeria final](C:/Users/celei/Documents/Codex/2026-12-02/files-pasted-by-the-user-espa/outputs/espaco-maker/qa/gallery/final-gallery.png)
- [Proposta A](C:/Users/celei/Documents/Codex/2026-12-02/files-pasted-by-the-user-espa/outputs/espaco-maker/qa/gallery/proposal-A.png)
- [Proposta B](C:/Users/celei/Documents/Codex/2026-12-02/files-pasted-by-the-user-espa/outputs/espaco-maker/qa/gallery/proposal-B.png)
- [Proposta C](C:/Users/celei/Documents/Codex/2026-12-02/files-pasted-by-the-user-espa/outputs/espaco-maker/qa/gallery/proposal-C.png)

## Proposta A — aprovada e aplicada em 3 de dezembro de 2026

Após a escolha explícita do usuário, a etapa de desenho recebeu coluna de leitura à esquerda e enquadramento do conjunto à direita. A câmera abre o campo de visão entre 22% e 30%, aproxima discretamente entre 32% e 39,5% e retorna à trajetória anterior entre 41,4% e 44%. A frase do desenho termina em 41,4%, antes da aproximação final. Folha, régua, lápis, geometria do desenho e partículas são os mesmos.

Build passou. Nove estados da transição foram capturados sem erros no navegador, com inspeção em 1440×1000 e 1280×720 e verificação do retorno. Resultados em `qa/proposal-a/`.
