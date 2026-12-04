import * as THREE from 'three';

/* Passagem do "ESPAÇO MAKER." para a hélice.
   As letras da narrativa (texto do DOM) são redesenhadas num canvas e viram pontos na mesma posição de tela.
   Com a rolagem, cada ponto se solta do glifo, gira em volta do eixo e desce por ele até sumir no núcleo.
   No começo o ponto fica preso à posição de tela (o texto não pula); depois segue um caminho no espaço 3D.
   Tudo é função de uT (0..1): rolar para cima recompõe a palavra. */

/** Lê as linhas do título (h2) e devolve pontos em coordenadas de tela normalizadas (-1..1).
    Devolve null se a fonte do título ainda não carregou (o canvas desenharia com outra fonte, mais larga). */
export function sampleWord(h2, frame, limit = 16000) {
  const fonts = [...h2.querySelectorAll('*'), h2].map(el => { const cs = getComputedStyle(el); return `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; });
  const missing = fonts.filter(f => !document.fonts.check(f, h2.textContent));
  if (missing.length) { missing.forEach(f => document.fonts.load(f, h2.textContent)); return null; }
  const W = Math.max(1, frame.width), Hh = Math.max(1, frame.height);
  const k = Math.min(1, 1400 / W);                      // canvas reduzido: a leitura de pixels fica barata
  const c = document.createElement('canvas'); c.width = Math.ceil(W * k); c.height = Math.ceil(Hh * k);
  const g = c.getContext('2d', { willReadFrequently: true }); g.scale(k, k);
  const range = document.createRange(), walker = document.createTreeWalker(h2, NodeFilter.SHOW_TEXT);
  let fontPx = 0, paper = getComputedStyle(h2).color, accent = paper;
  for (let node; (node = walker.nextNode());) {
    const text = node.textContent; if (!text.trim()) continue;
    const el = node.parentElement, cs = getComputedStyle(el), lime = !!el.closest('em');
    range.selectNodeContents(node);
    const r = range.getClientRects()[0] || range.getBoundingClientRect();
    g.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    if ('letterSpacing' in g) g.letterSpacing = cs.letterSpacing;
    g.textBaseline = 'alphabetic';
    g.fillStyle = lime ? '#ff0000' : '#0000ff';        // canais separados: vermelho = lime, azul = papel
    g.fillText(text, r.left - frame.left, r.top - frame.top + g.measureText(text).fontBoundingBoxAscent);
    fontPx = Math.max(fontPx, parseFloat(cs.fontSize));
    if (lime) accent = cs.color; else paper = cs.color;
  }
  const gap = Math.max(2.5, fontPx / 58), step = gap * k;
  const data = g.getImageData(0, 0, c.width, c.height).data, found = [];
  let s = 11; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
  for (let y = step / 2; y < c.height; y += step) for (let x = step / 2; x < c.width; x += step) {
    const jx = x + (rnd() - .5) * step * .2, jy = y + (rnd() - .5) * step * .2;
    const i = (Math.min(c.height - 1, Math.max(0, Math.round(jy))) * c.width + Math.min(c.width - 1, Math.max(0, Math.round(jx)))) * 4;
    if (data[i] > 110 || data[i + 2] > 110) found.push(jx / k, jy / k, data[i] > data[i + 2] ? 1 : 0);
  }
  let count = found.length / 3, fill = 1;
  if (count > limit) {                                   // menos pontos, um pouco maiores: o glifo continua cheio
    for (let i = count - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); for (let q = 0; q < 3; q++) { const t = found[i * 3 + q]; found[i * 3 + q] = found[j * 3 + q]; found[j * 3 + q] = t; } }
    fill = Math.sqrt(count / limit); count = limit;
  }
  const ndc = new Float32Array(count * 2), lime = new Float32Array(count);
  for (let i = 0; i < count; i++) { ndc[i * 2] = found[i * 3] / W * 2 - 1; ndc[i * 2 + 1] = 1 - found[i * 3 + 1] / Hh * 2; lime[i] = found[i * 3 + 2]; }
  return { ndc, lime, count, size: gap * 1.55 * fill, paper, accent };
}

export function createWord() {
  const U = { uT: { value: 0 }, uTime: { value: 0 }, uPR: { value: 1 }, uSize: { value: 4 }, uAxisY: { value: 0 }, uFall: { value: 3.6 },
    uPaper: { value: new THREE.Color('#f5f5f2') }, uLime: { value: new THREE.Color('#a1f01f') } };
  const geometry = new THREE.BufferGeometry();
  const points = new THREE.Points(geometry, new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthTest: false, depthWrite: false,
    vertexShader: `
      uniform float uT, uTime, uPR, uSize, uAxisY, uFall;
      uniform vec3 uPaper, uLime;
      attribute vec2 aNdc; attribute vec3 aSeed; attribute float aLime, aDelay;
      varying vec3 vCol; varying float vA, vSolid;
      void main(){
        float lt = clamp((uT - aDelay) / .62, 0., 1.);
        float dis = smoothstep(0., .22, lt);                         // o glifo se desfaz em pontos
        float e = smoothstep(.1, 1., lt);                            // sucção para o eixo
        vec3 w = position;                                           // ponto da letra no plano do eixo
        w += ((aSeed - .5) * vec3(.9, .5, .9) + vec3(0., .25, 0.)) * dis * (1. - e);
        float r0 = length(w.xz), th0 = atan(w.z, w.x);
        float r = mix(r0, .18 + aSeed.y * .4, pow(e, .7));
        float th = th0 - e * (2.6 + aSeed.z * 1.8);                  // gira em volta do eixo
        float y = mix(w.y, uAxisY - aSeed.x * uFall, e * e);         // e desce por ele
        vec4 clip = projectionMatrix * viewMatrix * vec4(cos(th) * r, y, sin(th) * r, 1.);
        gl_Position = vec4(mix(aNdc, clip.xy / clip.w, smoothstep(0., .3, lt)), 0., 1.);
        float small = clamp((1.1 + aSeed.z * 1.5) * uPR * 7. * 2.6 / max(clip.w, 1.), 1., 6. * uPR);
        gl_PointSize = mix(uSize * uPR, small, dis);
        vec3 ink = mix(uPaper, uLime, aLime), glow = mix(vec3(.56, .83, 1.), vec3(.63, .94, .12), aLime);
        vCol = mix(mix(ink, glow, dis * .7), vec3(.9, .97, 1.), smoothstep(.7, 1., e) * .6);
        vA = smoothstep(0., .03, uT) * (1. - smoothstep(.82, 1., e)) * mix(1., .75 + .25 * sin(uTime * 3. + aSeed.x * 40.), dis);
        vSolid = 1. - dis;
      }`,
    fragmentShader: `
      varying vec3 vCol; varying float vA, vSolid;
      void main(){ float d = length(gl_PointCoord - .5) * 2.; if (d > 1.) discard;
        gl_FragColor = vec4(vCol, mix(pow(1. - d, 1.5), 1. - smoothstep(.7, 1., d), vSolid) * vA);
        #include <colorspace_fragment>
      }`
  }));
  points.frustumCulled = false; points.renderOrder = 70; points.visible = false;
  let ready = false;

  return {
    points,
    get ready() { return ready; },
    /** sample: resultado de sampleWord; camera: câmera no começo da passagem; devolve a altura média das letras */
    set(sample, camera) {
      const n = sample.count, pos = new Float32Array(n * 3), seed = new Float32Array(n * 3), delay = new Float32Array(n);
      const o = camera.getWorldPosition(new THREE.Vector3()), fwd = camera.getWorldDirection(new THREE.Vector3()).setY(0).normalize();
      const v = new THREE.Vector3(); let s = 5, sumY = 0; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
      camera.updateMatrixWorld(); camera.updateProjectionMatrix();
      const axisX = new THREE.Vector3(0, o.y, 0).project(camera).x;
      for (let i = 0; i < n; i++) {
        v.set(sample.ndc[i * 2], sample.ndc[i * 2 + 1], .5).unproject(camera).sub(o).normalize();
        const t = -o.dot(fwd) / Math.max(1e-4, v.dot(fwd));      // plano vertical que passa pelo eixo
        pos.set([o.x + v.x * t, o.y + v.y * t, o.z + v.z * t], i * 3); sumY += o.y + v.y * t;
        seed.set([rnd(), rnd(), rnd()], i * 3);
        delay[i] = .02 + Math.min(1, Math.abs(sample.ndc[i * 2] - axisX) / 1.1) * .16 + rnd() * .06;   // do centro para as pontas
      }
      geometry.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      geometry.setAttribute('aNdc', new THREE.BufferAttribute(sample.ndc, 2));
      geometry.setAttribute('aSeed', new THREE.BufferAttribute(seed, 3));
      geometry.setAttribute('aLime', new THREE.BufferAttribute(sample.lime, 1));
      geometry.setAttribute('aDelay', new THREE.BufferAttribute(delay, 1));
      geometry.setDrawRange(0, n);
      U.uSize.value = sample.size; U.uPaper.value.setStyle(sample.paper); U.uLime.value.setStyle(sample.accent);
      ready = true;
      return n ? sumY / n : 0;
    },
    update(t, time, pr, axisY) {
      U.uT.value = t; U.uTime.value = time; U.uPR.value = pr; U.uAxisY.value = axisY;
      points.visible = ready && t > 0 && t < 1;
    },
    dispose() { geometry.dispose(); points.material.dispose(); }
  };
}
