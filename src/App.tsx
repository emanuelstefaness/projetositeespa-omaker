import React, { useEffect, useRef, useState } from 'react';
import { DEFAULTS, MOMENTS, atmosphere, clamp, momentAt } from './timeline';
import type { createScene } from './scene';
import './style.css';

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
  const scene=useRef<ReturnType<typeof createScene>|null>(null);
  const config=useRef({smoothing,fabricationEnd,reduced});config.current={smoothing,fabricationEnd,reduced};
  const [debugOpen,setDebugOpen]=useState(true);
  const step=momentAt(reduced?1:progress),moment=MOMENTS[step];
  useEffect(()=>{
    const media=matchMedia('(prefers-reduced-motion: reduce)');const onChange=()=>setReduced(media.matches);
    media.addEventListener('change',onChange);return()=>media.removeEventListener('change',onChange);
  },[]);
  useEffect(()=>{
    let dead=false;
    import('./scene').then(({createScene})=>{
      if(dead||!canvas.current)return;
      try{scene.current=createScene(canvas.current);scene.current.render(0,config.current);setStatus('ready');}
      catch(error){console.warn('Visualização alternativa ativada:',error);setStatus('fallback');}
    }).catch(()=>setStatus('fallback'));
    const onLost=(event:Event)=>{event.preventDefault();setStatus('fallback');};
    canvas.current?.addEventListener('webglcontextlost',onLost);
    const el=canvas.current;
    return()=>{dead=true;el?.removeEventListener('webglcontextlost',onLost);scene.current?.dispose();scene.current=null;};
  },[]);
  useEffect(()=>{
    let raf=0,current=progress,target=progress,last=performance.now();
    const measure=()=>{const el=section.current!;target=reduced||status==='fallback'?1:clamp(-el.getBoundingClientRect().top/Math.max(1,el.offsetHeight-innerHeight));schedule();};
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
  useEffect(()=>{if(status==='ready'&&query.has('p')){const p=Number(query.get('p'));if(Number.isFinite(p))jump(clamp(p));}},[status]);
  function jump(p:number){if(reduced)return;const el=section.current!;window.scrollTo({top:el.offsetTop+p*(el.offsetHeight-innerHeight),behavior:'instant'});}
  function skip(){document.getElementById('portfolio')?.scrollIntoView({behavior:'instant'});document.getElementById('portfolio-title')?.focus({preventScroll:true});}
  const isStatic=reduced||status==='fallback';
  const completion=progress>.965||isStatic;
  const dark=atmosphere(progress)>.5&&progress<.79;
  const travelling=progress>.065&&!completion;
  return <>
    <a className="keyboard-skip" href="#portfolio">Pular para o próximo conteúdo</a>
    <header className={`header ${dark?'dark':''}`}>
      <a className="brand" href="#inicio" aria-label="Cilla Tech Park, início" onClick={(e)=>{e.preventDefault();jump(0);window.scrollTo({top:0,behavior:'instant'});}}><img src="/cilla-logo.svg" alt="Cilla Tech Park" width="205" height="34"/></a>
      <div className="maker-label">ESPAÇO MAKER<span>FÁBRICA DE PROTOTIPAGEM</span></div>
      <button className="skip-button" onClick={skip}>Pular experiência <span aria-hidden="true">↗</span></button>
    </header>
    <main>
      <section id="inicio" className={`experience ${isStatic?'static':''}`} ref={section} style={{height:isStatic?'100svh':`${scrollVh}vh`}} aria-label="Do mundo das ideias ao mundo real">
        <div className={`stage ${dark?'dark':''} ${travelling?'travelling':'opening'}`} data-moment={step+1}>
          <div className="stage-grid" aria-hidden="true"/>
          <div className="canvas-wrap"><canvas ref={canvas} aria-label={`Momento ${step+1}: ${moment.label}. Garra robótica M-01 em transformação.`} role="img"/>{status==='fallback'&&<Fallback/>}</div>
          {status==='loading'&&<div className="loading" role="status">Preparando possibilidades<span>•••</span></div>}
          <div className="edition"><span>DO MUNDO DAS IDEIAS AO MUNDO REAL</span><span>UMA EXPERIÊNCIA ESPAÇO MAKER</span></div>
          <div className={`narrative narrative-${step} ${completion?'complete':''}`}>
            <div className="chapter"><span className="chapter-dot"/><span>{String(step+1).padStart(2,'0')} / {moment.label}</span></div>
            {completion ? <><p className="closing-line">O que antes era apenas uma ideia,<br/><em>agora existe.</em></p><h1>ESPAÇO<br/><span>MAKER.</span></h1><p className="subtitle">Aqui, ideias ganham vida.<br/><strong>Fábrica de Prototipagem · Cilla Tech Park</strong></p></> : <><h1>{step===0&&!travelling?<>Tudo começa<br/>na <em>imaginação.</em></>:moment.title}</h1><p className="subtitle">{moment.detail}</p></>}

          </div>
          <div className="object-caption" aria-hidden="true"><span className="cross">+</span><span>{step<2?'IDEIA / EM MOVIMENTO':'M—01 / GARRA ARTICULADA'}<small>{step<2?'Da imaginação ao possível.':step<4?'Bancada de criação':step<6?'Do plano ao espaço':'Universo da fabricação'}</small></span></div>
          <div className="vertical-note" aria-hidden="true">IMAGINAR. EXPERIMENTAR. CRIAR.</div>
          <div className="stage-bottom">
            <div className="scroll-cue"><span className="scroll-icon" aria-hidden="true">↓</span><span>{isStatic?'Ideias ganham vida.':progress<.05?'Role para dar vida à ideia':progress>.95?'Continue. A história está só começando.':'Viaje no seu próprio ritmo.'}<small>{isStatic?'Uma jornada da imaginação à matéria.':'A rolagem conduz a viagem.'}</small></span></div>
            <span className="progress-number" aria-label={`${Math.round(progress*100)} por cento`}>{String(Math.round(progress*100)).padStart(3,'0')}<small>%</small></span>
          </div>
          <nav className="timeline-nav" aria-label="Momentos da experiência">{MOMENTS.map((m,i)=><button key={m.label} aria-current={step===i?'step':undefined} disabled={isStatic} onClick={()=>jump(m.start+.004)}><span className="track"><i style={{transform:`scaleX(${clamp((progress-m.start)/(m.end-m.start))})`}}/></span><span className="moment-number">0{i+1}</span><span>{m.label}</span></button>)}</nav>
        </div>
      </section>
      {isStatic&&<section className="accessible-story"><p className="eyebrow">{reduced?'EXPERIÊNCIA COM MOVIMENTO REDUZIDO':'A JORNADA DA IDEIA'}</p><h2>Do primeiro pensamento <br/>ao primeiro protótipo.</h2><ol>{MOMENTS.map(m=><li key={m.label}><strong>{m.title}</strong><p>{m.detail}</p></li>)}</ol></section>}
      <section id="portfolio" className="portfolio"><p className="eyebrow">ESPAÇO MAKER / O PRÓXIMO CAPÍTULO</p><h2 id="portfolio-title" tabIndex={-1}>Aqui, ideias<br/>ganham <em>vida.</em></h2><div className="portfolio-footer"><p>Este é só o começo.<br/><span>Em breve, os projetos que já saíram da imaginação.</span></p><button onClick={()=>{window.scrollTo({top:0,behavior:'instant'});jump(0);}}>Rever a experiência <span aria-hidden="true">↗</span></button></div><div className="portfolio-rule"><span>FUTURO PORTFÓLIO INSTITUCIONAL</span><span>CILLA TECH PARK</span></div></section>
    </main>
    {debug&&<aside className={`debug-panel ${debugOpen?'':'collapsed'}`} aria-label="Controles de prototipagem"><button className="debug-heading" onClick={()=>setDebugOpen(!debugOpen)}>LAB / TIMELINE <span>{debugOpen?'−':'+'}</span></button>{debugOpen&&<><label>Progresso <output>{(progress*100).toFixed(1)}%</output><input aria-label="Progresso manual" type="range" min="0" max="1" step="0.001" value={progress} onChange={e=>jump(Number(e.target.value))}/></label><div className="debug-moments">{MOMENTS.map((m,i)=><button key={m.label} title={m.label} onClick={()=>jump(m.start+.001)}>{i+1}</button>)}</div><label>Duração da rolagem <output>{scrollVh}vh</output><input aria-label="Duração da rolagem" type="range" min="500" max="1000" step="50" value={scrollVh} onChange={e=>setScrollVh(+e.target.value)}/></label><label>Suavização <output>{smoothing.toFixed(2)}s</output><input aria-label="Suavização" type="range" min="0" max="0.4" step=".01" value={smoothing} onChange={e=>setSmoothing(+e.target.value)}/></label><label>Fim da fabricação <output>{Math.round(fabricationEnd*100)}%</output><input aria-label="Fim da fabricação" type="range" min=".86" max=".95" step=".01" value={fabricationEnd} onChange={e=>setFabricationEnd(+e.target.value)}/></label><button className="debug-reset" onClick={()=>jump(0)}>↺ Reiniciar experiência</button><label className="check"><input type="checkbox" checked={reduced} onChange={e=>setReduced(e.target.checked)}/> Movimento reduzido</label></>}</aside>}
  </>;
}
