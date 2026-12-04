import * as THREE from 'three';
/* Laboratório: igual a espaco-maker/src/helix (controles de revelação) + setOpacity para a entrada no card (jornal, 2026-12-04). */

import { H, k } from './helix.js';

/* Trilhas orbitais: partículas que descem pela MESMA hélice dos cards (y = θ·k + dy).
   A corre logo abaixo das bordas inferiores, B logo acima das superiores, C perto do eixo com torção dupla.
   Cada trilha tem cometas (cabeça brilhante, cauda que some) e um fio fino que marca o caminho. */
const SPECS = () => [
  { r: H.R + .12, dy: -H.CH / 2 - .16, tw: 1, off: 0, color: '#a1f01f', n: 2600, alpha: 1, size: 1.15, line: .2 },
  { r: H.R - .3, dy: H.CH / 2 + .16, tw: 1, off: 0, color: '#8fd3ff', n: 2600, alpha: .7, size: 1, line: .14 },
  { r: 2.3, dy: 0, tw: 2, off: .8, color: '#3fb3b0', n: 2600, alpha: .55, size: .9, line: .1 }
];

export function createTrails(scale = 1) {
  const group = new THREE.Group();
  const U = { uTime: { value: 0 }, uFlow: { value: 0 }, uPR: { value: 1 }, uK: { value: k() }, uReveal: { value: 1 }, uAll: { value: 1 } };
  const th0 = 70 * Math.PI / 180, th1 = -5 * H.step - 70 * Math.PI / 180;
  let s = 3; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;

  const ranges = [];
  for (const T of SPECS()) {
    const n = Math.round(T.n * scale), aU = new Float32Array(n), aJ = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { aU[i] = rnd(); aJ.set([(rnd() - .5) * 2, (rnd() - .5) * 2, .6 + rnd() * .9], i * 3); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute('aU', new THREE.BufferAttribute(aU, 1)); g.setAttribute('aJ', new THREE.BufferAttribute(aJ, 3));
    const uni = { ...U, uCol: { value: new THREE.Color(T.color) }, uR: { value: T.r }, uDy: { value: T.dy }, uTw: { value: T.tw }, uOff: { value: T.off },
      uA: { value: T.alpha }, uSize: { value: T.size }, uTh: { value: new THREE.Vector2(th0, th1) } };
    const pts = new THREE.Points(g, new THREE.ShaderMaterial({
      uniforms: uni, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `
        uniform float uTime, uFlow, uPR, uK, uR, uDy, uTw, uOff, uA, uSize, uReveal, uAll; uniform vec2 uTh;
        attribute float aU; attribute vec3 aJ; varying float vA; varying float vHead;
        void main(){
          float u = fract(aU + uFlow);                              // posição ao longo da trilha (desce com o tempo)
          float th = mix(uTh.x, uTh.y, u);
          float a = th * uTw + uOff;
          float r = uR + aJ.x * .07;
          vec3 p = vec3(cos(a) * r, th * uK + uDy + aJ.y * .05, sin(a) * r);
          vec4 mv = modelViewMatrix * vec4(p, 1.);
          gl_Position = projectionMatrix * mv;
          float head = pow(fract(u * 5.), 7.);                       // 5 cometas por trilha
          vHead = head;
          float ends = smoothstep(0., .07, u) * smoothstep(1., .93, u);
          float far = mix(1., .3, smoothstep(7., 13., -mv.z));       // atrás do eixo fica mais fraca
          vA = (.16 + head * .95) * ends * far * uA;
          float rv = mix(-.07, 1.07, uReveal); vA *= (1. - smoothstep(rv - .06, rv, u)) * uAll;   // revelação: a trilha se desenha de cima para baixo
          gl_PointSize = clamp(aJ.z * uSize * (1. + head * 1.6) * 2.4 * uPR * 7. / -mv.z, 1., 7. * uPR);
        }`,
      fragmentShader: `
        uniform vec3 uCol; varying float vA; varying float vHead;
        void main(){ float d = length(gl_PointCoord - .5) * 2.; if (d > 1.) discard;
          vec3 c = mix(uCol, vec3(1.), vHead * .35);
          gl_FragColor = vec4(c, pow(1. - d, 1.5) * vA);
          #include <colorspace_fragment>
        }`
    }));
    pts.frustumCulled = false; ranges.push([g, n]);

    // fio do caminho, com as pontas apagadas
    const m = 480, lp = new Float32Array((m + 1) * 3), lf = new Float32Array(m + 1), lu = new Float32Array(m + 1);
    for (let i = 0; i <= m; i++) { const u = i / m, th = th0 + (th1 - th0) * u, a = th * T.tw + T.off;
      lp.set([Math.cos(a) * T.r, th * k() + T.dy, Math.sin(a) * T.r], i * 3); lf[i] = Math.min(1, u / .07, (1 - u) / .07); lu[i] = u; }
    const lg = new THREE.BufferGeometry();
    lg.setAttribute('position', new THREE.BufferAttribute(lp, 3)); lg.setAttribute('aF', new THREE.BufferAttribute(lf, 1)); lg.setAttribute('aU', new THREE.BufferAttribute(lu, 1));
    const line = new THREE.Line(lg, new THREE.ShaderMaterial({
      uniforms: { uCol: uni.uCol, uA: { value: T.line }, uReveal: U.uReveal, uAll: U.uAll }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `uniform float uReveal, uAll; attribute float aF, aU; varying float vF, vZ; void main(){ float rv = mix(-.07, 1.07, uReveal); vF = aF * (1. - smoothstep(rv - .06, rv, aU)) * uAll; vec4 mv = modelViewMatrix * vec4(position, 1.); vZ = -mv.z; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform vec3 uCol; uniform float uA; varying float vF, vZ;
        void main(){ gl_FragColor = vec4(uCol, uA * vF * mix(1., .3, smoothstep(7., 13., vZ)));
          #include <colorspace_fragment>
        }`
    }));
    group.add(line, pts);
  }
  group.traverse(o => { o.renderOrder = 50; });    // depois dos cards: o vidro esconde o que passa atrás dele

  return {
    group,
    /* flow: quanto a trilha andou (tempo + velocidade da rolagem acumulada) */
    setScale(f) { ranges.forEach(([g, n]) => g.setDrawRange(0, Math.round(n * f))); },
    setReveal(r) { U.uReveal.value = r; },
    /** Laboratório (jornal): presença geral das trilhas, 0..1. */
    setOpacity(o) { U.uAll.value = o; },
    update(time, flow, pr) { U.uTime.value = time; U.uFlow.value = flow; U.uPR.value = pr; },
    dispose() { group.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); }
  };
}
