# Espaço Maker — do mundo das ideias ao mundo real

Experiência de abertura em React, TypeScript e Three.js. Uma câmera acompanha a mesma ideia: nasce dentro de uma escultura, encontra o papel, torna-se desenho, ganha volume, passa por testes e se materializa em um protótipo. A tipografia pontua essa transformação. Todo movimento deriva da rolagem.

## Executar

Requer Node.js 20.19+ ou 22.12+.

```powershell
npm install
npm run dev -- --port 5173
```

- Experiência: http://127.0.0.1:5173/
- Controles de prototipagem: http://127.0.0.1:5173/?debug=1
- Acesso a um trecho: http://127.0.0.1:5173/?debug=1&p=0.635
- Build de produção: `npm run build`
- Prévia do build: `npm run preview`

Para abrir em outro computador da mesma rede, execute `npm run dev -- --host 0.0.0.0 --port 5173` e acesse `http://IP-LOCAL-DO-COMPUTADOR:5173/`. O Windows precisa permitir a conexão do Node na rede privada.

## Narrativa

| Progresso | Momento | Frase principal |
| --- | --- | --- |
| 0–10% | Imaginação | Tudo o que existe um dia foi apenas uma ideia. |
| 10–22% | Movimento | Mas ideias não transformam o mundo enquanto permanecem na cabeça. |
| 22–32% | Concepção | Para transformar o mundo, primeiro é preciso dar forma ao pensamento. |
| 32–44% | Desenho | É no primeiro traço que a imaginação começa a se tornar projeto. |
| 44–58% | Dimensão | O que era pensamento agora ocupa espaço. |
| 58–72% | Experimentação | Experimentar. Testar. Aprender. Transformar. |
| 72–88% | Materialização | Tecnologia para transformar possibilidades em realidade. |
| 88–95% | Realidade | O que antes existia apenas na sua imaginação… Agora você pode tocar. |
| 95–100% | Espaço Maker | Entre imaginar e realizar, existe um espaço. |

A assinatura final apresenta **ESPAÇO MAKER — Aqui, ideias ganham vida.** O protótipo M–01 é uma garra articulada conceitual, criada para esta experiência; não representa um projeto efetivamente fabricado pelo Cilla Tech Park nem um arquivo pronto para fabricação.

## Direção visual

Azul `#063A70`, verde-limão `#A1F01F` e branco. Os códigos principais foram extraídos do SVG oficial do Cilla Tech Park. Há versões do mesmo desenho com letras claras para o fundo azul e monocromática azul para o fundo verde. Arquivo de origem: https://odoo.ctp.org.br/web/image/website/1/logo/Cilla%20Tech%20Park?unique=95335b0

Manrope nos títulos e DM Sans nos textos de apoio, com arquivos locais e licenças SIL OFL em `public/fonts/`. Nenhum modelo, fonte, imagem ou vídeo é solicitado a serviços externos durante a experiência.

A abertura usa os dois modelos GLB fornecidos pelo usuário: cabeça translúcida de perfil e cérebro anatômico formado por 24.192 partículas em desktop. A malha da cabeça recebe duas subdivisões Loop para suavizar o contorno original de baixa resolução, normais suaves, bordas Fresnel e desaparecimento gradual do pescoço. O cérebro recebe apenas escala uniforme e posicionamento. Créditos e adaptações: `public/models/ATTRIBUTION.md`. O produto usa cantos arredondados, materiais distintos, detalhes mecânicos e sulcos de camada. Apenas os instrumentos e as superfícies relacionados ao processo permanecem no percurso. A fabricação é uma representação visual por recorte de altura, não uma simulação de impressão fisicamente correta.

## Ajustar a experiência

