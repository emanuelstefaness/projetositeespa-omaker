import {chromium} from '@playwright/test';import fs from 'node:fs';
const W=+(process.env.W||1440),Hh=+(process.env.H||900),tag=process.env.TAG||'desktop';
const browser=await chromium.launch({headless:true,executablePath:'C:/Users/celei/AppData/Local/ms-playwright/chromium-1234/chrome-win64/chrome.exe',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await browser.newPage({viewport:{width:W,height:Hh}});const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')errors.push(m.type()+': '+m.text())});
await p.goto('http://127.0.0.1:5173/?debug=1');await p.waitForFunction(()=>document.querySelector('canvas')?.dataset.camera,null,{timeout:60000});
await p.getByLabel('Suavização',{exact:true}).fill('0');await p.addStyleTag({content:'.debug-panel{visibility:hidden!important}'});
const GVH=await p.evaluate(async()=>(await import('/src/Gallery.tsx')).GALLERY_VH);
async function go(v){await p.evaluate(async([v,GVH])=>{const{progressToScroll}=await import('/src/scroll-motion.ts');const s=document.querySelector('#inicio');const range=(Number(s.dataset.introVh)/100-1)*innerHeight;scrollTo(0,s.offsetTop+(v<=1?progressToScroll(v)*range:range+(v-1)*GVH/100*innerHeight))},[v,GVH]);await p.waitForTimeout(2500);}
await go(.95);await p.waitForFunction(()=>true);await p.waitForTimeout(6000);
const g=t=>1+t*120/GVH, c=i=>1+(120+i*75)/GVH;
const shots=[['card0',c(0)],['card1',c(1)],['card2',c(2)],['card3',c(3)],['card4',c(4)],['card5',c(5)]];
const info=[];
for(const [n,v] of shots){await go(v);await p.screenshot({path:`qa/helix/${tag}-${n}.png`});if(n==='t0005'){await p.addStyleTag({content:'.narrative{visibility:hidden!important}'});await p.waitForTimeout(1500);await p.screenshot({path:`qa/helix/${tag}-${n}-only.png`});await p.addStyleTag({content:'.narrative{visibility:visible!important}'});}info.push([n,await p.evaluate(()=>{const d=document.querySelector('canvas').dataset;return {helix:d.helix,t:d.transition,active:d.active,pos:d.position,tier:d.tier,calls:d.drawcalls}})]);}
console.log(JSON.stringify(info));console.log(JSON.stringify({errors}));await browser.close();
