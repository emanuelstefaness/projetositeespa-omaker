import {chromium} from '@playwright/test';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'C:/Users/celei/AppData/Local/ms-playwright/chromium-1234/chrome-win64/chrome.exe',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
fs.mkdirSync('qa/journey',{recursive:true});
try {
const context=await browser.newContext({viewport:{width:1440,height:1000},deviceScaleFactor:1});
const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',e=>{if(e.type()==='error')errors.push(e.text());});
await page.goto('http://127.0.0.1:5173/?debug=1',{waitUntil:'networkidle'});
await page.waitForFunction(()=>document.querySelector('canvas')?.dataset.camera);
await page.getByLabel('Suavização',{exact:true}).fill('0');await page.waitForTimeout(250);
await page.addStyleTag({content:'.debug-panel{visibility:hidden!important}'});
async function go(p,pg=page){await pg.evaluate(async p=>{const{progressToScroll}=await import('/src/scroll-motion.ts');const el=document.querySelector('.experience');scrollTo(0,progressToScroll(p)*(el.offsetHeight-innerHeight));},p);await pg.waitForFunction(p=>Math.abs(+document.querySelector('canvas').dataset.progress-p)<.0003,p);}
async function state(pg=page){return pg.evaluate(()=>({p:document.querySelector('canvas').dataset.progress,camera:document.querySelector('canvas').dataset.camera,particles:document.querySelector('canvas').dataset.particles,product:document.querySelector('canvas').dataset.product,fov:document.querySelector('canvas').dataset.fov,calls:+document.querySelector('canvas').dataset.drawcalls,step:document.querySelector('.stage').dataset.moment,overflow:document.documentElement.scrollWidth>innerWidth}));}
const states=[];
for(const p of [0,.08,.18,.25,.35,.42,.5,.59,.67,.738,.79,.83,.87,.95,1]){await go(p);await page.screenshot({path:`qa/journey/desktop-${Math.round(p*1000)}.png`});states.push(await state());console.log('Captured',p);}
await go(.5);const reversed=await state();assert.equal(reversed.camera,states[6].camera);assert.equal(reversed.particles,states[6].particles);
const stopped=await state();await page.waitForTimeout(600);assert.deepEqual(await state(),stopped);
assert.ok(new Set(states.map(x=>x.camera)).size===states.length);assert.ok(states.every(s=>!s.overflow));
await page.reload({waitUntil:'networkidle'});await page.waitForFunction(()=>document.querySelector('canvas')?.dataset.camera);
await page.getByLabel('Suavização',{exact:true}).fill('0');await page.waitForTimeout(250);await page.getByLabel('Progresso manual',{exact:true}).fill('.83');await page.waitForFunction(()=>Math.abs(+document.querySelector('canvas').dataset.progress-.83)<.001);const slider=await state();
await page.getByRole('button',{name:'↺ Reiniciar experiência'}).click();await page.waitForFunction(()=>+document.querySelector('canvas').dataset.progress===0);
await page.getByLabel('Duração da rolagem',{exact:true}).fill('1500');assert.equal(await page.locator('.experience').evaluate(el=>el.offsetHeight),15000);
await page.getByLabel('Fim da fabricação',{exact:true}).fill('.90');await page.getByLabel('Progresso manual',{exact:true}).fill('.9');await page.waitForFunction(()=>Math.abs(+document.querySelector('canvas').dataset.progress-.9)<.001);
await page.getByRole('button',{name:'Pular experiência'}).click();assert.equal(await page.evaluate(()=>document.activeElement.id),'portfolio-title');
const reducedPage=await context.newPage();await reducedPage.emulateMedia({reducedMotion:'reduce'});await reducedPage.goto('http://127.0.0.1:5173/');await reducedPage.waitForFunction(()=>document.querySelector('canvas')?.dataset.camera);const reduced=await reducedPage.evaluate(()=>({height:document.querySelector('.experience').offsetHeight,viewport:innerHeight,steps:document.querySelectorAll('.accessible-story li').length,p:document.querySelector('canvas').dataset.progress}));assert.equal(reduced.height,reduced.viewport);assert.equal(reduced.steps,9);assert.equal(reduced.p,'1.0000');
await reducedPage.screenshot({path:'qa/journey/reduced.png'});
const report={states,reverseDeterministic:true,stopsWhenScrollStops:true,slider,desktopOnly:true,reduced,errors};fs.writeFileSync('qa/journey/report.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));assert.equal(errors.length,0);
} finally {await browser.close();}
