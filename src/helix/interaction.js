import * as THREE from 'three';
/* Copiado de outputs/helice-maker-lab/src (aprovado em 2026-12-04). Mudanças da integração: só os
   controles de entrada (revelação) usados na passagem do "ESPAÇO MAKER." para a hélice. */

import { H, k } from './helix.js';
import { DEFORM, CORNER } from './cards.js';

/* Partículas de interação: correm pelo perímetro do card ativo, mais densas no canto aceso (superior esquerdo).
   Ao trocar de card, ou ao passar o mouse, se abrem para fora e escorrem para baixo, na direção das trilhas.
   As posições seguem a mesma dobra do card (src/cards.js), então ficam coladas na borda curva. */
export function createInteraction(count = 1200) {
  const U = { uTime: { value: 0 }, uPR: { value: 1 }, uMat: { value: new THREE.Matrix4() }, uOn: { value: 0 }, uBurst: { value: 0 },
    uR: { value: H.R }, uSlope: { value: 0 }, uCW: { value: H.CW }, uCH: { value: H.CH }, uFlex: { value: 0 }, uSeed: { value: 0 }, uFocus: { value: 1 } };
  let s = 19; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
  const aP = new Float32Array(count), aS = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) { aP[i] = rnd(); aS.set([rnd(), rnd(), rnd()], i * 3); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3));
  g.setAttribute('aP', new THREE.BufferAttribute(aP, 1)); g.setAttribute('aS', new THREE.BufferAttribute(aS, 3));
  const points = new THREE.Points(g, new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `
      uniform float uTime, uPR, uOn, uBurst, uR, uSlope, uCW, uCH, uFlex, uSeed, uFocus; uniform mat4 uMat;
      attribute float aP; attribute vec3 aS; varying float vA;
      ${DEFORM}
      void main(){
        float L = 2. * (uCW + uCH), d = fract(aP + uTime * .012 * (.5 + aS.x)) * L;
        vec2 q, n;                                                   // ponto no retângulo e normal para fora
        if (d < uCW) { q = vec2(-uCW * .5 + d, uCH * .5); n = vec2(0., 1.); }
        else if (d < uCW + uCH) { q = vec2(uCW * .5, uCH * .5 - (d - uCW)); n = vec2(1., 0.); }
        else if (d < 2. * uCW + uCH) { q = vec2(uCW * .5 - (d - uCW - uCH), -uCH * .5); n = vec2(0., -1.); }
        else { q = vec2(-uCW * .5, -uCH * .5 + (d - 2. * uCW - uCH)); n = vec2(-1., 0.); }
        vec2 hs = vec2(uCW, uCH) * .5 - ${CORNER.toFixed(2)};          // cantos arredondados como os do card
        if (abs(q.x) > hs.x && abs(q.y) > hs.y) { vec2 c = sign(q) * hs; n = normalize(q - c); q = c + n * ${CORNER.toFixed(2)}; }
        float spread = .015 + aS.y * .045 + uBurst * aS.z * .55;
        q += n * spread;
        q.y -= uBurst * aS.z * aS.x * .5;                          // escorre para baixo na rajada
        float lit = pow(max(0., dot(normalize(q / vec2(uCW, uCH)), normalize(vec2(-1., 1.)))), 3.);
        vec3 nrm; vec3 p = cardDeform(q, uSeed, uFocus, nrm) + nrm * .03;
        vec4 mv = modelViewMatrix * uMat * vec4(p, 1.);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp((1. + aS.z * 1.6) * (1. + uBurst) * 2.2 * uPR * 7. / -mv.z, 1., 6. * uPR);
        vA = (uOn * (.12 + .85 * lit) + uBurst * .7 * (1. - aS.y)) * (.45 + .55 * aS.z);
      }`,
    fragmentShader: `
      varying float vA;
      void main(){ float d = length(gl_PointCoord - .5) * 2.; if (d > 1.) discard;
        gl_FragColor = vec4(mix(vec3(.63,.94,.12), vec3(.92,1.,.75), .3), pow(1. - d, 1.5) * vA);
        #include <colorspace_fragment>
      }`
  }));
  points.frustumCulled = false; points.renderOrder = 60;

  let current = -1;
  return {
    group: points,
    /** card: mesh ativo; focus: 0..1; dt em segundos; hover: o mouse está sobre o ativo */
    setScale(f) { g.setDrawRange(0, Math.round(count * (.35 + .65 * f))); },
    update(time, card, index, focus, dt, pr, hover, reduce, flex = 0, on = focus) {
      if (index !== current) { if (current >= 0 && !reduce) U.uBurst.value = 1; current = index; }
      U.uBurst.value = Math.max(hover && !reduce ? .25 : 0, U.uBurst.value * Math.exp(-dt * 2.2));
      U.uTime.value = time; U.uPR.value = pr; U.uOn.value = on; U.uFocus.value = focus; U.uSeed.value = card.material.uniforms.uSeed.value; U.uFlex.value = flex;
      U.uR.value = H.R; U.uCW.value = H.CW; U.uCH.value = H.CH; U.uSlope.value = k() / H.R;
      card.updateMatrixWorld(); U.uMat.value.copy(card.matrixWorld);
    },
    dispose() { g.dispose(); points.material.dispose(); }
  };
}
