import * as THREE from 'three';
/* Laboratório: igual a espaco-maker/src/helix (controles de revelação) + setOpacity para a entrada no card (jornal, 2026-12-04). */


/* Eixo central sem superfície: núcleo de partículas, 3 filamentos principais, 6 fios finos em contra-torção,
   uma malha translúcida de 12 lados e uma névoa luminosa. Tudo gira junto (group.rotation.y) com a rolagem,
   então as partículas presas aos filamentos nunca se soltam deles. */
const TWIST = 1.6;                       // giro dos filamentos por unidade de altura
const FIL_R = .55, LAT_R = .95;

/* Revelação: o eixo nasce na altura uY0 (onde as letras chegam) e cresce para cima e, mais longe, para baixo.
   uCharge acende o eixo enquanto as letras entram nele. */
const fade = `uniform float uReveal, uY0, uCharge, uAll;
float endFade(float y){
  float up = uReveal * (uTop - uY0 + 2.), dn = pow(uReveal, .8) * (uY0 - uBot + 2.);
  float grow = (1. - smoothstep(uY0 + up - 1.4, uY0 + up + .01, y)) * smoothstep(uY0 - dn - .01, uY0 - dn + 1.4, y);
  return smoothstep(uBot,uBot+1.6,y)*smoothstep(uTop,uTop-1.6,y)*grow*(1. + uCharge * 1.6)*uAll;}`;

