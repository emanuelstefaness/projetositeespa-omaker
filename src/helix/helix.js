/* Hélice comum do carrossel.
   Cards, trilhas, eixo e câmera usam esta mesma equação: só mudam o raio e o deslocamento em altura.
   Ângulos crescem no sentido anti-horário visto de cima; os cards descem conforme o ângulo diminui. */
export const H = {
  R: 4.2,              // raio da órbita: todo vértice de card fica a esta distância do eixo
  step: Math.PI / 3,   // giro entre um card e o próximo (60°)
  drop: .48,           // queda entre um card e o próximo
  CW: 3.05,            // largura do card (comprimento do arco)
  CH: 3.05 / 1.6       // altura do card
};

/** Altura ganha por radiano de giro. */
export const k = () => H.drop / H.step;

/** Ponto da hélice no ângulo theta, a um raio r e deslocado dy na vertical. */
export const at = (theta, r = H.R, dy = 0) => [Math.cos(theta) * r, theta * k() + dy, Math.sin(theta) * r];

/** Ângulo do card i (o card 0 fica em 0, os seguintes descem girando). */
export const cardTheta = i => -i * H.step;
