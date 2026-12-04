import * as THREE from 'three';
/* Laboratório: igual a espaco-maker/src/helix/cards.js (card de área: texto no centro, imagem desfocada ao fundo),
   mais o necessário para a entrada no card (jornal, 2026-12-04):
   - focus acima de 1 aplana o card (sem curva, inclinação nem ondulação): ele fica alinhado à câmera;
   - tPlate/uPlate trocam a textura do card pela "placa" (a imagem nítida, sem texto), que vira a imagem do jornal. */

import { H, k, at, cardTheta } from './helix.js';

/* Card curvo: um plano subdividido dobrado sobre o cilindro do eixo (raio H.R).
   Espaço local do card: origem no centro do card sobre o cilindro, +z para fora (radial), +x na tangente.
   A largura vira ângulo (x / R), então todo vértice fica a exatamente R do eixo.
   A altura acompanha a inclinação da hélice: as bordas de cima e de baixo seguem a mesma espiral das trilhas.
   A dobra é feita uma vez na CPU, para o clique (raycast) acertar a forma real. */
export function cardGeometry(segX = 64, segY = 16) {
  const g = new THREE.PlaneGeometry(H.CW, H.CH, segX, segY);
  const p = g.attributes.position, n = g.attributes.normal, ax = new Float32Array(p.count), av = new Float32Array(p.count);
  const slope = k() / H.R;                       // altura por unidade de arco
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), a = x / H.R;
    ax[i] = x; av[i] = y;
    p.setXYZ(i, H.R * Math.sin(a), y - x * slope, H.R * Math.cos(a) - H.R);
    n.setXYZ(i, Math.sin(a), 0, Math.cos(a));     // normal radial por vértice
  }
  g.setAttribute('aX', new THREE.BufferAttribute(ax, 1)); g.setAttribute('aV', new THREE.BufferAttribute(av, 1));
  g.computeBoundingBox(); g.computeBoundingSphere();
  return g;
}

/** Coloca o card i na hélice: centro sobre o cilindro, frente (+z local) para fora. */
export function placeCard(mesh, i) {
  const [x, y, z] = at(cardTheta(i));
  mesh.position.set(x, y, z);
  mesh.lookAt(x * 2, y, z * 2);
}

/* Forma orgânica do card, calculada na GPU a cada quadro (a dobra da CPU fica só para o clique).
   Sobre a curva do cilindro entram: um giro leve no plano, bordas que ondulam, inclinação (topo para dentro),
   torção de fita e uma ondulação lenta; a velocidade da rolagem (uFlex) dobra as pontas como uma lâmina flexível.
   Cada card tem a sua semente; o card em foco fica mais sereno para o texto continuar legível.
   Precisa dos uniforms uR, uSlope, uTime, uFlex declarados no shader que inclui este trecho. */
export const DEFORM = `
vec3 cardDeform(vec2 q, float seed, float focus, out vec3 nrm){
  float flt = clamp(focus - 1., 0., 1.); focus = min(focus, 1.);   // flt: card aplanado (entrada no jornal)
  float calm = mix(1., .45, focus) * (1. - flt);
  float roll = sin(seed * 2.3) * .07 * mix(1., .3, focus) * (1. - flt);
  q = mat2(cos(roll), sin(roll), -sin(roll), cos(roll)) * q;
  q.y += sin(q.x * 2.1 + uTime * .55 + seed) * .035 * calm;
  q.x += sin(q.y * 2.6 + uTime * .4 + seed * 1.7) * .02 * calm;
  float a = q.x / uR;
  nrm = vec3(sin(a), 0., cos(a));
  vec3 p = vec3(uR * sin(a), q.y - q.x * uSlope * mix(1., .35, focus) * (1. - flt), uR * cos(a) - uR);
  float lean = (.1 + .06 * sin(seed * 3.1)) * calm;
  float twist = sin(seed * 1.7) * .25 * calm;
  float wave = sin(q.x * 1.7 + q.y * 1.3 + uTime * .6 + seed) * .06 + sin(q.x * .9 - uTime * .35 + seed * 2.) * .04;
  float flex = uFlex * q.x * q.x * .12 * (1. - flt);
  p += nrm * (-q.y * lean + q.y * q.x * twist * .35 + wave * calm + flex);
  nrm = normalize(mix(nrm, vec3(0., 0., 1.), flt));
  return mix(p, vec3(q, 0.), flt);
}`;

