import {Gallery,GALLERY_VH,CASES,galleryPhase,galleryStop} from './Gallery';
import React, { useEffect, useRef, useState } from 'react';
import { DEFAULTS, MOMENTS, clamp, momentAt, smooth } from './timeline';
import type { createScene } from './scene';
import './style.css';
import {Narrative} from './Narrative';
import {experimentField,themeAt} from './art-direction';
import {installReadingScroll,progressToScroll,scrollToProgress} from './scroll-motion';
import {AREAS,areaFromPath,areaPath} from './areas';
import {AreaPage,type Rect} from './AreaPage';
// @ts-ignore módulo JS do laboratório (caderno da área)
import {createAreaExperience} from './journal/experience.js';

const SCROLL_RESTORATION=history.scrollRestoration;

function Fallback(){return <svg className="fallback-art" viewBox="0 0 400 440" role="img" aria-label="Desenho técnico da garra robótica M-01"><g fill="none" stroke="currentColor" strokeWidth="3"><ellipse cx="200" cy="350" rx="110" ry="35"/><path d="M90 350v25c0 46 220 46 220 0v-25M160 340V220h80v120M120 220v-40h160v40zM135 180V85h55v25h-30v70M265 180V85h-55v25h30v70"/><circle cx="148" cy="190" r="12"/><circle cx="252" cy="190" r="12"/><path strokeDasharray="5 7" strokeWidth="1" d="M200 40v370M60 70v330M50 70h30M50 400h30"/></g><text x="175" y="280" fill="currentColor" fontSize="18">M—01</text></svg>}

