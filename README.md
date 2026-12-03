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
