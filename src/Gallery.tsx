import type {CSSProperties,MouseEvent as RMouseEvent} from 'react';
import {useRef} from 'react';
import {clamp,smooth} from './timeline';
import {AREAS} from './areas';
// Particle helix of journey.ts (earlier gallery). Kept unchanged: journey.ts still builds it.
export const HELIX={height:18,radius:2.65,core:.60,turns:2.5,density:18000,pointSize:3.1,intensity:.9,ambient:.025,orbitRadius:270,pitch:185,angle:1.75};
// Os cards são as áreas do Espaço Maker (src/areas.ts). Explorar abre a página da área (src/AreaPage.tsx).
export const CASES=AREAS;
/* Rolagem da galeria, em vh: a passagem do "ESPAÇO MAKER." para a hélice, um trecho por estudo e uma pausa no último. */
const TRANSITION_VH=120,CARD_VH=75,TAIL_VH=30;
export const GALLERY_VH=TRANSITION_VH+Math.max(1,CASES.length-1)*CARD_VH+TAIL_VH;
/** g: 0..1 ao longo da galeria. transition: 0..1 da passagem; index: posição contínua entre os estudos. */
export function galleryPhase(g:number){
 const vh=clamp(g)*GALLERY_VH;
 return {transition:clamp(vh/TRANSITION_VH),index:clamp((vh-TRANSITION_VH)/(Math.max(1,CASES.length-1)*CARD_VH))*(CASES.length-1)};
}
/** Fração da galeria em que o estudo i fica em foco. */
export const galleryStop=(i:number)=>(TRANSITION_VH+i*CARD_VH)/GALLERY_VH;
export type HelixEngine={pick(x:number,y:number):number|null;hover(i:number|null):void;pointer(x:number,y:number):void;rect(i:number):{left:number;right:number;top:number;bottom:number}|null;pause(on:boolean):void;openCard(i:number):HTMLCanvasElement|null;setCard(u:number,html:boolean):void;closeCard():void;redraw():void};
const nn=(i:number)=>String(i).padStart(2,'0');

export function Gallery({progress,onSelect,onOpen,engine,staticMode=false}:{progress:number;onSelect:(index:number)=>void;onOpen:(index:number)=>void;engine?:HelixEngine|null;staticMode?:boolean}){
 const hit=useRef<HTMLDivElement>(null);
 if(staticMode)return <section id="portfolio" className="orbital-gallery gallery-static" aria-label="Galeria de projetos">
  <div className="gallery-copy"><p className="eyebrow">ESPAÇO MAKER / PROJETOS</p><h2 id="portfolio-title" tabIndex={-1}>Ideias que<br/><em>ganharam <br/>vida.</em></h2><p>Da possibilidade à construção.<br/>Explore cada transformação.</p><small>Projetos do Espaço Maker do Cilla Tech Park.</small></div>
  <div className="orbit-space">{CASES.map(c=><button key={c.id} className="case-card" aria-label={`Abrir ${c.title}`} onClick={()=>onOpen(CASES.indexOf(c))}><img src={c.image} alt={`Visualização provisória: ${c.title}`} loading="lazy"/><span className="case-caption"><small>{c.category}</small><strong>{c.title}</strong><span aria-hidden="true">↗</span></span></button>)}</div>
 </section>;
 // 3D: os cards são desenhados pela cena (src/helix). Aqui ficam o texto, os controles e o detalhe do estudo.
 const {transition,index}=galleryPhase(progress),active=Math.round(index),current=CASES[active];
 const show=smooth(transition,.8,1),live=show>.8;
 const at=(e:RMouseEvent)=>engine?.pick(e.clientX,e.clientY)??null;
 return <section id="portfolio" className="orbital-gallery helix-gallery" style={{'--show':show} as CSSProperties} aria-label="Galeria de projetos">
  <div ref={hit} className="helix-hit" aria-hidden="true" style={{pointerEvents:live?'auto':'none'}}
   onPointerMove={e=>{engine?.pointer(e.clientX/innerWidth-.5,e.clientY/innerHeight-.5);const h=e.pointerType==='mouse'?at(e):null;engine?.hover(h);if(hit.current)hit.current.style.cursor=h==null?'default':'pointer';}}
   onPointerLeave={()=>{engine?.hover(null);engine?.pointer(0,0);}}
   onClick={e=>{const h=at(e);if(h==null)return;if(h===active)onOpen(h);else onSelect(h);}}/>
  <div className="helix-editorial" style={{pointerEvents:live?undefined:'none'}}>
   <p className="eyebrow">ESPAÇO MAKER / ÁREAS</p>
   <h2 id="portfolio-title" tabIndex={-1}>Ideias que <em>ganharam vida.</em></h2>
   <div className="helix-current" aria-live="polite"><span>{nn(active+1)}</span> / {nn(CASES.length)}<p>{current.title}</p><button onClick={()=>onOpen(active)}>Explorar área ↗</button></div>
  </div>
  <nav className="helix-rail" aria-label="Selecionar área" style={{pointerEvents:live?undefined:'none'}}>{CASES.map((c,i)=><button key={c.id} aria-label={`Selecionar ${c.title}`} title={c.title} aria-current={active===i?'true':undefined} onClick={()=>onSelect(i)}/>)}</nav>
  <div className="helix-bottom" style={{pointerEvents:live?undefined:'none'}}><span>ROLE PARA EXPLORAR ↓</span><button onClick={()=>window.scrollTo({top:0,behavior:'instant'})}>Voltar à imaginação ↗</button></div>
  <small className="helix-note">Ilustrações técnicas · fotos oficiais em breve.</small>
 </section>;
}
