export const MOMENTS = [
  {start:0,end:.12,label:'Imaginar',title:'Tudo começa na imaginação.',detail:'Uma possibilidade encontra o seu movimento.'},
  {start:.12,end:.28,label:'Viajar',title:'Uma ideia não nasceu para ficar na imaginação.',detail:'Acompanhe o que ainda não existe.'},
  {start:.28,end:.40,label:'Descobrir',title:'O primeiro passo para existir é ganhar forma.',detail:'Um novo lugar. Um primeiro traço.'},
  {start:.40,end:.52,label:'Desenhar',title:'O pensamento encontra o papel.',detail:'Cada movimento revela uma nova linha.'},
  {start:.52,end:.67,label:'Dimensionar',title:'Quando a imaginação ganha dimensão.',detail:'O desenho deixa a superfície.'},
  {start:.67,end:.79,label:'Explorar',title:'Por dentro de uma possibilidade.',detail:'Estrutura, encaixes e novos pontos de vista.'},
  {start:.79,end:.92,label:'Fabricar',title:'Agora, a ideia ganha matéria.',detail:'Da primeira camada ao último encaixe.'},
  {start:.92,end:1,label:'Existir',title:'O que antes era apenas uma ideia, agora existe.',detail:'Espaço Maker. Aqui, ideias ganham vida.'},
] as const;
export const DEFAULTS = { scrollVh: 800, smoothing: .12, fabricationEnd: .92 };
export const clamp = (v:number, min=0, max=1) => Math.max(min,Math.min(max,v));
export const segment = (p:number,a:number,b:number) => clamp((p-a)/(b-a));
export const smooth = (p:number,a:number,b:number) => { const t=segment(p,a,b); return t*t*(3-2*t); };
export const mix = (a:number,b:number,t:number) => a+(b-a)*t;
export function momentAt(p:number) { const i=MOMENTS.findIndex(m=>p<m.end);return i<0?MOMENTS.length-1:i; }
export const atmosphere=(p:number)=>Math.max(smooth(p,.065,.13)*(1-smooth(p,.25,.34)),smooth(p,.665,.715)*(1-smooth(p,.805,.915)));

// One camera crosses three physically separated environments.
// These keys are the editable master choreography: position, gaze, FOV, bank.
export const CAMERA_KEYS=[
 {p:0,pos:[0,.5,12],look:[0,.2,0],fov:34,bank:0},
 {p:.055,pos:[2.2,1.4,6],look:[2.35,.8,0],fov:43,bank:-.025},
 {p:.12,pos:[3.1,1.2,1.8],look:[3.5,1.1,-.7],fov:64,bank:-.09},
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
 {p:.83,pos:[25.85,1.25,-22.05],look:[25,.85,-24],fov:38,bank:-.035},
 {p:.87,pos:[28,3.8,-18],look:[25,1.6,-24],fov:45,bank:0},
 {p:.92,pos:[29,4,-16],look:[24.2,1.3,-24],fov:41,bank:0},
 {p:1,pos:[30,4.8,-13.3],look:[23.3,1.1,-24],fov:38,bank:0},
];
