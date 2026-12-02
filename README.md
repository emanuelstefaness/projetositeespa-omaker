# Espaço Maker — uma viagem do imaginário à realidade

Prova de conceito funcional em React, TypeScript e Three.js. Uma câmera atravessa um mundo com três ambientes fisicamente separados: a mente, a bancada de criação e o espaço de fabricação. O único relógio da narrativa é o progresso da rolagem.

## Executar

Requer Node.js 20.19+ ou 22.12+.

```powershell
npm install
npm run dev -- --port 5173
```

- Experiência: http://127.0.0.1:5173/
- Painel de prototipagem: http://127.0.0.1:5173/?debug=1
- Acesso direto a um ponto: http://127.0.0.1:5173/?debug=1&p=0.59
- Build: `npm run build`
- Prévia do build: `npm run preview`

O servidor iniciado durante a entrega usa a porta 5173. Se ele já estiver em execução, basta abrir o endereço.

## Percurso

| Progresso | Ação |
| --- | --- |
| 0–12% | Aproximação da escultura; partículas se organizam dentro da cabeça. |
| 12–28% | A câmera acompanha as partículas em uma spline tridimensional. |
| 28–40% | Descoberta da bancada e mergulho até a folha. |
| 40–52% | Partículas convergem para os traços; construção progressiva do desenho. |
| 52–67% | Os mesmos vértices ganham profundidade; o modelo se ergue e a câmera orbita parcialmente. |
| 67–79% | Componentes se afastam; câmera e protótipo viajam até a fabricação, com passagem próxima à abertura da garra. |
| 79–92% | Aproximação da região de fabricação, materialização por altura e afastamento para revelar o conjunto. |
| 92–100% | Demonstração da articulação, apresentação final e assinatura. |

O protótipo M–01 é uma garra articulada conceitual, criada proceduralmente para esta demonstração. Não representa um projeto efetivamente fabricado pelo Cilla Tech Park nem um arquivo pronto para fabricação.

## Ajustar a experiência

- `src/timeline.ts`: oito momentos, duração, suavização e keyframes da câmera (posição, direção do olhar, campo de visão e inclinação).
- `src/journey.ts`: splines, acompanhamento das partículas e distribuição determinística nos contornos do produto.
- `src/scene.ts`: cabeça, garra, desenho, extrusão, montagem, recorte de fabricação e iluminação.
- `src/head.ts`: escultura com perfis independentes para rosto e nuca, contornos suaves e detalhes de orelha e olho.
- `src/environments.ts`: bancada, instrumentos, planos espaciais e contexto de fabricação.
- `src/App.tsx`: progresso global, painel de laboratório e alternativa com movimento reduzido.
- `src/style.css`: tipografia e interface discreta.

O painel permite saltar entre os oito momentos, mover o progresso manualmente, reiniciar, alterar a extensão da rolagem, a suavização e o ponto de conclusão da fabricação. Os valores são locais à sessão e não são gravados no código.

Não há scroll hijacking, reprodução automática, física aleatória ou movimento orientado por tempo independente. Ao parar de rolar, a suavização termina e a renderização entra em repouso. Cada estado pode ser reconstruído diretamente a partir de `p`, inclusive em saltos para trás.

## Direção visual e marca

O logotipo local foi obtido do site oficial: https://www.ctp.org.br/ (asset servido por https://odoo.ctp.org.br/web/image/website/1/logo/Cilla%20Tech%20Park?unique=95335b0).

O arquivo oficial consultado contém azul `#063A70` e verde `#A1F01F`. Como o briefing solicita vermelho, a prova de conceito usa `#B62637` como destaque editorial provisório, sem apresentá-lo como um código institucional confirmado. O logotipo original foi preservado; nos trechos escuros, recebe tratamento monocromático.

Fontes: Manrope para títulos e DM Sans para leitura. Os arquivos estão hospedados no próprio projeto; licenças SIL OFL em `public/fonts/`. A experiência não depende de imagens, vídeos, modelos ou fontes carregados de serviços externos em tempo de execução.

## Escopo e acessibilidade

Esta iteração prioriza desktop, conforme solicitado. A estrutura responsiva existente foi mantida; o acabamento de celular fica para uma etapa posterior. `prefers-reduced-motion` apresenta o produto final estático e uma narrativa textual com os oito momentos. Há alternativa vetorial para falha de WebGL, foco visível e opção de pular a experiência.

Os materiais, instrumentos e ambientes são procedurais e provisórios. A fabricação usa um plano de recorte progressivo e sulcos de camada como representação visual; não é uma simulação de percurso real de impressão. A única seção seguinte é a transição reservada ao futuro site institucional.

## Verificação

`journey-qa.mjs` executa a inspeção com Chromium/Playwright: estados da câmera e partículas, reversão, repouso, controles e movimento reduzido. Capturas e resultados ficam em `qa/journey/`.

O script aceita `CHROME_PATH` apontando para um Chromium instalado. Os testes visuais usam renderização por software para funcionar no ambiente de automação; isso não é uma medição de FPS em GPU física.