- `src/timeline.ts`: nove capítulos, parâmetros e trajetória principal da câmera.
- `src/scroll-motion.ts`: percurso físico dos capítulos e amortecimento adaptativo de mouse/trackpad.
- `src/art-direction.ts`: paleta, ritmo de cor, janelas de leitura e mapeamento entre o tempo editorial e a coreografia espacial.
- `src/Narrative.tsx`: frases, composições e submomentos de experimentação e assinatura.
- `src/journey.ts`: splines e partículas determinísticas que convergem para os contornos do produto.
- `src/scene.ts`: desenho progressivo, extrusão, testes da articulação, fabricação, materiais, luz e enquadramentos.
- `src/head.ts`: material translúcido da cabeça real, contorno Fresnel e transparência do pescoço.
- `src/anatomy.ts`: carregamento dos GLBs, transformações, alinhamento e amostragem determinística da superfície cerebral.
- `src/subdivide.ts`: refinamento da conectividade do modelo fornecido para suavizar o contorno.
- `src/environments.ts`: instrumentos e superfícies que aparecem durante o processo.
- `src/App.tsx`: rolagem nativa, progresso e controles de prototipagem.
- `src/style.css`: tipografia, composições e interface discreta.

A extensão padrão é **1400vh**. Cada frase usa aproximadamente 15% do intervalo para entrar, 70% para leitura e 15% para sair. A primeira já está visível ao abrir; a assinatura permanece no final. O painel permite alterar duração, suavização, progresso e término da fabricação. Os ajustes valem para a sessão.

O capítulo Movimento ocupa metade da distância física anterior (6% do percurso, mantendo 10–22% no progresso editorial). As mesmas partículas se juntam, expandem e se fundem em verde; depois se recolhem e seguem até o papel. Não existe uma máscara circular nessa passagem.

A roda do mouse e o trackpad recebem amortecimento adaptativo dentro da experiência: movimentos suaves são acompanhados, rajadas fortes têm velocidade limitada nos intervalos de leitura. O avanço pendente é curto, descartado ao inverter a direção e encerrado em até 550 ms sem novo gesto. Barra de rolagem, teclado, links diretos e controles de capítulo continuam permitindo navegação direta. A opção de suavização zero no painel desativa esse amortecimento para inspeção.

Não há reprodução automática da narrativa. A posição real do documento continua sendo a referência, a suavização converge para ela e o renderizador entra em repouso. Saltos e movimentos para trás recompõem o estado a partir do progresso.

## Escopo

Esta rodada prioriza exclusivamente a abertura em desktop. Acabamento de celular e revisão das alternativas de acessibilidade ficam para uma etapa posterior, conforme orientação do usuário. A estrutura existente dessas alternativas foi mantida. A seção seguinte é somente uma transição provisória para futuros conteúdos institucionais.

## Verificação

Com o servidor iniciado:

```powershell
node anatomy-qa.mjs
node flow-qa.mjs
node editorial-qa.mjs
node journey-qa.mjs
node interaction-qa.mjs
```

`flow-qa.mjs` verifica a expansão e o recolhimento das partículas, a contenção de uma rajada de 8000 px, gestos contínuos, repouso e reversão. `editorial-qa.mjs` inspeciona frases e enquadramentos em três tamanhos desktop, captura os capítulos, compara a reversão e exercita rolagens lentas e rápidas. `journey-qa.mjs` verifica estados, repouso e controles. `interaction-qa.mjs` verifica roda do mouse, URL de entrada e redimensionamento; a verificação de fallback é opcional via `CHECK_FALLBACK=1`.

Os scripts aceitam `CHROME_PATH` apontando para um Chromium instalado e usam renderização por software. Não constituem uma medição de FPS em GPU física. Relatórios e capturas atuais: `qa/editorial/` e `qa/journey/`. Registro da rodada: `qa/VALIDACAO.md`.

O cérebro participa do mesmo `Points` que conduz a experiência. A formação anatômica é interpolada na GPU e converge para as 432 trajetórias existentes antes da expansão verde. Essas trajetórias e os destinos posteriores permanecem iguais. Um buffer de coordenadas é reutilizado, sem sortear pontos nem reconstruir geometrias durante a rolagem.

## Galeria helicoidal (desde 2026-12-04)

A galeria depois do "ESPAÇO MAKER." é o carrossel helicoidal aprovado no laboratório `outputs/helice-maker-lab`. Os módulos estão copiados em `src/helix/`. A única mudança neles são os controles de revelação usados na passagem. O carrossel usa o mesmo renderer da narrativa, com cena e câmera próprias, e é montado e compilado em segundo plano 2,5 s depois da abertura.

