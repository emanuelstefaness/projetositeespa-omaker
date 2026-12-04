import * as THREE from 'three';
import { H } from './helix.js';
import { cardGeometry, placeCard, cardMaterial, cardShared, cardTex, cardFontsReady, plateTex } from './cards.js';
import { OVER } from '../journal/journal.js';
import { createAxis } from './axis.js';
import { createTrails } from './trails.js';
import { createAtmosphere } from './atmosphere.js';
import { createInteraction } from './interaction.js';
import { createQuality } from './quality.js';
import { createWord, sampleWord } from './word.js';

/* Carrossel helicoidal do laboratório (helice-maker-lab) dentro do site.
   Usa o renderer da narrativa e tem cena e câmera próprias. Só a rolagem do site move a cena:
   t (0..1) é a passagem do "ESPAÇO MAKER." para a hélice, index (0..n-1) é a posição entre os estudos.
   A câmera fica nivelada na altura do card em foco, a 2R do eixo: o visitante nunca vê a hélice de cima. */
const ss = (e0, e1, x) => { const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };
const lerpK = (a, dt) => 1 - Math.pow(1 - a, dt * 60);
const NAVY = '#03121c', FOG = .065;

/** Cor de fundo do começo da passagem (a última da narrativa) e as do gradiente do laboratório. */
const BG = { from: '#063A70', c0: '#0d2d4a', c1: '#08203a', c2: '#03111d' };