export default function App(){
  const query=new URLSearchParams(location.search);
  const debug=query.get('debug')==='1';
  const [progress,setProgress]=useState(0);
  const [scrollVh,setScrollVh]=useState(DEFAULTS.scrollVh);
  const [smoothing,setSmoothing]=useState(DEFAULTS.smoothing);
  const [fabricationEnd,setFabricationEnd]=useState(DEFAULTS.fabricationEnd);
  const [reduced,setReduced]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [status,setStatus]=useState<'loading'|'ready'|'fallback'>('loading');
  const section=useRef<HTMLElement>(null),canvas=useRef<HTMLCanvasElement>(null);
  const scene=useRef<Awaited<ReturnType<typeof createScene>>|null>(null);
  const config=useRef({smoothing,fabricationEnd,reduced});config.current={smoothing,fabricationEnd,reduced};
  const [debugOpen,setDebugOpen]=useState(true);
  // Página da área (/areas/<id>): aberta por cima da experiência. fromHelix: veio de um clique (Voltar = history.back()).
  const [area,setArea]=useState<{index:number;origin:Rect|null;journal?:boolean}|null>(()=>{const a=areaFromPath();return a?{index:AREAS.indexOf(a),origin:null}:null;});
  const [closing,setClosing]=useState<{to:Rect|null}|null>(null);
  const areaRef=useRef(area);areaRef.current=area;
  const baseTitle=useRef(document.title);
  useEffect(()=>{if(progress>.88)CASES.forEach(c=>{const image=new Image();image.src=c.image;});},[progress>.88]);
  const introProgress=clamp(progress);
  const step=momentAt(reduced?1:introProgress),moment=MOMENTS[step];
  useEffect(()=>{
    const media=matchMedia('(prefers-reduced-motion: reduce)');const onChange=()=>setReduced(media.matches);
    media.addEventListener('change',onChange);return()=>media.removeEventListener('change',onChange);
  },[]);
  useEffect(()=>{
    let dead=false;
    import('./scene').then(async({createScene})=>{
      if(dead||!canvas.current)return;
      try{const created=await createScene(canvas.current);if(dead){created.dispose();return;}scene.current=created;scene.current.render(0,config.current);setStatus('ready');}
      catch(error){console.warn('Visualização alternativa ativada:',error);setStatus('fallback');}
    }).catch(()=>setStatus('fallback'));
    const onLost=(event:Event)=>{event.preventDefault();setStatus('fallback');};
    canvas.current?.addEventListener('webglcontextlost',onLost);
    const el=canvas.current;
    return()=>{dead=true;el?.removeEventListener('webglcontextlost',onLost);scene.current?.dispose();scene.current=null;};
  },[]);
  useEffect(()=>{
    let raf=0,current=progress,target=progress,last=performance.now();
    const measure=()=>{const el=section.current!;target=reduced||status==='fallback'?1:(()=>{const distance=-el.getBoundingClientRect().top,range=(scrollVh/100-1)*innerHeight;return distance<=range?scrollToProgress(clamp(distance/range)):1+clamp((distance-range)/(GALLERY_VH/100*innerHeight));})();schedule();};
    function tick(now:number){
      raf=0;const dt=Math.min((now-last)/1000,.25);last=now;
      const tau=config.current.smoothing;
      current=tau===0?target:current+(target-current)*(1-Math.exp(-dt/Math.max(.01,tau)));
      if(Math.abs(current-target)<.00005)current=target;
      setProgress(current);scene.current?.render(current,config.current);
      if(current!==target)raf=requestAnimationFrame(tick);
    }
    function schedule(){if(!raf){last=performance.now()-16;raf=requestAnimationFrame(tick);}}
    window.addEventListener('scroll',measure,{passive:true});window.addEventListener('resize',measure);
    scene.current?.invalidate();measure();
    return()=>{cancelAnimationFrame(raf);window.removeEventListener('scroll',measure);window.removeEventListener('resize',measure);};
  },[scrollVh,smoothing,fabricationEnd,reduced,status]);
  useEffect(()=>{if(status==='ready'&&!reduced&&smoothing>0&&section.current)return installReadingScroll(section.current);},[status,reduced,smoothing,scrollVh]);
  const closeRef=useRef(closeArea);closeRef.current=closeArea;
  useEffect(()=>{
    const onPop=()=>{const a=areaFromPath();if(a){const i=AREAS.indexOf(a);setArea(cur=>cur?{...cur,index:i}:{index:i,origin:null});}else closeRef.current();};
    window.addEventListener('popstate',onPop);return()=>window.removeEventListener('popstate',onPop);
  },[]);
  useEffect(()=>{
    if(!area){document.title=baseTitle.current;return;}
    document.title=`${AREAS[area.index].title} · Espaço Maker | Cilla Tech Park`;
  },[area?.index,!!area]);
  useEffect(()=>{
    if(!area)return;
    const html=document.documentElement;html.style.overflow='hidden';
    const t=areaRef.current?.journal?0:setTimeout(()=>scene.current?.gallery.pause(true),1100);   // depois da abertura: a hélice para de redesenhar
    return()=>{clearTimeout(t);html.style.overflow='';scene.current?.gallery.pause(false);};
  },[!!area,status]);
  useEffect(()=>{if(status==='ready'&&query.has('p')){const p=Number(query.get('p'));if(Number.isFinite(p))jump(clamp(p,0,2));}},[status]);
  function jump(p:number){if(reduced)return;const el=section.current!;window.scrollTo({top:el.offsetTop+(p<=1?progressToScroll(p)*(scrollVh/100-1)*innerHeight:(scrollVh/100-1)*innerHeight+(p-1)*GALLERY_VH/100*innerHeight),behavior:'instant'});}
  function skip(){jump(1+galleryStop(0));document.getElementById('portfolio-title')?.focus({preventScroll:true});}
  // caderno da área (jornal futurista): a câmera entra no card da hélice; a página antiga fica para o modo estático e links diretos
  const exp=useRef<any>(null),backRef=useRef(backFromArea);backRef.current=backFromArea;
  function experience(){
    if(!exp.current&&scene.current)exp.current=createAreaExperience(scene.current.gallery,{onBack:()=>backRef.current(),onClosed:(i:number)=>{
      setArea(null);setClosing(null);history.scrollRestoration=SCROLL_RESTORATION;
      jump(1+galleryStop(i));   // mesmo card, mesmo se a janela mudou de tamanho durante a leitura
      requestAnimationFrame(()=>requestAnimationFrame(()=>document.querySelectorAll<HTMLElement>('.helix-rail button')[i]?.focus({preventScroll:true})));   // foco de volta no card de origem
    }});
    if(debug)Object.assign(window,{__exp:exp.current});
    return exp.current;
  }
  function openArea(i:number){
    if(areaRef.current)return;
    if(!isStatic&&status==='ready'&&experience()?.enter(i)){
      history.scrollRestoration='manual';
      history.pushState({area:AREAS[i].id,fromHelix:true},'',areaPath(AREAS[i].id));
      setArea({index:i,origin:null,journal:true});return;
    }
    // o modo de restauração vale por entrada do histórico: desligado na entrada da órbita, o Voltar não traz de volta
    // a rolagem antiga (a hélice pode ter andado com "próxima área"); quem posiciona o card é closeArea
    history.scrollRestoration='manual';
    history.pushState({area:AREAS[i].id,fromHelix:true},'',areaPath(AREAS[i].id));
    setArea({index:i,origin:isStatic?null:scene.current?.gallery.rect(i)??null});
  }
  function navigateArea(i:number){
    history.replaceState({...history.state,area:AREAS[i].id},'',areaPath(AREAS[i].id));
    setArea({index:i,origin:null});if(!isStatic)jump(1+galleryStop(i));   // a hélice embaixo acompanha: Voltar cai no card certo
  }
  function closeArea(){
    const cur=areaRef.current;if(!cur||closing)return;
    if(cur.journal){exp.current?.close();return;}
    let moved=true;   // a hélice precisa andar até o card (link direto): sem voo de volta, só esmaecer
    if(!isStatic&&status==='ready'){
      const g=1+galleryStop(cur.index);moved=Math.abs(progress-g)>.002;if(moved)jump(g);
      scene.current?.gallery.pause(false);
    }
    setClosing({to:moved?null:scene.current?.gallery.rect(cur.index)??null});
  }
  function backFromArea(){
    if(history.state?.fromHelix)history.back();   // o popstate fecha a página
    else{history.replaceState(null,'','/'+location.search);closeArea();}
  }
  const isStatic=reduced||status==='fallback';
  const theme=progress>1?'navy':themeAt(isStatic?1:progress);
  const dark=theme==='navy';
  const experiment=experimentField(progress);
  return <>
    <a className="keyboard-skip" href="#portfolio">Pular para o próximo conteúdo</a>
    <header className={`header theme-${theme}`} inert={!!area}>
      <a className="brand" href="#inicio" aria-label="Cilla Tech Park, início" onClick={(e)=>{e.preventDefault();jump(0);window.scrollTo({top:0,behavior:'instant'});}}><img src={dark?'/cilla-logo-light.svg':theme==='lime'?'/cilla-logo-navy.svg':'/cilla-logo.svg'} alt="Cilla Tech Park" width="205" height="34"/></a>
      <div className="maker-label">ESPAÇO MAKER<span>FÁBRICA DE PROTOTIPAGEM</span></div>
      <button className="skip-button" onClick={skip}>Pular experiência <span aria-hidden="true">↗</span></button>
    </header>
    <main inert={!!area}>
      <section id="inicio" className={`experience ${isStatic?'static':''}`} ref={section} data-intro-vh={scrollVh} style={{height:isStatic?'100svh':`${scrollVh+GALLERY_VH}vh`}} aria-label="Do mundo das ideias ao mundo real">
        <div className={`stage theme-${theme} ${!isStatic&&progress>=.975?'full-canvas':''}`} data-moment={step+1}>

          <div className="canvas-wrap"><canvas ref={canvas} aria-label={`Momento ${step+1}: ${moment.label}. Garra robótica M-01 em transformação.`} role="img"/>{status==='fallback'&&<Fallback/>}</div>
          {status==='loading'&&<div className="loading" role="status">Preparando possibilidades<span>•••</span></div>}
          <div className="experiment-field" aria-hidden="true" style={{clipPath:`polygon(0 ${100-experiment*125}%,100% ${120-experiment*145}%,100% 100%,0 100%)`}}/>
          <div style={{opacity:progress>1?1-smooth(galleryPhase(progress-1).transition,.01,.09):1}}><Narrative progress={introProgress} staticMode={isStatic}/></div>
          {!isStatic&&progress>=1&&<Gallery progress={progress-1} engine={scene.current?.gallery} onSelect={i=>jump(1+galleryStop(i))} onOpen={openArea}/>}
          <div className="stage-bottom" style={{opacity:progress>1?0:1}}>
            <div className="scroll-cue"><span className="scroll-icon" aria-hidden="true">↓</span><span>{isStatic?'Ideias ganham vida.':progress<.05?'Role para acompanhar a ideia':progress>.95?'A história continua.':'Avance. Volte. Descubra.'}<small>{isStatic?'Da imaginação à realidade.':`0${step+1} / ${moment.label}`}</small></span></div>
            <span className="progress-number" aria-label={`${Math.round(introProgress*100)} por cento`}>{String(Math.round(introProgress*100)).padStart(3,'0')}<small>%</small></span>
          </div>
          <nav style={{visibility:progress>1?'hidden':'visible'}} className="timeline-nav" aria-label="Momentos da experiência">{MOMENTS.map((m,i)=><button key={m.label} aria-current={step===i?'step':undefined} disabled={isStatic} onClick={()=>jump(m.start+.004)}><span className="track"><i style={{width:`${(clamp((progress-m.start)/(m.end-m.start))*100).toFixed(5)}%`}}/></span><span className="moment-number">0{i+1}</span><span>{m.label}</span></button>)}</nav>
        </div>
      </section>
      {isStatic&&<section className="accessible-story"><p className="eyebrow">{reduced?'EXPERIÊNCIA COM MOVIMENTO REDUZIDO':'A JORNADA DA IDEIA'}</p><h2>Do primeiro pensamento <br/>ao primeiro protótipo.</h2><ol>{MOMENTS.map(m=><li key={m.label}><strong>{m.title}</strong><p>{m.detail}</p></li>)}</ol></section>}
      {isStatic&&<Gallery progress={.22} staticMode onSelect={()=>{}} onOpen={openArea}/>}
    </main>
    {area&&!area.journal&&<AreaPage index={area.index} origin={area.origin} closing={closing} onBack={backFromArea} onNavigate={navigateArea} onClosed={()=>{setArea(null);setClosing(null);history.scrollRestoration=SCROLL_RESTORATION;document.getElementById('portfolio-title')?.focus({preventScroll:true});}}/>}
    {debug&&<aside className={`debug-panel ${debugOpen?'':'collapsed'}`} aria-label="Controles de prototipagem"><button className="debug-heading" onClick={()=>setDebugOpen(!debugOpen)}>LAB / TIMELINE <span>{debugOpen?'−':'+'}</span></button>{debugOpen&&<><label>Progresso <output>{(progress*100).toFixed(1)}%</output><input aria-label="Progresso manual" type="range" min="0" max="1" step="0.001" value={progress} onChange={e=>jump(Number(e.target.value))}/></label><div className="debug-moments">{MOMENTS.map((m,i)=><button key={m.label} title={m.label} onClick={()=>jump(m.start+.001)}>{i+1}</button>)}</div><label>Duração da rolagem <output>{scrollVh}vh</output><input aria-label="Duração da rolagem" type="range" min="1000" max="1800" step="50" value={scrollVh} onChange={e=>setScrollVh(+e.target.value)}/></label><label>Suavização <output>{smoothing.toFixed(2)}s</output><input aria-label="Suavização" type="range" min="0" max="0.4" step=".01" value={smoothing} onChange={e=>setSmoothing(+e.target.value)}/></label><label>Fim da fabricação <output>{Math.round(fabricationEnd*100)}%</output><input aria-label="Fim da fabricação" type="range" min=".84" max=".91" step=".01" value={fabricationEnd} onChange={e=>setFabricationEnd(+e.target.value)}/></label><button className="debug-reset" onClick={()=>jump(0)}>↺ Reiniciar experiência</button><label className="check"><input type="checkbox" checked={reduced} onChange={e=>setReduced(e.target.checked)}/> Movimento reduzido</label></>}</aside>}
  </>;
}