A passagem acontece nos primeiros 120 vh da galeria. Tudo nela depende só da rolagem: rolar para cima recompõe a palavra.

1. As letras do título final são redesenhadas como partículas na mesma posição de tela.
2. O texto do DOM some por baixo delas.
3. As partículas se desfazem, giram em volta do eixo e descem por ele.
4. O eixo nasce onde as letras chegam e acende com a chegada.
5. O fundo passa do azul da narrativa para o navy do carrossel, com um clarão no eixo.
6. A atmosfera e as trilhas aparecem, e os cards se abrem do eixo até a órbita.

Depois da passagem vêm 75 vh por card e uma pausa de 30 vh no último.

- Clicar no card em foco abre a área. Clicar em outro card, ou num ponto do trilho, leva até ele.
- A qualidade adaptativa do laboratório (`?q=`, `?fps`) vale só enquanto a hélice está na tela.
- Com movimento reduzido, ou sem WebGL, a galeria continua estática.
- Os seis cards (`CASES` em `src/Gallery.tsx`) são as áreas do Espaço Maker: Fabricação Digital, AgroTech, Soluções Digitais, Tecnologia para Saúde, Tecnologia Assistiva Animal e Educação Maker. O card mostra a ilustração da área desfocada ao fundo, com o texto e o botão "Explorar" no centro (`cardTex` em `src/helix/cards.js`).
- Cada área guarda os seus cases, mostrados no detalhe (provisório até a página da área). Os cases de saúde e o Rover vêm de notícias do CTP: [crânio 3D com o Hospital São Vicente](https://odoo.ctp.org.br/blog/noticias-2/espaco-maker-do-ctp-e-hospital-sao-vicente-de-paulo-fazem-parceria-para-realizar-cirurgias-oncologicas-9), [maquete de punho em menos de 5 h](https://odoo.ctp.org.br/blog/noticias-2/visita-do-cilla-tech-park-a-clinica-escola-da-unicentro-resulta-em-producao-de-maquete-3d-para-cirurgia-em-menos-de-5h-13) e [Rover da FAPA/Agrária](https://odoo.ctp.org.br/blog/noticias-2/equipe-do-espaco-maker-do-ctp-entrega-rover-tecnologico-de-analise-de-soja-para-pesquisadores-da-fapa-agraria-5). Maquetes, software, assistiva animal e educação descrevem serviços, sem números.
- Imagens: ilustrações técnicas em `work/case-art/arte.html` (7 pranchas). `node work/case-art/render.mjs` gera as versões clara e escura em `work/case-art/out/`. As escuras viram `public/areas/area-0N.webp` (fundo dos cards; ordem das pranchas 4, 3, 5, 1, 6, 7) e as claras viram `public/cases/case-0N.webp` (cases). Trocar por fotos oficiais do CTP quando chegarem.

Verificação, com o servidor iniciado:

```powershell
node helix-qa.mjs
```

```powershell
node helix-click-qa.mjs
```

`helix-qa.mjs` captura a passagem e os estudos em `qa/helix/` (`W=390 H=844 TAG=mobile` para celular). `helix-click-qa.mjs` verifica "Pular experiência", o clique no card, o trilho, o detalhe do estudo e o Esc.

## Caderno da área (jornal futurista)

Clicar no card ativo da hélice (ou em "Explorar área ↗") faz a câmera entrar no card. O card vira o caderno da área, portado do laboratório `helice-maker-lab`, e a URL muda para `/areas/<id>`. Voltar, Escape e o botão do navegador fazem o caminho inverso, até o mesmo card.

- Arquivos:
  - `src/journal/` tem o caderno (`journal.js`, `journal.css`), o conteúdo das áreas (`areas.js`) e os estados da entrada (`experience.js`);
  - em `src/helix/carousel.js` ficam `openCard`, `setCard` e `closeCard`.
- O modo estático (movimento reduzido ou sem WebGL) continua usando a página antiga, `src/AreaPage.tsx`. Links diretos também.
- QA: `node jornal-qa.mjs`, com o servidor em 5173. As capturas ficam em `qa-jornal/`.
- Cópia dos arquivos anteriores: `.backup-jornal/`.
