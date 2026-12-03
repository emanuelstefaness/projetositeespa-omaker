import type {CSSProperties} from 'react';
import {MOMENTS,momentAt} from './timeline';
import {VERBS,textEnvelope} from './art-direction';

export function Narrative({progress,staticMode}:{progress:number;staticMode:boolean}){
 const p=staticMode?1:progress,index=momentAt(p),chapter=MOMENTS[index];
 let start:number=chapter.start,end:number=chapter.end;
 let layout=['hero','manifesto','paper-intro','drawing','dimension','experiment','fabrication','revelation','signature'][index];
 let content;
 if(index===0)content=<><p className="narrative-kicker">DO MUNDO DAS IDEIAS AO MUNDO REAL</p><h1>Tudo o que<br/>existe um dia<br/>foi apenas<br/>uma <em>ideia.</em></h1><p className="narrative-note">O começo de toda transformação.</p></>;
 else if(index===1){start=.12;end=.205;content=<h2>Mas ideias não<br/>transformam o mundo<br/>enquanto permanecem<br/><em>na cabeça.</em></h2>;}
 else if(index===2)content=<><p className="narrative-prelude">Para transformar o mundo,</p><h2>primeiro é preciso<br/>dar forma ao<br/><em>pensamento.</em></h2></>;
 else if(index===3)content=<><p className="narrative-prelude">É no primeiro traço que</p><h2>a imaginação<br/>começa a se tornar<br/><em>projeto.</em></h2><p className="narrative-note">M—01 / ESTUDO DE UMA POSSIBILIDADE</p></>;
 else if(index===4)content=<><p className="narrative-prelude">O que era pensamento<br/>agora ocupa</p><h2><em>espaço.</em></h2></>;
 else if(index===5){const verb=VERBS.find(v=>p<v.end)||VERBS[3];start=verb.start;end=verb.end;if(p>=.615)layout+=' working';content=<><p className="narrative-kicker">PROTOTIPAR É DESCOBRIR</p><h2>{verb.word}</h2><p className="narrative-note">{verb.note}</p></>;}
 else if(index===6)content=<h2>Tecnologia para<br/>transformar<br/>possibilidades<br/>em <em>realidade.</em></h2>;
 else if(index===7){if(p<.915){end=.915;content=<h2>O que antes existia<br/>apenas na sua<br/><em>imaginação...</em></h2>;}else{start=.915;layout='revelation touch';content=<h2>Agora você<br/>pode <em>tocar.</em></h2>;}}
 else if(p<.975&&!staticMode){end=.975;layout='signature invitation';content=<h2>Entre imaginar<br/>e realizar,<br/>existe um <em>espaço.</em></h2>;}
 else {start=.975;content=<><p className="narrative-kicker">ENTRE IMAGINAR E REALIZAR</p><h2>ESPAÇO<br/><em>MAKER.</em></h2><p className="signature-line">Aqui, ideias ganham vida.</p><p className="signature-credit">Cilla Tech Park <span>/</span> Fábrica de Prototipagem</p></>;}
 const state=textEnvelope(p,start,end,index===0,p>=.975);
 const style={'--text-opacity':state.opacity,'--text-y':`${state.y}px`,'--text-clip':`${state.clip}%`} as CSSProperties;
 return <article className={`narrative ${layout}`} style={style} data-reading={state.opacity>.99?'hold':'transition'} data-text-phase={index+1} aria-label={`Capítulo ${index+1}: ${chapter.label}`}>
  <div className="narrative-mask"><div className="narrative-content">{content}</div></div>
 </article>;
}
