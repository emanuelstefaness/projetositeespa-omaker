import { AREAS, CONTACT } from './areas.js';

/* Caderno (jornal futurista) da área: HTML por cima da cena 3D, para o texto ficar nítido, selecionável e fácil de editar.
   Referência visual: a imagem aprovada do "Caderno de possibilidades". É um painel de vidro emoldurado com cabeçalho,
   manchete em duas linhas, a imagem principal à direita, três colunas (o que desenvolvemos, imagem, como acontece) e a chamada final.

   A "placa" (canvas com a imagem da área, criado por plateTex em cards.js) é o elo com a cena. No fim da entrada,
   o card 3D aplanado ocupa exatamente o retângulo de tela × OVER, centrado. O HTML mostra o mesmo canvas nesse mesmo
   retângulo, então a troca do card 3D pelo HTML não muda nenhum pixel. Depois a placa encolhe até o quadro da imagem
   principal (recorte + escala) e passa a fazer parte do painel, rolando com ele.
   Na saída, ela sai do quadro e volta a cobrir o retângulo do card. Se o quadro já saiu da tela, ela reaparece no
   lugar, sem rolar a página para o topo. Então devolve a superfície ao card 3D. */

/** Quanto a imagem passa das bordas da tela no fim da entrada (1 = encosta nas bordas). */
export const OVER = 1.12;

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const nn = i => String(i).padStart(2, '0');
const FULL = 'inset(0px 0px 0px 0px round 0px)';
const EASE = 'cubic-bezier(.65,0,.25,1)';