export function createAxis(top, bot, count = 9000) {
  const group = new THREE.Group();
  const U = { uTime: { value: 0 }, uTop: { value: top }, uBot: { value: bot }, uPR: { value: 1 }, uReveal: { value: 1 }, uY0: { value: 0 }, uCharge: { value: 0 }, uAll: { value: 1 } };
  const Hh = top - bot;
  let s = 7; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;

  /* Partículas. aD: ângulo, raio, altura inicial, velocidade de subida. aM: tamanho, cor, presa ao filamento (0/1). */
  const aD = new Float32Array(count * 4), aM = new Float32Array(count * 3);
  for (let k = 0; k < count; k++) {
    const t = rnd();
    let ang, rad, sp, size, col, bound = 0;
    if (t < .35) { ang = rnd() * 6.283; rad = .24 * Math.sqrt(rnd()); sp = .25 + rnd() * .35; size = .7 + rnd() * .5; col = 0; }
    else if (t < .75) { ang = (k % 3) * 2.0944 + (rnd() - .5) * .35; rad = FIL_R + (rnd() - .5) * .14; sp = .1 + rnd() * .14; size = .8 + rnd() * .7; col = 1; bound = 1; }
    else { ang = rnd() * 6.283; rad = .3 + rnd() * .75; sp = .04 + rnd() * .1; size = .6 + rnd() * .6; col = rnd() < .08 ? 3 : 2; }
    aD.set([ang, rad, top - rnd() * Hh, sp], k * 4);
    aM.set([size, col, bound], k * 3);
  }
  const pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3));
  pg.setAttribute('aD', new THREE.BufferAttribute(aD, 4));
  pg.setAttribute('aM', new THREE.BufferAttribute(aM, 3));
  const points = new THREE.Points(pg, new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `
      uniform float uTime, uTop, uBot, uPR; attribute vec4 aD; attribute vec3 aM;
      varying vec3 vCol; varying float vA;
      ${fade}
      void main(){
        float H = uTop - uBot;
        float y = uTop - mod(uTop - (aD.z + uTime * aD.w), H);                  // sobe e volta ao pé
        float ang = aD.x + y * mix(.6, ${TWIST.toFixed(2)}, aM.z) + uTime * .15 * (1. - aM.z);
        float r = aD.y * (1. + .04 * sin(y * 2.1 + uTime * .8 + aD.x));
        vec4 mv = modelViewMatrix * vec4(cos(ang) * r, y, sin(ang) * r, 1.);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp(aM.x * 2.6 * uPR * 7. / -mv.z, 1., 6. * uPR);
        vCol = aM.y < .5 ? vec3(.9,.97,1.) : aM.y < 1.5 ? vec3(.56,.83,1.) : aM.y < 2.5 ? vec3(.2,.6,.63) : vec3(.63,.94,.12);
        vA = (aM.y < .5 ? .55 : aM.y < 1.5 ? .5 : .32) * (.7 + .3 * sin(uTime * 1.3 + aD.x * 31.)) * endFade(y);
      }`,
    fragmentShader: `
      varying vec3 vCol; varying float vA;
      void main(){ float d = length(gl_PointCoord - .5) * 2.; if (d > 1.) discard;
        gl_FragColor = vec4(vCol, pow(1. - d, 1.6) * vA);
        #include <colorspace_fragment>
      }`
  }));
  points.frustumCulled = false;

  /* Névoa luminosa: poucos pontos grandes e quase transparentes ao longo do núcleo. */
  const hn = 110, hp = new Float32Array(hn * 3), hs = new Float32Array(hn);
  for (let k = 0; k < hn; k++) { const a = rnd() * 6.283, r = rnd() * .5; hp.set([Math.cos(a) * r, bot + rnd() * Hh, Math.sin(a) * r], k * 3); hs[k] = rnd(); }
  const hg = new THREE.BufferGeometry();
  hg.setAttribute('position', new THREE.BufferAttribute(hp, 3)); hg.setAttribute('aS', new THREE.BufferAttribute(hs, 1));
  const haze = new THREE.Points(hg, new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `uniform float uTime, uTop, uBot, uPR; attribute float aS; varying float vA; ${fade}
      void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mv;
        gl_PointSize = (90. + aS * 110.) * uPR * 7. / -mv.z; vA = (.035 + .03 * sin(uTime * .4 + aS * 20.)) * endFade(position.y); }`,
    fragmentShader: `varying float vA; void main(){ float d = length(gl_PointCoord - .5) * 2.; if (d > 1.) discard;
        gl_FragColor = vec4(.22,.55,.78, pow(1. - d, 2.2) * vA);
        #include <colorspace_fragment>
      }`
  }));
  haze.frustumCulled = false;

  /* Linhas: filamentos com pulsos que sobem, fios finos e malha. aT = posição ao longo da linha (0..1). */
  const lineMat = (color, base, pulse, seed) => new THREE.ShaderMaterial({
    uniforms: { ...U, uCol: { value: new THREE.Color(color) }, uBase: { value: base }, uPulse: { value: pulse }, uSeed: { value: seed } },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `uniform float uTop, uBot; attribute float aT; varying float vT, vF; ${fade}
      void main(){ vT = aT; vF = endFade(position.y); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: `uniform vec3 uCol; uniform float uTime, uBase, uPulse, uSeed; varying float vT, vF;
      void main(){ float p = pow(fract(vT * 3. - uTime * .09 + uSeed), 14.);
        gl_FragColor = vec4(uCol, (uBase + p * uPulse) * vF);
        #include <colorspace_fragment>
      }`
  });
  const helixLine = (r, a0, tw, color, base, pulse, seed) => {
    const n = Math.ceil(Hh / .03), pos = new Float32Array((n + 1) * 3), t = new Float32Array(n + 1);
    for (let i = 0; i <= n; i++) { const y = bot + Hh * i / n, a = a0 + y * tw, rr = r * (1 + .05 * Math.sin(y * 2.3 + a0)); pos.set([Math.cos(a) * rr, y, Math.sin(a) * rr], i * 3); t[i] = i / n; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aT', new THREE.BufferAttribute(t, 1));
    return new THREE.Line(g, lineMat(color, base, pulse, seed));
  };
  for (let j = 0; j < 3; j++) group.add(helixLine(FIL_R, j * 2.0944, TWIST, '#8fd3ff', .28, .9, j * .31));
  for (let j = 0; j < 6; j++) group.add(helixLine(.82, j * 1.047 + .5, -TWIST * .7, '#2f9aa0', .14, .35, j * .17 + .5));

  // malha: anéis de 12 lados a cada 0,5 e diagonais entre anéis vizinhos
  const segs = [], ts = [], rings = Math.floor(Hh / .5);
  const P = (i, m) => { const y = bot + i * .5, a = m * Math.PI / 6 + y * .5; return [Math.cos(a) * LAT_R, y, Math.sin(a) * LAT_R]; };
  for (let i = 0; i <= rings; i++) for (let m = 0; m < 12; m++) {
    segs.push(...P(i, m), ...P(i, m + 1)); ts.push(i / rings, i / rings);
    if (i < rings) { segs.push(...P(i, m), ...P(i + 1, m + 1)); ts.push(i / rings, (i + 1) / rings); }
  }
  const lg = new THREE.BufferGeometry();
  lg.setAttribute('position', new THREE.Float32BufferAttribute(segs, 3)); lg.setAttribute('aT', new THREE.Float32BufferAttribute(ts, 1));
  group.add(new THREE.LineSegments(lg, lineMat('#3fb3b0', .09, .12, .2)));

  group.add(haze, points);
  group.traverse(o => { o.renderOrder = -10; });   // antes dos cards: aparece através do vidro

  return {
    group,
    /** f: fração das partículas desenhadas (nível de qualidade); a ordem é aleatória, então a redução é uniforme */
    setScale(f) { pg.setDrawRange(0, Math.round(count * f)); },
    update(time, scroll, pr) { U.uTime.value = time; U.uPR.value = pr; group.rotation.y = scroll * Math.PI * .5; },
    /** reveal 0..1: quanto do eixo já apareceu a partir de y0; charge: brilho extra da chegada das letras */
    /** Laboratório (jornal): presença geral do eixo, 0..1, para ele sumir na atmosfera ao entrar num card. */
    setOpacity(o) { U.uAll.value = o; },
    setReveal(reveal, y0 = 0, charge = 0) { U.uReveal.value = reveal; U.uY0.value = y0; U.uCharge.value = charge; },
    dispose() { group.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); }
  };
}
