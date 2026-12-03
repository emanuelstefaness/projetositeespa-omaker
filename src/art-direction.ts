import {clamp,mix,segment,smooth} from './timeline';

// Exact primary colors extracted from public/cilla-logo.svg.
export const BRAND={blue:'#063A70',lime:'#A1F01F',paper:'#F5F5F2',ink:'#091E35',neutral:'#E9ECE6'};

/** Editorial time maps onto the approved geometric choreography. Holds slow
 * the scene down for reading, without timers, scroll locks or separate clocks. */
const TIME_MAP=[
 [0,0],[.035,.022],[.075,.075],[.10,.12],[.125,.16],[.18,.19],[.22,.28],
 [.255,.335],[.30,.37],[.32,.40],[.41,.505],[.435,.518],[.44,.52],
 [.50,.58],[.565,.655],[.58,.67],[.615,.71],[.675,.735],[.72,.79],
 [.76,.83],[.82,.87],[.88,.92],[.95,.98],[1,1],
];
export function visualTime(p:number){
 const i=Math.max(1,TIME_MAP.findIndex(k=>k[0]>=p));
 const a=TIME_MAP[i-1],b=TIME_MAP[i];
 return mix(a[1],b[1],segment(p,a[0],b[0]));
}
export const flowField=(p:number)=>smooth(p,.102,.128)*(1-smooth(p,.140,.158));
export const experimentField=(p:number)=>smooth(p,.578,.585)*(1-smooth(p,.615,.628));
export function themeAt(p:number){
 if(flowField(p)>.95||(p>=.583&&p<.705))return 'lime';
 return p<.248||(p>.577&&p<.583)||p>.95?'navy':'paper';
}
export const COLOR_KEYS=[
 {p:0,color:BRAND.blue},{p:.09,color:BRAND.ink},{p:.205,color:BRAND.ink},
 {p:.29,color:BRAND.paper},{p:.565,color:BRAND.paper},{p:.60,color:BRAND.ink},
 {p:.615,color:BRAND.lime},{p:.695,color:BRAND.lime},{p:.72,color:BRAND.neutral},
 {p:.75,color:BRAND.neutral},{p:.935,color:BRAND.paper},
 {p:.97,color:BRAND.blue},{p:1,color:BRAND.blue},
];
export function textEnvelope(p:number,start:number,end:number,first=false,last=false){
 const t=segment(p,start,end);
 const enter=first?1:smooth(t,0,.15),leave=last?0:smooth(t,.85,1);
 return {opacity:clamp(enter-leave),y:(1-enter)*38-leave*24,clip:(1-enter)*100,local:t};
}
export const VERBS=[
 {start:.58,end:.615,word:'Experimentar.',note:'Uma possibilidade. Muitos caminhos.'},
 {start:.615,end:.65,word:'Testar.',note:'Construir também é fazer perguntas.'},
 {start:.65,end:.685,word:'Aprender.',note:'Cada tentativa revela um próximo passo.'},
 {start:.685,end:.72,word:'Transformar.',note:'A ideia evolui com o que descobrimos.'},
];