/* Vidro do card: cantos arredondados, sem contorno duro; o card em foco fica nítido e opaco. */
export const CORNER = .16;
export const cardShared = { uTime: { value: 0 }, uFog: { value: new THREE.Color() }, uFogD: { value: .04 }, uSlope: { value: 0 }, uRes: { value: new THREE.Vector2(1, 1) },
  uR: { value: H.R }, uFlex: { value: 0 } };
export function cardMaterial(i) {
  return new THREE.ShaderMaterial({
    uniforms: { ...cardShared, tMap: { value: null }, uOp: { value: 1 }, uFocus: { value: 0 }, uHover: { value: 0 }, uSeed: { value: i * 1.37 }, uReveal: { value: 1 }, uFlat: { value: 0 }, tPlate: { value: null }, uPlate: { value: 0 } },
    transparent: true, depthWrite: true, side: THREE.DoubleSide,
    vertexShader: `
      attribute float aX, aV;
      varying vec2 vUv; varying float vZ; varying vec3 vN, vV;
      uniform float uTime, uSeed, uHover, uFocus, uSlope, uR, uFlex, uFlat;
      ${DEFORM}
      void main() {
        vUv = uv;
        vec3 nrm;
        vec3 p = cardDeform(vec2(aX, aV), uSeed, uFocus + uFlat, nrm);
        p += nrm * uHover * .08;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        vZ = -mv.z; vV = mv.xyz; vN = normalMatrix * nrm;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform sampler2D tMap, tPlate; uniform vec3 uFog; uniform vec2 uRes; uniform float uOp, uFocus, uHover, uTime, uSeed, uReveal, uPlate;
      varying vec2 vUv; varying float vZ; varying vec3 vN, vV;
      void main(){
        vec2 uv = gl_FrontFacing ? vUv : vec2(1. - vUv.x, vUv.y);
        vec4 c = texture2D(tMap, uv);
        float mist = smoothstep(4.5, 13., vZ);
        vec3 lit = c.rgb * mix(.20, .95, uFocus);
        lit = mix(lit, lit * vec3(.72, .9, 1.12), (1. - uFocus) * .5);           // vizinhos: vidro frio
        lit = mix(lit, uFog, mist * .78);
        // cantos arredondados (distância com sinal até a borda, em unidades da cena)
        vec2 hs = vec2(${(H.CW / 2).toFixed(3)}, ${(H.CH / 2).toFixed(3)}), qs = (uv - .5) * hs * 2.;
        vec2 dd = abs(qs) - (hs - ${CORNER});
        float sd = length(max(dd, 0.)) + min(max(dd.x, dd.y), 0.) - ${CORNER};
        if (sd > 0.) discard;
        float d = -sd;
        // luz de borda: mais forte no canto superior esquerdo, segue o contorno arredondado
        vec2 q = (uv - .5) * vec2(1.6, 1.);
        float rim = exp(-d / .03);
        vec2 dir = normalize(q + 1e-4);
        float a1 = pow(max(0., dot(dir, normalize(vec2(-1.6, 1.)))), 4.);
        float ang = uTime * .22 + uSeed; float a2 = pow(max(0., dot(dir, vec2(cos(ang), sin(ang)))), 16.) * .45;
        float lime = rim * (.03 + a1 * 1.15 + a2) * max(uFocus, uHover * .6) * (1. - uPlate);
        float fres = pow(1. - abs(dot(normalize(vN), normalize(-vV))), 3.);
        lit += vec3(.63, .94, .12) * lime * 1.5;
        lit += vec3(.56, .83, 1.) * (rim * .12 + fres * .07) * (1. - uFocus) * (1. - mist);
        lit += vec3(.75, .88, 1.) * smoothstep(.8, 1., uv.y) * .035;               // brilho de vidro no topo
        // lado esquerdo da tela (texto editorial): vizinhos recuam para não competir com a leitura
        float side = mix(smoothstep(.02, .34, gl_FragCoord.x / uRes.x), 1., uFocus);
        lit *= mix(.35, 1., side);
        float soft = smoothstep(0., .012, d) * mix(mix(.7, 1., smoothstep(0., .22, d)), 1., uFocus);   // borda do vidro mais leve
        // placa (entrada no jornal): a imagem pura, sem luz nem vidro, igual ao <canvas> que o HTML mostra por cima
        lit = mix(lit, texture2D(tPlate, uv).rgb, uPlate);
        float al = max(mix(.72, 1., uFocus) * uOp * mix(.45, 1., side) * soft, lime * smoothstep(0., .012, d));
        gl_FragColor = vec4(lit, mix(al, 1., uPlate) * uReveal);
        #include <colorspace_fragment>
      }`
  });
}

