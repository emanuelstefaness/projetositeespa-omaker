# Validação da direção artística — 2 de dezembro de 2026

Foco desta rodada: experiência de abertura em desktop, seguindo o briefing definitivo. Celular e aprofundamento das alternativas de acessibilidade foram adiados conforme orientação do usuário.

## Resultado

- `npm run build`: aprovado, incluindo TypeScript. O Vite informa apenas o aviso de tamanho do módulo Three.js (507,62 kB antes de gzip; 127,42 kB com gzip), carregado separadamente da interface.
- `node editorial-qa.mjs`: aprovado. 19 capturas da narrativa em 1440 × 1000 e 26 verificações adicionais de texto em 1280 × 800 e 1920 × 1080.
- Textos inspecionados dentro da viewport, separados da navegação; nenhum transbordamento horizontal.
- Reversão nos pontos 0%, 6%, 26%, 49%, 63,5%, 76% e 99%: coordenadas de câmera e partículas idênticas e zero pixels diferentes nas capturas finais comparadas.
- Rolagem nativa lenta e salto rápido: aprovados, com retorno ao estado esperado.
- `node journey-qa.mjs`: aprovado para estados, repouso, slider, reinício, duração da rolagem, conclusão da fabricação e navegação de saída.
- `node interaction-qa.mjs`: aprovado para avanço e retorno com a roda do mouse, repouso com suavização padrão, URL de entrada e redimensionamento.
- Nenhum erro JavaScript nos testes finais.

## Revisão visual

Conferidos a abertura e seu recorte suave, legibilidade durante a aproximação da câmera, tela tipográfica verde, chegada ao papel, desenho, extrusão, experimentação, fabricação e assinatura final. A composição mantém o mesmo produto e as mesmas partículas durante o percurso. A máquina recua ao concluir a fabricação, liberando a apresentação final.

A comparação inicial da reversão encontrou um único pixel de diferença na extremidade da barra de progresso. A barra passou a usar largura percentual arredondada; a comparação final reproduziu todos os pixels dos sete estados verificados.

Relatório detalhado: `editorial/report.json`. Capturas atuais: `editorial/frame-*.png`, `editorial/opening-1280.png` e `editorial/opening-1920.png`. Resultados complementares: `journey/report.json` e `journey/interaction-report.json`. Capturas antigas com prefixo `clean-` e de fallback são registros da iteração anterior.

Os testes usam Chromium com renderização por software e não estabelecem uma medida de FPS em GPU física. A garra, a escultura e a fabricação são representações procedurais; a peça não é um arquivo de engenharia pronto para produção.

## Refinamento — partículas e leitura durante a rolagem

- A máscara circular foi removida. As 432 partículas da trajetória agora se agrupam, se expandem por posições distribuídas na tela, se fundem no verde e retornam à viagem até o papel.
- O intervalo Movimento passou de 12% para 6% do percurso físico de rolagem. Os marcadores editoriais e os links de progresso mantêm seus valores.
- Mouse e trackpad têm velocidade adaptada aos intervalos de leitura. O movimento pendente é limitado, a inversão de direção responde imediatamente e a fila é encerrada após 550 ms sem novo gesto. Navegação direta não é interceptada.
- `node flow-qa.mjs`: aprovado, com 12 estados da transição, comparação das partículas na reversão, rajada nativa de 8000 px, entrada contínua, repouso e navegação direta. Sem erros JavaScript ou de compilação do shader.
- Na rajada de 8000 px iniciada em 15%, o progresso observado terminou em 15,65%, preservando a frase em leitura. Após os gestos contínuos, o scroll estabilizou em 1820 px; a inversão levou a 1778 px. A navegação direta para o início foi respeitada.
- Quando as partículas já cobriram toda a tela, a cor sólida equivalente substitui os desenhos ocultos. Isso elimina a sobreposição de centenas de partículas durante a leitura sem mudar a imagem.

Capturas e resultados desta passagem: `particle-flow/flow-*.png` e `particle-flow/report.json`.

## Refinamento anatômico — 3 de dezembro de 2026

- Modelos fornecidos utilizados: `male_head.glb` (3.718 triângulos na origem) e `cerebro-humano-anatomico.glb` (19.450 triângulos). Todos os nós foram inspecionados e suas transformações aplicadas antes do alinhamento.
- Cabeça: a origem tinha rotação de −90° no eixo X; o perfil foi orientado para a direita. Escala uniforme, duas subdivisões Loop da topologia fornecida para corrigir o contorno facetado, normais suaves e shader Fresnel translúcido. A região inferior do pescoço desaparece gradualmente. Não há abertura artificial ou cabeça construída com primitivas.
- Cérebro: 24.192 amostras determinísticas da superfície real em desktop. Escala uniforme e alinhamento dentro do crânio. Normais e tamanhos suaves controlam a leitura das dobras, com brilho local dos pontos. A malha cerebral não é exibida como superfície sólida.
- Continuidade: um único objeto `Points`; a formação anatômica converge na GPU para as 432 trajetórias existentes. Os buffers e a textura de coordenadas são reutilizados. Não há nova timeline, gatilho, texto, layout ou trajetória.
- `node anatomy-qa.mjs`: aprovado. Onze estados inspecionados de 0% a 99%, captura adicional em 1280 × 800, zero erros JavaScript/shader e reversão da abertura com zero pixels diferentes.
- Comparação com a rodada anterior na área de cena e narrativa (cabeçalho/navegação excluídos): zero pixels diferentes em 15%, 26%, 63,5%, 76% e 99%; 29 pixels diferentes em 49% (menos de 0,003% da região comparada). O teste admite até 30 pixels para pequenas diferenças de rasterização.
- `npm run build`: aprovado. GLBs e créditos são distribuídos localmente, sem dependência de serviços externos durante a experiência.

Relatório: `anatomy/report.json`. Capturas finais: `anatomy/final-*.png`. Créditos e adaptações do material fornecido: `public/models/ATTRIBUTION.md`.
