# Validação da jornada — 2 de dezembro de 2026

Foco desta iteração: desktop.

Refinamento posterior da abertura: retirada dos poliedros, ocultação dos elementos auxiliares iniciais, revelação dos ambientes pela distância e reconstrução anatômica da cabeça. Conferidos os estados 0%, 5%, 18%, 35% e 100%, sem erros de JavaScript; build novamente aprovado. Capturas `journey/clean-*.png`.

- `npm run build`: aprovado, incluindo verificação TypeScript.
- Chromium real, viewport principal 1440 × 1000; conferência adicional em 1280 × 800.
- Capturas em 0%, 8%, 18%, 25%, 35%, 42%, 50%, 59%, 67%, 73,8%, 75%, 79%, 83%, 87%, 95% e 100%.
- Câmera, campo de visão e ambiente variam ao longo da jornada.
- Retorno direto a 50% reproduz exatamente as coordenadas da câmera e das partículas registradas na ida.
- A cena permanece em repouso quando a rolagem para, inclusive com a suavização padrão.
- Rolagem real com a roda do mouse: avanço e reversão aprovados.
- URL com progresso inicial, slider, reinício, extensão da rolagem e duração da fabricação: aprovados.
- Pular experiência: navega até a transição e transfere o foco ao título.
- Preferência por movimento reduzido: cena final estática, altura de uma viewport e narrativa textual com oito momentos.
- WebGL desativado no navegador: alternativa vetorial e narrativa textual apresentadas corretamente.
- Nenhum erro de JavaScript nas verificações finais; nenhum transbordamento horizontal nos estados desktop inspecionados.

Resultados detalhados: `journey/report.json` e `journey/interaction-report.json`. Capturas: `journey/`.

Os testes usam renderização por software. Não foi estabelecida uma meta medida de FPS em hardware físico. Materiais e cenários permanecem procedurais, adequados à validação da coreografia. O refinamento de celular foi adiado conforme orientação do usuário.
