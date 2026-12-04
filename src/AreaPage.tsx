import type {CSSProperties} from 'react';
import {useEffect,useLayoutEffect,useRef} from 'react';
import {AREAS,CONTACT_URL,PROCESS} from './areas';

/* Página da área (/areas/<id>), aberta por cima da experiência, que continua montada (e pausada) embaixo.
   Abertura: o card da hélice cresce até ocupar a tela e vira o topo da página. O recorte (clip-path) vai do
   retângulo do card à tela inteira, enquanto o conteúdo do topo sai da escala do card para a escala real.
   Fechamento: o caminho inverso, de volta ao mesmo card; se a pessoa já rolou a página, só um esmaecer. */
export type Rect={left:number;right:number;top:number;bottom:number};
const EASE='cubic-bezier(.72,0,.16,1)';
const reducedMotion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Recorte e transformação que fazem a tela inteira caber no retângulo do card. */
function fit(el:HTMLElement,r:Rect){
 const vw=el.clientWidth,vh=el.clientHeight,w=r.right-r.left,h=r.bottom-r.top;
 const s=Math.max(w/vw,h/vh),dx=r.left+w/2-vw/2,dy=r.top+h/2-vh/2;
 return {clip:`inset(${r.top}px ${vw-r.right}px ${vh-r.bottom}px ${r.left}px round ${Math.round(w*.035)}px)`,transform:`translate(${dx}px,${dy}px) scale(${s})`};
}
const FULL='inset(0px 0px 0px 0px round 0px)';

