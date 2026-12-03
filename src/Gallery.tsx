import type {CSSProperties} from 'react';
import {useState} from 'react';
import {clamp,smooth} from './timeline';
export const HELIX={height:18,radius:2.65,core:.60,turns:2.5,density:18000,pointSize:3.1,intensity:.9,ambient:.025,orbitRadius:270,pitch:185,angle:1.75};
// Temporary studies of the existing M–01, not claims about real client projects.
export const CASES=[
 {id:'study-01',title:'Da linha ao volume',category:'ESTUDO PROVISÓRIO / 01',image:'/cases/study-01.webp',description:'Imagem de demonstração extraída do protótipo M–01 desta experiência. Substituir por fotografia e informações de um case real.'},
 {id:'study-02',title:'Experimentar para evoluir',category:'ESTUDO PROVISÓRIO / 02',image:'/cases/study-02.webp',description:'Estudo visual da etapa de experimentação do M–01. Conteúdo provisório para validar a navegação da galeria.'},
 {id:'study-03',title:'A ideia encontra a matéria',category:'ESTUDO PROVISÓRIO / 03',image:'/cases/study-03.webp',description:'Estudo visual da fabricação do M–01. Não representa um projeto de cliente nem resultados comerciais.'},
];
export const GALLERY_VH=100+Math.max(1,CASES.length-1)*100;
export function galleryIndex(g:number){return clamp((g-.22)/.70)*(CASES.length-1);}
export function Gallery({progress,onSelect,staticMode=false}:{progress:number;onSelect:(index:number)=>void;staticMode?:boolean}){
 const [detail,setDetail]=useState<string|null>(null),index=galleryIndex(progress),active=Math.round(index),shown=CASES.find(c=>c.id===detail);
 const opacity=staticMode?1:smooth(progress,.10,.24);
 return <section id="portfolio" className={`orbital-gallery ${staticMode?'gallery-static':''}`} style={{opacity,pointerEvents:opacity>.8?'auto':'none'}} aria-label="Galeria de projetos">
  <div className="gallery-copy"><p className="eyebrow">ESPAÇO MAKER / PROJETOS</p><h2 id="portfolio-title" tabIndex={-1}>Ideias que<br/><em>ganharam <br/>vida.</em></h2><p>Da possibilidade à construção.<br/>Explore cada transformação.</p><small>Prévia da galeria · imagens provisórias do M–01.</small><nav aria-label="Selecionar projeto">{CASES.map((c,i)=><button key={c.id} aria-current={active===i?'true':undefined} aria-label={`Selecionar ${c.title}`} onClick={()=>{setDetail(null);onSelect(i)}}>{String(i+1).padStart(2,'0')}</button>)}</nav><span className="gallery-count">{String(active+1).padStart(2,'0')} <span>/ {String(CASES.length).padStart(2,'0')}</span></span></div>
  <div className="orbit-space">{CASES.map((c,i)=>{const d=i-index,a=d*HELIX.angle,scale=innerWidth<900?.72:1;const x=Math.sin(a)*HELIX.orbitRadius*scale,y=d*HELIX.pitch*scale,z=Math.cos(a)*230;return <button key={c.id} className="case-card" aria-label={`Abrir ${c.title}`} aria-current={active===i?'true':undefined} style={{'--card-x':`${x}px`,'--card-y':`${y}px`,'--card-z':`${z}px`,'--card-angle':`${-8-Math.sin(a)*18}deg`,opacity:clamp(1-Math.abs(d)*.25,.25,1)} as CSSProperties} onClick={()=>active===i?setDetail(c.id):onSelect(i)}><img src={c.image} alt={`Visualização provisória: ${c.title}`} loading="lazy"/><span className="case-caption"><small>{c.category}</small><strong>{c.title}</strong><span aria-hidden="true">↗</span></span></button>})}</div>
  <div className="gallery-bottom"><span>ROLE PARA EXPLORAR ↓</span><button onClick={()=>window.scrollTo({top:0,behavior:'instant'})}>Voltar à imaginação ↗</button></div>
  {shown&&<div className="case-detail" role="dialog" aria-modal="true" aria-label={shown.title} onKeyDown={e=>{if(e.key==='Escape')setDetail(null);if(e.key==='Tab'){e.preventDefault();e.currentTarget.querySelector('button')?.focus()}}}><button autoFocus onClick={()=>setDetail(null)}>← Voltar à galeria</button><img src={shown.image} alt={shown.title}/><p>{shown.category}</p><h3>{shown.title}</h3><p>{shown.description}</p></div>}
 </section>;
}