export async function createCarousel(renderer, cases, baseDpr) {
  const N = cases.length;
  const scene = new THREE.Scene();
  const rig = new THREE.Object3D(); scene.add(rig);
  const cam = new THREE.PerspectiveCamera(45, 1, .1, 200); rig.add(cam);

  // fundo: do azul da narrativa para o navy com brilho do laboratório, e um clarão no eixo quando as letras chegam
  const bgU = { uFrom: { value: new THREE.Color(BG.from) }, uC0: { value: new THREE.Color(BG.c0) }, uC1: { value: new THREE.Color(BG.c1) }, uC2: { value: new THREE.Color(BG.c2) },
    uMix: { value: 1 }, uGlow: { value: 0 }, uAxis: { value: new THREE.Vector2(.5, .5) }, uAspect: { value: 1 }, uGlowCol: { value: new THREE.Color('#3fb3d0') } };
  const backdrop = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: bgU, depthTest: false, depthWrite: false,
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`,
    fragmentShader: `
      uniform vec3 uFrom, uC0, uC1, uC2, uGlowCol; uniform float uMix, uGlow, uAspect; uniform vec2 uAxis; varying vec2 vUv;
      void main(){
        vec2 p = vec2(vUv.x, 1. - vUv.y) * 512.;
        float r = clamp(distance(p, vec2(300., 240.)) / 380., 0., 1.);
        vec3 grad = r < .45 ? mix(uC0, uC1, r / .45) : mix(uC1, uC2, (r - .45) / .55);
        vec3 c = mix(uFrom, grad, uMix);
        vec2 q = (vUv - uAxis) * vec2(uAspect, 1.);
        c += uGlowCol * uGlow * exp(-(q.x * q.x * 22. + q.y * q.y * 2.2));
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }`
  }));
  backdrop.frustumCulled = false; backdrop.renderOrder = -1000; scene.add(backdrop);

  // cards
  const images = await Promise.all(cases.map(c => new Promise(resolve => { const img = new Image(); img.onload = () => resolve(img); img.onerror = () => resolve(null); img.src = c.image; })));
  // fontes dos cards e a do título final (Manrope 650), para a palavra virar partículas sem esperar
  await Promise.all([cardFontsReady(), Promise.race([document.fonts.load('650 100px Manrope', 'ESPAÇO MAKER.'), new Promise(r => setTimeout(r, 2500))]).catch(() => {})]);
  cardShared.uR.value = H.R; cardShared.uSlope.value = H.drop / H.step / H.R;
  cardShared.uFog.value.set(NAVY); cardShared.uFogD.value = FOG * .7;
  const cardGeo = cardGeometry();
  const anisotropy = renderer.capabilities.getMaxAnisotropy();
  const cards = cases.map((c, i) => {
    const m = new THREE.Mesh(cardGeo, cardMaterial(i));
    m.material.uniforms.tMap.value = cardTex([c.title, c.sub || '', c.category || ''], i, images, anisotropy);
    m.userData.i = i; placeCard(m, i); m.userData.home = m.position.clone(); scene.add(m); return m;
  });

  // eixo, trilhas, atmosfera, interação e a palavra
  const atmosphere = createAtmosphere(); scene.add(atmosphere.group);
  const interaction = createInteraction(); scene.add(interaction.group);
  const axis = createAxis(4, -(N - 1) * H.drop - 4); scene.add(axis.group);
  const trails = createTrails(); scene.add(trails.group);
  const word = createWord(); scene.add(word.points);
  const applyScale = f => { atmosphere.setScale(f); interaction.setScale(f); axis.setScale(f); trails.setScale(f); };
  const quality = createQuality(renderer, applyScale, baseDpr);

  let width = 1, height = 1;
  function resize(w, h) {
    width = w; height = h;
    const a = w / h; cam.aspect = a; cam.fov = a < .9 ? 62 : 45;
    cam.setViewOffset(w, h, w >= 900 ? -w * .025 : 0, 0, w, h);
    cam.updateProjectionMatrix();
    bgU.uAspect.value = a;
  }

  const mouse = new THREE.Vector2(), ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), axisP = new THREE.Vector3();
  let hovered = -1, last = performance.now(), flow = 0, prevS = 0, lastFlexS = 0, wordY = 1.2, sampledFor = '', sCur = 0;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /** Pose da câmera para a posição s na hélice; dolly > 1 afasta a câmera (usado na entrada). */
  function pose(s, dolly = 1) {
    const angle = -s * H.step + .29, R = H.R * 2 * dolly, cameraY = -s * H.drop;
    rig.position.set(Math.cos(angle) * R, cameraY, Math.sin(angle) * R);
    rig.lookAt(0, cameraY, 0); rig.rotateY(Math.PI);
    const need = H.CW / (.6 * 2 * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * cam.aspect);
    cam.position.set(reduce ? 0 : mouse.x * .18, reduce ? 0 : -mouse.y * .06, Math.max(0, need - H.R));
    rig.updateMatrixWorld(true);
    return cameraY;
  }
  const DOLLY = 1.3;

  /** Converte o título "ESPAÇO MAKER." (DOM) em partículas na posição exata de tela. */
  function prepareWord(h2, frame) {
    const key = `${Math.round(frame.width)}x${Math.round(frame.height)}`;
    if (!h2 || sampledFor === key) return;
    const m = mouse.clone(); mouse.set(0, 0); pose(0, DOLLY); mouse.copy(m);
    const sample = sampleWord(h2, frame, 16000);
    if (!sample?.count) return;
    wordY = word.set(sample, cam); sampledFor = key;
  }

  /** t: passagem (0..1); index: posição contínua entre os estudos (0..N-1) */
  function render(t, index) {
    const now = performance.now(), elapsed = (now - last) / 1000, dt = Math.min(.05, elapsed); last = now;
    quality.activate(); quality.frame(elapsed);
    // estação a estação: devagar perto de cada estudo, sem travar
    const seg = Math.min(N - 2, Math.floor(index)), f = index - seg;
    const s = Math.max(0, Math.min(N - 1, seg + f - .65 * Math.sin(f * Math.PI * 2) / (Math.PI * 2))); sCur = s;
    const enter = ss(.1, .95, t);
    const cameraY = pose(s, 1 + (DOLLY - 1) * (1 - enter));
    const time = reduce ? 0 : now / 1000, pr = renderer.getPixelRatio();
    if (!reduce) cardShared.uTime.value = time;
    renderer.getDrawingBufferSize(cardShared.uRes.value);

    // passagem: letras → eixo → sistema
    const arrive = Math.min(2, Math.max(-1, wordY - .9));
    word.update(Math.min(1, t / .62), time, pr, arrive);
    axis.setReveal(ss(.18, .75, t), arrive, t < 1 ? Math.sin(Math.PI * Math.min(1, Math.max(0, (t - .15) / .6))) * .45 : 0);
    atmosphere.setFade(ss(.25, .8, t));
    trails.setReveal(ss(.4, .95, t));
    bgU.uMix.value = ss(.05, .55, t);
    bgU.uGlow.value = t < 1 ? Math.sin(Math.PI * Math.min(1, Math.max(0, (t - .12) / .7))) * .22 : 0;
    axisP.set(0, cameraY, 0).project(cam); bgU.uAxis.value.set(axisP.x * .5 + .5, axisP.y * .5 + .5);

    const vel = Math.min(3, Math.abs(s - prevS) / Math.max(dt, 1e-3)); prevS = s;
    if (!reduce) flow += dt * .008 * (1 + vel);
    const vSigned = reduce ? 0 : Math.max(-1, Math.min(1, (s - lastFlexS) / Math.max(dt, 1e-3) * .6)); lastFlexS = s;
    cardShared.uFlex.value += (vSigned - cardShared.uFlex.value) * lerpK(.06, dt);
    axis.update(time, s / Math.max(1, N - 1), pr); trails.update(time, flow, pr); atmosphere.update(time, cameraY, pr);

    const order = cards.map(m => [m, m.position.distanceToSquared(rig.position)]).sort((a, b) => b[1] - a[1]);
    order.forEach(([m], i) => { m.renderOrder = i; });
    cards.forEach((m, i) => {
      const u = m.material.uniforms, rv = ss(.48 + .06 * i, .78 + .04 * i, t);
      // os cards nascem perto do eixo e se abrem até a órbita
      const home = m.userData.home, k = .45 + .55 * (1 - Math.pow(1 - rv, 3));
      m.position.set(home.x * k, home.y, home.z * k); m.scale.setScalar(.8 + .2 * rv);
      u.uReveal.value = rv;
      const dc = m.position.distanceTo(rig.position);
      u.uOp.value = .68 + .32 * ss(H.R * 3, H.R * 1.3, dc);
      const focus = 1 - ss(.08, 1.05, Math.abs(i - s));
      u.uFocus.value = reduce ? focus : u.uFocus.value + (focus - u.uFocus.value) * lerpK(.14, dt);
      u.uHover.value += ((i === hovered ? 1 : 0) - u.uHover.value) * lerpK(.12, dt);
    });
    const on = tr ? applyCard(t) : 1;
    const act = tr ? tr.i : Math.round(s), cu = cards[act].material.uniforms;
    interaction.update(time, cards[act], act, cu.uFocus.value, dt, pr, hovered === act, reduce, cardShared.uFlex.value, on * cu.uFocus.value * cu.uReveal.value);
    renderer.render(scene, cam);
    return { active: act, s, tier: quality.tier };
  }

  /* Entrada no card (caderno da área, src/journal). tr.u vai de 0 (exposição) a 1 (diante do card).
     A pose da exposição é calculada ao vivo a cada quadro; a câmera vai dela até ficar de frente para o card,
     a uma distância em que ele passa das bordas da tela (OVER). O card se aplana e troca o texto pela placa
     (a imagem nítida, o mesmo canvas que o HTML mostra por cima). Eixo e trilhas somem na névoa. */
  let tr = null;
  const vE = new THREE.Vector3(), vN = new THREE.Vector3(), vF = new THREE.Vector3(), vL = new THREE.Vector3(), vD = new THREE.Vector3(), qE = new THREE.Quaternion();
  const smoother = u => u * u * u * (u * (u * 6 - 15) + 10);
  function applyCard(t) {
    const u = tr.u, e = smoother(u), look = smoother(Math.min(1, u * 1.3));
    rig.updateMatrixWorld(true); cam.getWorldPosition(vE); cam.getWorldQuaternion(qE); vD.set(0, 0, -1).applyQuaternion(qE);
    const m = cards[tr.i], c = m.position; vN.set(c.x, 0, c.z).normalize();
    const dist = H.CH / (2 * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * OVER * Math.max(1, cam.aspect / 1.6));
    vF.copy(c).addScaledVector(vN, dist);
    vL.copy(vE).addScaledVector(vD, vE.distanceTo(c)).lerp(c, look);
    rig.position.lerpVectors(vE, vF, e); rig.lookAt(vL); rig.rotateY(Math.PI); cam.position.set(0, 0, 0); rig.updateMatrixWorld(true);
    const off = width >= 900 ? width * .025 : 0; cam.setViewOffset(width, height, -off * (1 - e), 0, width, height); cam.updateProjectionMatrix();
    const sel = m.material.uniforms;
    sel.uFocus.value = 1; sel.uHover.value = 0; sel.uOp.value = 1;
    sel.uFlat.value = ss(.15, .85, u); sel.uPlate.value = ss(.4, .9, u); sel.uReveal.value = tr.html ? 0 : 1; m.renderOrder = 999;
    const gone = ss(0, .55, u);
    cards.forEach((o, k) => { if (k === tr.i) return; const q = o.material.uniforms; q.uOp.value *= 1 - .8 * gone; q.uReveal.value *= 1 - .75 * ss(.1, .6, u); q.uHover.value = 0; });
    axis.setOpacity(1 - ss(.05, .6, u)); trails.setOpacity(1 - ss(0, .5, u)); atmosphere.setFade(ss(.25, .8, t) * (1 - .55 * ss(.55, 1, u)));
    return 1 - ss(0, .3, u);
  }
  function openCard(i) {
    if (!cards[i]) return null;
    tr?.plate.texture.dispose(); hovered = -1;
    const plate = plateTex(images[i], anisotropy); cards[i].material.uniforms.tPlate.value = plate.texture;
    tr = { i, u: 0, html: false, plate }; return plate.canvas;
  }
  function closeCard() {
    if (!tr) return;
    const u = cards[tr.i].material.uniforms; u.uFlat.value = 0; u.uPlate.value = 0; u.tPlate.value = null; tr.plate.texture.dispose(); tr = null;
    axis.setOpacity(1); trails.setOpacity(1); resize(width, height);
  }

  /** Retângulo do card i na tela (px do viewport), para a transição card → página da área. */
  const corner = new THREE.Vector3();
  function rect(i) {
    const m = cards[i]; if (!m) return null;
    m.updateMatrixWorld();
    const b = m.geometry.boundingBox, r = renderer.domElement.getBoundingClientRect();
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (let k = 0; k < 8; k++) {
      corner.set(k & 1 ? b.max.x : b.min.x, k & 2 ? b.max.y : b.min.y, k & 4 ? b.max.z : b.min.z).applyMatrix4(m.matrixWorld).project(cam);
      x0 = Math.min(x0, corner.x); x1 = Math.max(x1, corner.x); y0 = Math.min(y0, corner.y); y1 = Math.max(y1, corner.y);
    }
    return { left: r.left + (x0 + 1) / 2 * r.width, right: r.left + (x1 + 1) / 2 * r.width, top: r.top + (1 - y1) / 2 * r.height, bottom: r.top + (1 - y0) / 2 * r.height };
  }

  function pick(clientX, clientY) {
    const r = renderer.domElement.getBoundingClientRect();
    ndc.set((clientX - r.left) / r.width * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, cam);
    const hit = ray.intersectObjects(cards.filter(m => m.material.uniforms.uReveal.value > .9))[0];
    return hit ? hit.object.userData.i : null;
  }

  return {
    scene, camera: cam, resize, render, pick, rect, prepareWord, word, openCard, closeCard,
    setCard(u, html) { if (tr) { tr.u = u; tr.html = html; } },
    get position() { return sCur; },
    hover(i) { hovered = i == null ? -1 : i; },
    pointer(nx, ny) { mouse.set(nx, ny); },
    leave() { quality.deactivate(); },
    async compile() { pose(0, DOLLY); try { await renderer.compileAsync(scene, cam); } catch { /* compila no primeiro quadro */ } },
    dispose() {
      [atmosphere, interaction, axis, trails, word].forEach(o => o.dispose());
      cards.forEach(m => { m.material.uniforms.tMap.value?.dispose(); m.material.dispose(); });
      cardGeo.dispose(); backdrop.geometry.dispose(); backdrop.material.dispose();
    }
  };
}
