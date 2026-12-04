import * as THREE from 'three';
/* Copiado de outputs/helice-maker-lab/src (aprovado em 2026-12-04). Mudanças da integração: só os
   controles de entrada (revelação) usados na passagem do "ESPAÇO MAKER." para a hélice. */


/* Atmosfera em 3 profundidades + estrelas + fundo com brilho atrás do eixo.
   A rolagem desloca cada profundidade numa velocidade (paralaxe): perto anda mais que o card, longe anda menos.
   aL: 0 perto (r 5,2–7,4, poucas e desfocadas), 1 meio (r 1,2–4,0), 2 longe (r 9–20). */
const LAYERS = [
  { n: 420, r: [5.2, 7.4], y: [-7, 5], par: -.35 },
  { n: 3000, r: [1.2, 4.0], y: [-7, 5], par: 0 },
  { n: 2600, r: [9, 20], y: [-12, 9], par: .55 }
];

export function createAtmosphere(scale = 1) {
  const group = new THREE.Group();
  const U = { uTime: { value: 0 }, uCamY: { value: 0 }, uPR: { value: 1 }, uFade: { value: 1 } };
  let s = 43; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
  const items = [];
  LAYERS.forEach((L, li) => {
    for (let i = 0, n = Math.round(L.n * scale); i < n; i++) {
      const a = rnd() * 6.283, r = L.r[0] + Math.sqrt(rnd()) * (L.r[1] - L.r[0]);
      items.push([Math.cos(a) * r, L.y[0] + rnd() * (L.y[1] - L.y[0]), Math.sin(a) * r, rnd(), rnd(), rnd(), li]);
    }
  });
  // embaralha as camadas: assim o nível de qualidade corta a mesma fração de cada profundidade
  for (let i = items.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [items[i], items[j]] = [items[j], items[i]]; }
  const pos = items.flatMap(t => t.slice(0, 3)), seed = items.flatMap(t => t.slice(3, 6)), lay = items.map(t => t[6]);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('aSeed', new THREE.Float32BufferAttribute(seed, 3));
  g.setAttribute('aL', new THREE.Float32BufferAttribute(lay, 1));
  const dust = new THREE.Points(g, new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `
      uniform float uTime, uCamY, uPR, uFade; attribute vec3 aSeed; attribute float aL;
      varying float vA, vTint, vSoft;
      void main(){
        vec3 p = position;
        float par = aL < .5 ? ${LAYERS[0].par.toFixed(2)} : aL < 1.5 ? ${LAYERS[1].par.toFixed(2)} : ${LAYERS[2].par.toFixed(2)};
        p.y += uCamY * par;                                              // paralaxe da rolagem
        p.x += sin(uTime * .09 + aSeed.x * 6.283 + p.y * .3) * .24;
        p.z += cos(uTime * .08 + aSeed.y * 6.283) * .24;
        p.y += sin(uTime * .12 + aSeed.z * 6.283) * .35;
        vec4 mv = modelViewMatrix * vec4(p, 1.);
        float depth = -mv.z;
        gl_Position = projectionMatrix * mv;
        vSoft = aL < .5 ? 1. : 0.;
        float base = aL < .5 ? mix(9., 22., aSeed.x) : mix(1.2, 2.6, aSeed.x);
        gl_PointSize = clamp(base * uPR * 5. / max(depth, 1.), 1., (aL < .5 ? 60. : 10.) * uPR);
        vA = (aL < .5 ? .05 + aSeed.y * .07 : aL < 1.5 ? .18 + aSeed.y * .3 : .12 + aSeed.y * .2);
        vA *= smoothstep(.8, 2.5, depth) * (1. - smoothstep(16., 30., depth)) * (.75 + .25 * sin(uTime * .7 + aSeed.x * 30.));
        vA *= uFade;
        vTint = aSeed.z;
      }`,
    fragmentShader: `
      varying float vA, vTint, vSoft;
      void main(){ float r = length(gl_PointCoord - .5) * 2.; if (r > 1.) discard;
        float glow = vSoft > .5 ? smoothstep(1., .55, r) * .8 + (1. - r) * .2 : pow(1. - r, 2.);
        vec3 c = vTint > .955 ? vec3(.63,.94,.12) : mix(vec3(.2,.6,.63), vec3(.56,.83,1.), vTint);
        gl_FragColor = vec4(c, glow * vA);
        #include <colorspace_fragment>
      }`
  }));
  dust.frustumCulled = false; dust.renderOrder = 100;

  // estrelas distantes (como antes), quase paradas na rolagem
  const sp = [];
  for (let i = 0, n = Math.round(1400 * scale); i < n; i++) { const v = new THREE.Vector3().randomDirection().multiplyScalar(40 + rnd() * 30); sp.push(v.x, v.y, v.z); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  const stars = new THREE.Points(sg, new THREE.PointsMaterial({ size: .16, color: '#8fd3ff', transparent: true, opacity: .35, fog: false, depthWrite: false, toneMapped: false }));
  group.add(stars, dust);

  // fundo: navy profundo com um brilho difuso atrás do eixo (não é imagem: um gradiente gerado aqui)
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const x = c.getContext('2d'), gr = x.createRadialGradient(300, 230, 10, 300, 250, 380);
  gr.addColorStop(0, '#0d2d4a'); gr.addColorStop(.45, '#08203a'); gr.addColorStop(1, '#03111d');
  x.fillStyle = gr; x.fillRect(0, 0, 512, 512);
  const background = new THREE.CanvasTexture(c); background.colorSpace = THREE.SRGBColorSpace;

  return {
    group, background,
    setScale(f) { g.setDrawRange(0, Math.round(items.length * f)); sg.setDrawRange(0, Math.round(sp.length / 3 * (.4 + .6 * f))); },
    setFade(f) { U.uFade.value = f; stars.material.opacity = .35 * f; },
    update(time, camY, pr) { U.uTime.value = time; U.uCamY.value = camY; U.uPR.value = pr; stars.position.y = camY * .95; },
    dispose() { group.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); background.dispose(); }
  };
}
