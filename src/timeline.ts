export const MOMENTS = [
 {start:0,end:.10,label:'Imaginação',title:'Tudo o que existe um dia foi apenas uma ideia.',detail:'O ponto de partida de toda transformação.'},
 {start:.10,end:.22,label:'Movimento',title:'Mas ideias não transformam o mundo enquanto permanecem na cabeça.',detail:'Uma possibilidade encontra o seu caminho.'},
 {start:.22,end:.32,label:'Concepção',title:'Para transformar o mundo, primeiro é preciso dar forma ao pensamento.',detail:'Da imaginação à primeira superfície.'},
 {start:.32,end:.44,label:'Desenho',title:'É no primeiro traço que a imaginação começa a se tornar projeto.',detail:'Contornos, proporções e novas possibilidades.'},
 {start:.44,end:.58,label:'Dimensão',title:'O que era pensamento agora ocupa espaço.',detail:'O mesmo desenho. Uma nova dimensão.'},
 {start:.58,end:.72,label:'Experimentação',title:'Experimentar. Testar. Aprender. Transformar.',detail:'Prototipar é desenvolver soluções por meio da experimentação.'},
 {start:.72,end:.88,label:'Materialização',title:'Tecnologia para transformar possibilidades em realidade.',detail:'A informação digital encontra a matéria.'},
 {start:.88,end:.95,label:'Realidade',title:'O que antes existia apenas na sua imaginação, agora você pode tocar.',detail:'Uma ideia que agora existe no mundo real.'},
 {start:.95,end:1,label:'Espaço Maker',title:'Entre imaginar e realizar, existe um espaço.',detail:'Espaço Maker. Aqui, ideias ganham vida.'},
] as const;
export const DEFAULTS = { scrollVh: 1400, smoothing: .12, fabricationEnd: .88 };
export const clamp = (v:number, min=0, max=1) => Math.max(min,Math.min(max,v));
export const segment = (p:number,a:number,b:number) => clamp((p-a)/(b-a));
export const smooth = (p:number,a:number,b:number) => { const t=segment(p,a,b); return t*t*(3-2*t); };
export const mix = (a:number,b:number,t:number) => a+(b-a)*t;
export function momentAt(p:number) { const i=MOMENTS.findIndex(m=>p<m.end);return i<0?MOMENTS.length-1:i; }
export const atmosphere=(p:number)=>Math.max(smooth(p,.065,.13)*(1-smooth(p,.25,.34)),smooth(p,.665,.715)*(1-smooth(p,.805,.915)));

// One camera crosses three physically separated environments.
// These keys are the editable master choreography: position, gaze, FOV, bank.
export const CAMERA_KEYS=[
 {p:0,pos:[2.5,.5,13.6],look:[2.5,.25,0],fov:34,bank:0},
 {p:.055,pos:[2.2,1.4,6],look:[2.35,.8,0],fov:43,bank:-.025},
 // Straight approach into the brain until the lime field covers the screen.
 {p:.12,pos:[2.5,1.4,3.9],look:[2.55,1.36,0],fov:50,bank:-.03},
 {p:.165,pos:[2.56,1.38,2.6],look:[2.62,1.34,-1.2],fov:56,bank:-.06},
 {p:.19,pos:[5.1,2.6,.1],look:[6,1.6,-4],fov:62,bank:-.12},
 {p:.28,pos:[10,3.3,-3.5],look:[12,.2,-9],fov:57,bank:.07},
 {p:.34,pos:[15,4.8,-7],look:[12,-.9,-10],fov:49,bank:.025},
 {p:.40,pos:[12.4,8.3,-9.1],look:[12,-.9,-10],fov:44,bank:0},
 {p:.46,pos:[11.8,7.2,-9.6],look:[12,-.9,-10],fov:41,bank:0},
 {p:.52,pos:[12.5,6.3,-8.7],look:[12,-.7,-10],fov:43,bank:0},
 {p:.59,pos:[15.1,2.7,-5.4],look:[12,.5,-8.8],fov:48,bank:.03},
 {p:.67,pos:[9.2,2.5,-5.4],look:[12,.6,-8.4],fov:48,bank:-.04},
 {p:.72,pos:[16,3,-10.7],look:[17,2,-13.5],fov:67,bank:-.13},
 {p:.738,pos:[18.2,3.75,-14.1],look:[20,3.25,-17.5],fov:73,bank:-.06},
 {p:.77,pos:[23,3.6,-16.8],look:[23,1.5,-21.5],fov:57,bank:.07},
 {p:.795,pos:[27.2,2.8,-19.5],look:[25,1.2,-24],fov:47,bank:0},
 {p:.83,pos:[27,2.5,-19.8],look:[25,1.15,-24],fov:43,bank:-.035},
 {p:.87,pos:[28,3.8,-18],look:[25,1.6,-24],fov:45,bank:0},
 {p:.92,pos:[29,4,-16],look:[24.2,1.3,-24],fov:41,bank:0},
 {p:1,pos:[30,4.8,-13.3],look:[23.3,1.1,-24],fov:38,bank:0},
];