function render(a, i) {
  const fig = (g, cls = '') => g.pending
    ? `<figure class="jr-fig jr-pending ${cls}"><div class="jr-ph"><span>Foto a receber</span></div><figcaption>${esc(g.pending)}</figcaption></figure>`
    : `<figure class="jr-fig ${cls}"><img src="${esc(g.image)}" alt="${esc(g.caption)}" loading="lazy"${g.image.startsWith('/cases/') ? ' class="jr-blueprint"' : ''}><figcaption>${esc(g.caption)}</figcaption></figure>`;
  const mid = a.story ? { image: a.story.image, caption: a.story.caption } : a.gallery[0];
  const rest = a.story ? a.gallery : a.gallery.slice(1);
  const prov = a.status === 'provisório' ? '<em>Conteúdo provisório</em>' : '';
  const story = a.story ? `
   <div class="jr-rule in-rv"></div>
   <section class="jr-story" aria-labelledby="jr-story-h">
    <div class="in-rv"><p class="jr-label">Na prática</p><h2 id="jr-story-h">${esc(a.story.title)}</h2></div>
    <div class="in-rv" style="--d:80ms"><p>${esc(a.story.text)}</p>
     ${a.story.stats ? `<dl class="jr-stats">${a.story.stats.map(([v, l]) => `<div><dt>${esc(v)}</dt><dd>${esc(l)}</dd></div>`).join('')}</dl>` : ''}</div>
   </section>` : '';
  const gallery = rest.length ? `
   <div class="jr-rule in-rv"></div>
   <section class="jr-gallery" aria-labelledby="jr-gal-h">
    <p class="jr-label in-rv" id="jr-gal-h">Imagens do processo</p>
    <div class="jr-gallery-grid">${rest.map((g, k) => fig(g, 'in-rv').replace('class="jr-fig', `style="--d:${k * 80}ms" class="jr-fig`)).join('')}</div>
   </section>` : '';
  return `
  <div class="jr-panel">
   <header class="jr-mast">
    <span class="jr-brand rv" style="--d:40ms">Cilla Tech Park <i>/</i> Espaço Maker</span>
    <span class="jr-paper rv" style="--d:100ms">Caderno de possibilidades</span>
    <button type="button" class="jr-back rv" style="--d:160ms"><span aria-hidden="true">←</span> Voltar à exposição</button>
   </header>
   <div class="jr-sub rv" style="--d:200ms"><span>${esc(a.title)}</span><span><b>${nn(i + 1)}</b> — ${esc(a.topic)}</span></div>
   <div class="jr-rule rv" style="--d:240ms"></div>
   <section class="jr-hero">
    <div class="jr-hero-copy">
     <h1 id="jr-h" class="rv" style="--d:280ms" tabindex="-1">${esc(a.headline)}</h1>
     <p class="jr-lede rv" style="--d:360ms">${esc(a.lede)}</p>
     <p class="jr-dek rv" style="--d:440ms">${esc(a.dek)}</p>
     <p class="jr-sign rv" style="--d:520ms"><span>Espaço Maker</span>${prov}</p>
    </div>
    <figure class="jr-hero-fig"><div class="jr-frame"><div class="jr-hero-img"></div></div><figcaption class="rv" style="--d:560ms">${esc(a.hero.caption)}</figcaption></figure>
   </section>
   <div class="jr-rule in-rv"></div>
   <section class="jr-row3">
    <div class="jr-develop in-rv"><h2>O que desenvolvemos</h2>
     <ul>${a.develop.map(([t, d]) => `<li><h3>${esc(t)}</h3><p>${esc(d)}</p></li>`).join('')}</ul></div>
    ${fig(mid, 'jr-mid in-rv').replace('class="jr-fig', 'style="--d:90ms" class="jr-fig')}
    <div class="jr-process in-rv" style="--d:180ms"><h2>Como acontece</h2>
     <ol>${a.process.map(([t, d], k) => `<li><span>${nn(k + 1)}</span><div><h3>${esc(t)}</h3><p>${esc(d)}</p></div></li>`).join('')}</ol></div>
   </section>
   ${story}
   ${gallery}
   <div class="jr-rule in-rv"></div>
   <section class="jr-cta in-rv" aria-labelledby="jr-cta-h">
    <h2 id="jr-cta-h">O que você quer criar?</h2>
    <i class="jr-slash" aria-hidden="true">/</i>
    <a class="jr-action" href="${esc(CONTACT.href)}" target="_blank" rel="noopener noreferrer">${esc(CONTACT.label)} <span aria-hidden="true">↗</span></a>
    <p>${esc(a.ask)} <small>Canal: ${esc(CONTACT.channel)}</small></p>
   </section>
   <footer class="jr-foot">
    <p>${a.status === 'provisório' ? esc(a.note) : `Fontes: ${a.sources.map((s, k) => `<a href="${esc(s)}" target="_blank" rel="noopener noreferrer">notícia ${k + 1} do CTP</a>`).join(' · ')}. Imagens ilustrativas.`}</p>
    <button type="button" class="jr-back-inline">Voltar à exposição</button>
   </footer>
  </div>`;
}

export function createJournal({ onBack }) {
  const root = document.createElement('div');
  root.className = 'jr'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-labelledby', 'jr-h');
  root.innerHTML = `<div class="jr-scroll" tabindex="-1"><div class="jr-body"></div></div><div class="jr-plate" aria-hidden="true"></div>`;
  document.body.append(root);
  const plate = root.querySelector('.jr-plate'), scroller = root.querySelector('.jr-scroll'), body = root.querySelector('.jr-body');
  body.addEventListener('click', e => { if (e.target.closest('.jr-back,.jr-back-inline')) onBack(); });

  // seções abaixo da dobra aparecem ao rolar
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { root: scroller, threshold: .12 });

  let canvas = null, anims = [], landed = false;
  const slot = () => body.querySelector('.jr-hero-img');
  /** Recorte da placa e transformação do canvas que fazem a imagem cobrir o retângulo r (igual a object-fit: cover). */
  function cover(r) {
    const W = innerWidth, H = innerHeight, s = Math.max(r.width / canvas.offsetWidth, r.height / canvas.offsetHeight);
    return {
      clip: `inset(${r.top}px ${W - r.right}px ${H - r.bottom}px ${r.left}px round 2px)`,
      tf: `translate(-50%,-50%) translate(${r.left + r.width / 2 - W / 2}px,${r.top + r.height / 2 - H / 2}px) scale(${s})`
    };
  }
  const stop = () => { anims.forEach(a => a.cancel()); anims = []; };
  /** A placa chegou ao quadro: o canvas passa a morar no painel e rola com ele. */
  function land() {
    if (landed || !canvas) return;
    landed = true; stop(); slot()?.append(canvas); scroller.classList.remove('flying');
  }

  return {
    root,
    /** Mostra a placa no lugar exato do card e monta o caderno (ainda invisível). */
    open(i, plateCanvas) {
      stop(); canvas = plateCanvas; landed = false; plate.replaceChildren(canvas);
      body.innerHTML = render(AREAS[i], i); scroller.scrollTop = 0; scroller.classList.add('flying');
      body.querySelectorAll('.in-rv').forEach(el => io.observe(el));
      root.classList.add('open');
    },
    /** O painel e a sequência curta de textos e linhas aparecem; a imagem encolhe até o quadro principal. */
    reveal(ms) {
      root.classList.add('on'); body.querySelector('#jr-h')?.focus({ preventScroll: true });
      const { clip, tf } = cover(slot().getBoundingClientRect()), o = { duration: ms, easing: EASE, fill: 'forwards' };
      anims = [plate.animate([{ clipPath: FULL }, { clipPath: clip }], o), canvas.animate([{ transform: 'translate(-50%,-50%)' }, { transform: tf }], o)];
      anims[1].finished.then(land, () => {});
    },
    /** Textos e painel recuam; a imagem sai do quadro e volta a cobrir o retângulo do card, sem rolar a página. */
    recede(ms) {
      land();
      const r = slot().getBoundingClientRect(), seen = r.bottom > 0 && r.top < innerHeight;
      plate.append(canvas);
      root.classList.remove('on'); root.classList.add('leaving');
      const o = { duration: ms, easing: EASE, fill: 'forwards' };
      if (seen) { const { clip, tf } = cover(r); anims = [plate.animate([{ clipPath: clip }, { clipPath: FULL }], o), canvas.animate([{ transform: tf }, { transform: 'translate(-50%,-50%)' }], o)]; }
      else anims = [plate.animate([{ opacity: 0 }, { opacity: 1 }], o)];   // o quadro já saiu da tela: a imagem reaparece no lugar
      return new Promise(res => setTimeout(res, ms + 30));
    },
    /** Esconde tudo (a cena 3D já desenha o card no lugar da placa). */
    hide() {
      stop(); root.classList.remove('open', 'on', 'leaving'); io.disconnect();
      plate.replaceChildren(); canvas = null; body.innerHTML = ''; scroller.scrollTop = 0; scroller.classList.remove('flying');
    }
  };
}
