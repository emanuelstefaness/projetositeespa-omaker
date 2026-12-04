import {chromium} from '@playwright/test';import fs from 'node:fs';
const browser=await chromium.launch({headless:true,executablePath:'C:/Users/celei/AppData/Local/ms-playwright/chromium-1234/chrome-win64/chrome.exe',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await browser.newPage({viewport:{width:1440,height:1000}});const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});await p.goto('http://127.0.0.1:5173/?debug=1');await p.waitForFunction(()=>document.querySelector('canvas')?.dataset.camera);await p.getByLabel('Suavização',{exact:true}).fill('0');await p.addStyleTag({content:'.debug-panel{visibility:hidden!important}'});
fs.mkdirSync('qa/gallery',{recursive:true});fs.mkdirSync('public/cases',{recursive:true});
async function go(v){await p.evaluate(async v=>{const{progressToScroll}=await import('/src/scroll-motion.ts');scrollTo(0,v<=1?progressToScroll(v)*13000:13000+(v-1)*3000)},v);await p.waitForTimeout(500);}
for(const [i,v] of [.49,.65,.83].entries()){await go(v);await p.locator('canvas').screenshot({path:`public/cases/study-0${i+1}.png`});}
for(const v of [0,.12,.14,.158,.26,.37,.49,.635,.76,.96,.974,.99,1.1,1.22,1.57,1.92]){await go(v);await p.screenshot({path:`qa/gallery/frame-${Math.round(v*1000)}.png`});console.log('frame',v);}
console.log(JSON.stringify({errors}));fs.writeFileSync('qa/gallery/errors.json',JSON.stringify(errors));await browser.close();
