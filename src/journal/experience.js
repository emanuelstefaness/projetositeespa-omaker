import { createJournal, OVER } from './journal.js';
import './journal.css';

/* Entrada no card da hélice → caderno da área (jornal futurista), portado do laboratório helice-maker-lab.
   Estados: expo → entering → reading → leaving → expo (em <body data-mode>, que esconde a interface da galeria).
   A cena é a mesma do site: engine é scene.gallery (openCard / setCard / closeCard / redraw).
   Entrada ≈ 1,0 s de câmera + 0,56 s da imagem pousando no quadro do painel; saída é o inverso e volta ao mesmo
   card e enquadramento (a rolagem da página não muda enquanto o caderno está aberto). */
const T_IN = 1.0, T_OUT = 1.1, T_LAND = 560, T_LIFT = 480;
document.body.dataset.mode = 'expo';

export function createAreaExperience(engine, { onBack, onClosed }) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const journal = createJournal({ onBack });
  let mode = 'expo', i = 0, u = 0, html = false, hold = false, raf = 0, last = 0, odd = 0, plate = null;
  const vars = () => { const s = document.documentElement.style; s.setProperty('--W', innerWidth + 'px'); s.setProperty('--H', innerHeight + 'px'); s.setProperty('--over', String(OVER)); };
  const setMode = m => { mode = m; document.body.dataset.mode = m; };
  addEventListener('resize', () => { vars(); if (mode !== 'expo') engine.redraw(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && mode !== 'expo') { e.preventDefault(); onBack(); } });

  function loop(now) {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (mode === 'entering') u = Math.min(1, u + dt / T_IN);
    else if (mode === 'leaving' && !hold) u = Math.max(0, u - dt / T_OUT);
    if (mode === 'reading' && (odd++ & 1)) return;           // na leitura a cena fica parada: metade dos quadros basta
    engine.setCard(u, html); engine.redraw();
    if (mode === 'entering' && u >= 1) toReading();
    else if (mode === 'leaving' && !hold && u <= 0) finish();
  }
  function toReading() {
    setMode('reading'); journal.open(i, plate);                // a placa HTML aparece no mesmo quadro em que o card 3D chega
    requestAnimationFrame(() => { html = true; journal.reveal(reduce ? 1 : T_LAND); });
  }
  function finish() {
    cancelAnimationFrame(raf); raf = 0; engine.closeCard(); engine.redraw(); setMode('expo'); onClosed(i);
  }
  return {
    get mode() { return mode; },
    get u() { return u; },
    /** Começa a entrada no card i. Devolve false se a hélice ainda não estiver pronta. */
    enter(k) {
      if (mode !== 'expo') return false;
      plate = engine.openCard(k); if (!plate) return false;
      i = k; u = reduce ? 1 : 0; html = false; hold = false; vars(); setMode('entering');
      last = performance.now(); raf = requestAnimationFrame(loop); return true;
    },
    /** Saída: fechar durante a entrada reverte dali mesmo. */
    async close() {
      if (mode === 'entering') { setMode('leaving'); return; }
      if (mode !== 'reading') return;
      setMode('leaving'); hold = true;
      await journal.recede(reduce ? 1 : T_LIFT);
      html = false;
      requestAnimationFrame(() => requestAnimationFrame(() => { journal.hide(); hold = false; if (reduce) u = 0; }));
    }
  };
}