/* Textura do card: 1536×960, para o texto continuar nítido na curva.
   Desde 2026-12-04 (cards de área): a imagem vira fundo desfocado e meio transparente, e o texto fica no centro,
   com um botão "Explorar" desenhado na própria textura (o clique é tratado pelo raycast do card inteiro).
   Os pesos da Manrope são carregados antes de desenhar; sem eles o texto caía numa serifada. */
const FONT = '"Manrope", "DM Sans", system-ui, sans-serif';
export const cardFontsReady = () => Promise.race([
  Promise.all(['400 26px Manrope', '500 22px Manrope', '600 68px Manrope'].map(f => document.fonts.load(f))),
  new Promise(r => setTimeout(r, 2500))
]).catch(() => {});

/** Desenha a imagem cobrindo o card, desfocada. Usa ctx.filter quando existe; senão reduz e amplia (borra igual). */
function blurred(g, img, blur) {
  const s = Math.max(1024 / img.width, 640 / img.height) * 1.08, w = img.width * s, h = img.height * s, x = (1024 - w) / 2, y = (640 - h) / 2;
  g.filter = `blur(${blur}px)`;
  if (g.filter === `blur(${blur}px)`) { g.drawImage(img, x, y, w, h); g.filter = 'none'; return; }
  const k = 1 / (blur * .9), t = document.createElement('canvas'); t.width = Math.ceil(w * k); t.height = Math.ceil(h * k);
  t.getContext('2d').drawImage(img, 0, 0, t.width, t.height); g.imageSmoothingQuality = 'high'; g.drawImage(t, x, y, w, h);
}

/** Quebra o título em no máximo 2 linhas, reduzindo a fonte até caber em maxW. */
function fitTitle(g, text, maxW) {
  for (let size = 70; size >= 44; size -= 2) {
    g.font = `600 ${size}px ${FONT}`;
    const words = text.split(' '), lines = [''];
    for (const w of words) { const t = lines[lines.length - 1] ? `${lines[lines.length - 1]} ${w}` : w; if (g.measureText(t).width <= maxW || !lines[lines.length - 1]) lines[lines.length - 1] = t; else lines.push(w); }
    if (lines.length <= 2 && lines.every(l => g.measureText(l).width <= maxW)) return { size, lines };
  }
  return { size: 44, lines: [text] };
}

