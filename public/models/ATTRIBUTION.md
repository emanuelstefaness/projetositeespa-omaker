# Créditos dos modelos e imagens

## Cabeça (`espaco-maker-head.webp`) — em uso

- Imagem fornecida pelo usuário (cabeça azul de perfil, fundo transparente). A procedência e a licença não foram informadas: confirmar o direito de uso antes de publicar.
- Adaptações: orelha removida (preenchida com o tom da pele ao redor) e exportação em WebP. O original fica em `work/head-image/original.webp`; o script está em `work/blender-scripts/prepare_head_image.py`.
- No site, a imagem fica num plano dentro da cena 3D e some suavemente durante a aproximação do cérebro.

## Cérebro humano anatômico (`cerebro-humano-anatomico.glb`) — em uso

- Arquivo fornecido pelo usuário.
- O arquivo não inclui autor ou licença nos metadados. A procedência adicional não foi informada.
- Adaptações: escala uniforme, alinhamento anatômico e amostragem determinística da superfície para o sistema de partículas. A malha sólida não é exibida. O arquivo original permanece intacto.

## Arquivos que não são mais carregados pelo site

- `espaco-maker-bust.glb`: Blender Foundation, "Human Base Meshes" v1.4.1, licença CC0 1.0 (https://creativecommons.org/publicdomain/zero/1.0/), adaptado sem orelhas (`work/blender-scripts/build_bust.py`).
- `male_head.glb`: Alexander Antipov / Dessen, https://sketchfab.com/3d-models/male-head-0247a25a04ba46b99629130277fe39b7, licença CC BY 4.0. Fornecido pelo usuário.
- Os dois podem ser apagados da pasta sem afetar o site. Os créditos deles saem junto.
