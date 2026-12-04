import {clamp,MOMENTS,segment} from './timeline';
import {VERBS} from './art-direction';

// Short approach into the green chapter; preserve the later editorial choreography.
const SCROLL_MAP=[[0,0],[.018,.10],[.035,.128],[.095,.22],[1,1]];
export function scrollToProgress(raw:number){return remap(raw,0,1);}
export function progressToScroll(progress:number){return remap(progress,1,0);}
function remap(value:number,from:number,to:number){
 const i=Math.max(1,SCROLL_MAP.findIndex(k=>k[from]>=clamp(value)));
 const a=SCROLL_MAP[i-1],b=SCROLL_MAP[i];
 return a[to]+(b[to]-a[to])*segment(clamp(value),a[from],b[from]);
}

const READING_BEATS=[
 ...MOMENTS.filter((_,i)=>![1,5,7,8].includes(i)).map(m=>({start:m.start,end:m.end,words:m.title.split(' ').length})),
 {start:.12,end:.205,words:13},
 ...VERBS.map(v=>({start:v.start,end:v.end,words:3})),
 {start:.88,end:.915,words:9},{start:.915,end:.95,words:5},
 {start:.95,end:.975,words:9},{start:.975,end:1,words:7},
];
// The opening keeps its short scroll distance but plays at a calmer, steady pace.
const OPENING_END=.128,OPENING_RATE=.055;
const carry=(p:number)=>p<OPENING_END?1.15:.38;
export function progressPerSecond(p:number){
 if(p<OPENING_END)return OPENING_RATE;
 const beat=READING_BEATS.find(b=>p>=b.start&&p<b.end);
 if(!beat)return .14;
 const local=segment(p,beat.start,beat.end);
 // Let the transitions move; reserve readable speed for the phrase itself.
 if((local<.15&&beat.start!==0)||(local>.85&&beat.end!==1))return .14;
 const readingSeconds=clamp(beat.words/3.8,.85,3.4);
 return (beat.end-beat.start)*.70/readingSeconds;
}

/** Rate-limit only continuous wheel input. Native document position remains the
 * source of truth; direct links, the scrollbar and chapter controls stay direct.
 * The short bounded queue discards excess momentum instead of storing a tour. */
export function installReadingScroll(section:HTMLElement){
 let raf=0,pending=0,last=0,lastInput=0,expectedY=window.scrollY;
 const bounds=()=>({start:section.offsetTop,range:Math.max(1,(Number(section.dataset.introVh||1400)/100-1)*innerHeight)});
 function speed(){
  const {start,range}=bounds(),p=scrollToProgress(clamp((scrollY-start)/range));
  const derivative=(progressToScroll(clamp(p+.0001))-progressToScroll(clamp(p-.0001)))/.0002;
  return Math.max(60,range*derivative*progressPerSecond(p));
 }
 function cancel(){cancelAnimationFrame(raf);raf=0;pending=0;expectedY=scrollY;}
 function tick(now:number){
  raf=0;
  const {start:s0,range:r0}=bounds(),here=scrollToProgress(clamp((scrollY-s0)/r0));
  if(now-lastInput>carry(here)*1000+170){pending=0;return;}
  const dt=Math.min((now-last)/1000,.10);last=now;
  const rate=speed();
  const ahead=Math.max(36,rate*carry(here));pending=clamp(pending,-ahead,ahead);
  const step=Math.sign(pending)*Math.max(1,Math.min(Math.abs(pending),rate*dt,Math.abs(pending)*(1-Math.exp(-dt/.075))));
  const {start,range}=bounds(),before=scrollY;
  const next=clamp(before+step,start,start+range);
  window.scrollTo({top:next,behavior:'instant'});expectedY=scrollY;
  pending-=scrollY-before;
  if(Math.abs(pending)<1.5||next===start||next===start+range){pending=0;return;}
  raf=requestAnimationFrame(tick);
 }
 function onWheel(event:WheelEvent){
  if(event.ctrlKey||event.metaKey||!event.cancelable||Math.abs(event.deltaX)>Math.abs(event.deltaY)||innerWidth<701)return;
  if((event.target as Element)?.closest?.('.debug-panel,.area-page,.jr,input,textarea,select,[contenteditable=true]'))return;
  const {start,range}=bounds(),delta=event.deltaY*(event.deltaMode===1?16:event.deltaMode===2?innerHeight:1);
  if(scrollToProgress(clamp((scrollY-start)/range))>=OPENING_END)return;
  if(!delta||scrollY<start||scrollY>start+range||(scrollY<=start&&delta<0)||(scrollY>=start+range&&delta>0))return;
  event.preventDefault();
  lastInput=performance.now();
  if(Math.sign(delta)!==Math.sign(pending))pending=0;
  // At most a short, bounded amount of travel can remain after the last input.
  const p=scrollToProgress(clamp((scrollY-start)/range));
  const ahead=Math.max(36,speed()*carry(p));
  pending=clamp(pending+delta,-ahead,ahead);expectedY=scrollY;
  // Give the first input an immediate response, even when a render is expensive.
  if(!raf){const now=performance.now();last=now-16;tick(now);}
 }
 function onScroll(){if(Math.abs(scrollY-expectedY)>2)cancel();}
 window.addEventListener('wheel',onWheel,{passive:false});
 window.addEventListener('scroll',onScroll,{passive:true});
 window.addEventListener('pointerdown',cancel,{passive:true});
 window.addEventListener('keydown',cancel);
 window.addEventListener('resize',cancel);
 return()=>{cancel();window.removeEventListener('wheel',onWheel);window.removeEventListener('scroll',onScroll);window.removeEventListener('pointerdown',cancel);window.removeEventListener('keydown',cancel);window.removeEventListener('resize',cancel);};
}
