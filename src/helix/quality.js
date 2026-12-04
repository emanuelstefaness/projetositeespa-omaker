/* Qualidade adaptativa da hélice (do laboratório helice-maker-lab, aprovado em 2026-12-04).
   Três níveis de densidade de pixels e de partículas. Começa no médio (no celular, no baixo).
   A cada 30 quadros mede o tempo médio: acima de 19 ms por 2 s desce um nível; abaixo de 12 ms por 6 s sobe um.
   ?q=alto|medio|baixo fixa o nível; ?fps mostra o contador no canto da tela.
   No site, o renderer é compartilhado com a narrativa: o nível só vale enquanto a hélice está na tela
   (activate). Ao voltar para a narrativa, deactivate devolve a densidade de pixels original. */
export const TIERS = {
  baixo: { dpr: 1, scale: .36 },
  medio: { dpr: 1.25, scale: .62 },
  alto: { dpr: 1.75, scale: 1 }
};
const ORDER = ['baixo', 'medio', 'alto'];

export function createQuality(renderer, apply, baseDpr) {
  const params = new URLSearchParams(location.search);
  const forced = TIERS[params.get('q')] ? params.get('q') : null;
  const mobile = matchMedia('(pointer: coarse)').matches || innerWidth < 700;
  let tier = forced || (mobile ? 'baixo' : 'medio'), acc = 0, n = 0, slow = 0, fast = 0, el = null, active = false;
  if (params.has('fps')) {
    el = document.createElement('p');
    el.setAttribute('aria-live', 'off');
    el.style.cssText = 'position:fixed;top:12px;right:12px;z-index:60;margin:0;padding:6px 10px;border-radius:8px;background:#03121ccc;color:#a1f01f;font:600 12px/1.2 Manrope,system-ui,sans-serif;font-variant-numeric:tabular-nums;pointer-events:none;display:none';
    document.body.append(el);
  }
  const dpr = t => Math.min(devicePixelRatio, TIERS[t].dpr);
  const set = t => { tier = t; if (active) renderer.setPixelRatio(dpr(t)); apply(TIERS[t].scale); };
  apply(TIERS[tier].scale);
  return {
    get tier() { return tier; },
    get scale() { return TIERS[tier].scale; },
    activate() {
      if (active) return; active = true; acc = n = slow = fast = 0;
      if (renderer.getPixelRatio() !== dpr(tier)) renderer.setPixelRatio(dpr(tier));
      if (el) el.style.display = 'block';
    },
    deactivate() {
      if (!active) return; active = false;
      if (renderer.getPixelRatio() !== baseDpr) renderer.setPixelRatio(baseDpr);
      if (el) el.style.display = 'none';
    },
    /** raw: segundos reais desde o quadro anterior (sem o limite usado na animação) */
    frame(raw) {
      if (!active || raw > .5) return;                                  // pausa longa (aba escondida) não conta
      acc += raw; n++;
      if (n < 30 && acc < .5) return;                                  // a cada 30 quadros ou meio segundo
      const avg = acc / n * 1000, span = acc; acc = 0; n = 0;
      if (el) el.textContent = `${Math.round(1000 / avg)} fps · ${avg.toFixed(1)} ms · ${tier}`;
      if (forced) return;
      if (avg > 19) { slow += span; fast = 0; } else if (avg < 12) { fast += span; slow = 0; } else { slow = fast = 0; }
      const i = ORDER.indexOf(tier);
      if (slow > 2 && i > 0) { set(ORDER[i - 1]); slow = 0; }
      else if (fast > 6 && i < ORDER.length - 1) { set(ORDER[i + 1]); fast = 0; }
    }
  };
}