export function AreaPage({index,origin,closing,onBack,onNavigate,onClosed}:{index:number;origin:Rect|null;closing:{to:Rect|null}|null;onBack:()=>void;onNavigate:(index:number)=>void;onClosed:()=>void}){
 const area=AREAS[index],nextIndex=(index+1)%AREAS.length,next=AREAS[nextIndex];
 const page=useRef<HTMLDivElement>(null),hero=useRef<HTMLDivElement>(null),body=useRef<HTMLDivElement>(null),first=useRef(true);

 // abertura
 useLayoutEffect(()=>{
  const el=page.current!,h=hero.current!;el.focus({preventScroll:true});
  if(origin&&!reducedMotion()){
   const {clip,transform}=fit(el,origin),o={duration:1000,easing:EASE};
   el.animate([{clipPath:clip},{clipPath:FULL}],o);
   h.animate([{transform},{transform:'none'}],o);
   el.querySelector('.area-top')?.animate([{opacity:0},{opacity:0,offset:.55},{opacity:1}],o);
  }else el.animate([{opacity:0},{opacity:1}],{duration:reducedMotion()?1:450});
 },[]);

 // troca de área dentro da página: volta ao topo e o conteúdo entra de novo
 useLayoutEffect(()=>{
  if(first.current){first.current=false;return;}
  page.current!.scrollTo({top:0,behavior:'instant'});
  if(!reducedMotion())body.current?.animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:600,easing:'cubic-bezier(.2,.7,.2,1)'});
  page.current!.focus({preventScroll:true});
 },[index]);

 // barra do topo: transparente sobre o topo da área, sólida depois dele
 useEffect(()=>{
  const el=page.current!,bar=el.querySelector<HTMLElement>('.area-top')!;
  const on=()=>{bar.dataset.solid=String(el.scrollTop>el.clientHeight-120);};
  on();el.addEventListener('scroll',on,{passive:true});return()=>el.removeEventListener('scroll',on);
 },[]);

 // seções aparecem ao rolar
 useEffect(()=>{
  const el=page.current!,items=el.querySelectorAll('.area-rv');
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}}),{root:el,threshold:.12,rootMargin:'0px 0px -6% 0px'});
  items.forEach(i=>io.observe(i));return()=>io.disconnect();
 },[index]);

 // fechamento
 useEffect(()=>{
  if(!closing)return;
  const el=page.current!,h=hero.current!,r=closing.to;let a:Animation;
  if(r&&el.scrollTop<40&&!reducedMotion()){
   const {clip,transform}=fit(el,r),o:KeyframeAnimationOptions={duration:850,easing:EASE,fill:'forwards'};
   el.querySelector('.area-top')?.animate([{opacity:1},{opacity:0,offset:.35},{opacity:0}],o);
   h.animate([{transform:'none'},{transform}],o);
   a=el.animate([{clipPath:FULL},{clipPath:clip,opacity:1,offset:.88},{clipPath:clip,opacity:0}],o);
  }else a=el.animate([{opacity:1,transform:'none'},{opacity:0,transform:'scale(.985)'}],{duration:reducedMotion()?1:420,easing:'ease',fill:'forwards'});
  a.onfinish=onClosed;
 },[closing]);

 const total=String(AREAS.length).padStart(2,'0');
 return <div className="area-page" ref={page} tabIndex={-1} role="region" aria-labelledby="area-title">
  <header className="area-top">
   <button className="area-brand" onClick={onBack} aria-label="Cilla Tech Park, voltar à órbita"><img src="/cilla-logo-light.svg" alt="" width="170" height="28"/></button>
   <span className="area-crumb">ESPAÇO MAKER / <b>{area.title}</b></span>
   <button className="area-back" onClick={onBack}><span aria-hidden="true">←</span> Voltar à órbita</button>
  </header>
  <div className="area-body" ref={body} key={area.id}>
   <section className="area-hero">
    <div className="area-hero-inner" ref={hero}>
     <div className="area-hero-bg" style={{backgroundImage:`url(${area.image})`}}/>
     <div className="area-hero-copy">
      <p className="area-label">{area.category} <span>/ {total}</span></p>
      <h1 id="area-title">{area.title}</h1>
      <p className="area-sub">{area.sub}</p>
     </div>
     <span className="area-cue" aria-hidden="true">Role para conhecer ↓</span>
    </div>
   </section>

   <section className="area-intro">
    <div className="area-rv"><p className="area-eyebrow">O QUE FAZEMOS</p><p className="area-lead">{area.description}</p></div>
    <ul className="area-services">{area.services.map(([t,d],i)=><li key={t} className="area-rv" style={{transitionDelay:`${i*70}ms`}}><span>{String(i+1).padStart(2,'0')}</span><h3>{t}</h3><p>{d}</p></li>)}</ul>
   </section>

   <section className="area-cases">
    <p className="area-eyebrow area-rv">{area.cases.some(c=>!c.illustrative)?'CASES':'NA PRÁTICA'}</p>
    {area.cases.map((c,i)=><article key={c.title} className="area-case-row area-rv" data-flip={i%2}>
     <figure><img src={c.image} alt={c.illustrative?`Ilustração: ${c.title}`:`Ilustração técnica do case ${c.title}`} loading="lazy"/>{c.illustrative&&<figcaption>Ilustração do tipo de projeto</figcaption>}</figure>
     <div><h3>{c.title}</h3><p>{c.text}</p>{c.stats&&<dl>{c.stats.map(s=><div key={s.value}><dt>{s.value}</dt><dd>{s.label}</dd></div>)}</dl>}</div>
    </article>)}
   </section>

   <section className="area-process">
    <p className="area-eyebrow area-rv">COMO FUNCIONA</p>
    <h2 className="area-rv">Da conversa à entrega.</h2>
    <ol>{PROCESS.map(([t,d],i)=><li key={t} className="area-rv" style={{transitionDelay:`${i*90}ms`}}><h3>{t}</h3><p>{d}</p></li>)}</ol>
   </section>

   <section className="area-cta area-rv">
    <h2>Tem um projeto em <em>{area.title}</em>?</h2>
    <p>Conte a ideia para a equipe do Espaço Maker.</p>
    <a className="area-cta-button" href={CONTACT_URL} target="_blank" rel="noopener noreferrer">Falar com o Espaço Maker <span aria-hidden="true">↗</span></a>
   </section>

   <nav className="area-next area-rv" aria-label="Outras áreas">
    <button className="area-next-card" style={{'--img':`url(${next.image})`} as CSSProperties} onClick={()=>onNavigate(nextIndex)}>
     <span>PRÓXIMA ÁREA →</span><strong>{next.title}</strong><small>{next.sub}</small>
    </button>
    <ul className="area-all">{AREAS.map((a,i)=><li key={a.id}><button aria-current={i===index?'page':undefined} onClick={()=>i!==index&&onNavigate(i)}>{a.title}</button></li>)}</ul>
   </nav>

   <footer className="area-foot"><small>Ilustrações técnicas · fotos oficiais em breve.</small><button onClick={onBack}>Voltar à órbita ↗</button></footer>
  </div>
 </div>;
}