export function cardTex([title, sub, label], i, images, anisotropy = 1) {
  const S = 1.5, c = document.createElement('canvas'); c.width = 1024 * S; c.height = 640 * S;
  const g = c.getContext('2d'); g.scale(S, S);
  g.fillStyle = '#071a30'; g.fillRect(0, 0, 1024, 640);
  const img = images[i % images.length];
  if (img) { blurred(g, img, 5); g.globalCompositeOperation = 'screen'; g.globalAlpha = .35; blurred(g, img, 14); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }   // nítido-desfocado + halo de luz
  // véu: mais escuro no centro (leitura do texto), deixando a imagem aparecer nas bordas
  const v = g.createRadialGradient(512, 330, 40, 512, 330, 600); v.addColorStop(0, 'rgba(4,16,30,.62)'); v.addColorStop(.55, 'rgba(4,16,30,.32)'); v.addColorStop(1, 'rgba(4,16,30,.05)');
  g.fillStyle = v; g.fillRect(0, 0, 1024, 640);
  // texto centralizado: rótulo, título (até 2 linhas), subtítulo e botão
  const { size, lines } = fitTitle(g, title, 820), lh = size * 1.08;
  const block = 22 + 30 + lines.length * lh + 26 + 26 + 46 + 60;
  let y = 320 - block / 2;
  g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  const spaced = v => { if ('letterSpacing' in g) g.letterSpacing = v; };
  g.fillStyle = '#a1f01f'; g.font = `500 22px ${FONT}`; spaced('4px'); y += 22; g.fillText(label || `ÁREA ${String(i + 1).padStart(2, '0')}`, 512, y);
  g.fillStyle = '#f5f5f2'; g.font = `600 ${size}px ${FONT}`; spaced('-1px'); y += 30;
  for (const l of lines) { y += lh * .86; g.fillText(l, 512, y); y += lh * .14; }
  g.fillStyle = 'rgba(245,245,242,.8)'; g.font = `400 26px ${FONT}`; spaced('0px'); y += 26 + 22; g.fillText(sub, 512, y);
  // botão: pílula com contorno lime, texto e seta
  y += 46; const bw = 250, bh = 60, bx = 512 - bw / 2;
  g.beginPath(); g.roundRect ? g.roundRect(bx, y, bw, bh, 30) : g.rect(bx, y, bw, bh);
  g.fillStyle = 'rgba(161,240,31,.12)'; g.fill(); g.strokeStyle = '#a1f01f'; g.lineWidth = 2.5; g.stroke();
  g.fillStyle = '#a1f01f'; g.font = `600 21px ${FONT}`; spaced('3px'); g.textAlign = 'left';
  const tw = g.measureText('EXPLORAR').width, tx = 512 - (tw + 30) / 2;
  g.fillText('EXPLORAR', tx, y + 38);
  const ax = tx + tw + 12, ay = y + 30;
  g.beginPath(); g.moveTo(ax, ay + 8); g.lineTo(ax + 16, ay - 8); g.moveTo(ax + 4, ay - 8); g.lineTo(ax + 16, ay - 8); g.lineTo(ax + 16, ay + 4); g.stroke();
  spaced('0px');
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = anisotropy;
  return t;
}

/* Placa do jornal: a imagem da área nítida, com véu para a manchete (mais escuro embaixo e à esquerda).
   Mesmo tamanho e proporção da textura do card (1536×960, 1,6:1). Devolve o canvas (o HTML mostra este mesmo
   canvas por cima da cena, então a troca WebGL → HTML não muda nenhum pixel) e a textura feita dele. */
export function plateTex(img, anisotropy = 1) {
  const S = 1.5, c = document.createElement('canvas'); c.width = 1024 * S; c.height = 640 * S;
  const g = c.getContext('2d'); g.scale(S, S);
  g.fillStyle = '#071a30'; g.fillRect(0, 0, 1024, 640);
  if (img) { const s = Math.max(1024 / img.width, 640 / img.height); g.drawImage(img, (1024 - img.width * s) / 2, (640 - img.height * s) / 2, img.width * s, img.height * s); }
  // a imagem vai para um quadro limpo no painel (o texto não fica por cima): só um leve vinheta nas bordas
  const v = g.createRadialGradient(512, 320, 260, 512, 320, 640); v.addColorStop(0, 'rgba(4,16,30,0)'); v.addColorStop(1, 'rgba(4,16,30,.35)');
  g.fillStyle = v; g.fillRect(0, 0, 1024, 640);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = anisotropy;
  return { canvas: c, texture: t };
}
