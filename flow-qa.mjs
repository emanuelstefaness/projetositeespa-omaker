import {chromium} from '@playwright/test';import fs from 'node:fs';import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'C:/Users/celei/AppData/Local/ms-playwright/chromium-1234/chrome-win64/chrome.exe',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});fs.mkdirSync('qa/particle-flow',{recursive:true});
try{
const p=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[];
p.on('pageerror',e=>errors.push(e.message));p.on('console',e=>{if(e.type()==='error')errors.push(e.text());});
await p.goto('http://127.0.0.1:5173/?debug=1');await p.waitForFunction(()=>document.querySelector('canvas').dataset.camera);
await p.getByLabel('Suavização',{exact:true}).fill('0');await p.waitForTimeout(200);await p.addStyleTag({content:'.debug-panel{visibility:hidden!important}'});
async function go(progress){await p.evaluate(async progress=>{const{progressToScroll}=await import('/src/scroll-motion.ts');scrollTo(0,progressToScroll(progress)*(document.querySelector('.experience').offsetHeight-innerHeight));},progress);await p.waitForFunction(progress=>Math.abs(+document.querySelector('canvas').dataset.progress-progress)<.0002,progress);}
const frames=[];
for(const progress of [.085,.098,.108,.115,.122,.128,.15,.185,.198,.208,.218,.24]){await go(progress);await p.screenshot({path:`qa/particle-flow/flow-${Math.round(progress*1000)}.png`});frames.push(await p.locator('canvas').evaluate(c=>({...c.dataset})));console.log('Flow',progress);}
assert.equal(await p.locator('.flow-field').count(),0,'Old circular reveal still mounted');
await go(.115);assert.equal(await p.locator('canvas').getAttribute('data-particles'),frames[3].particles);
await p.screenshot({path:'qa/particle-flow/reverse-115.png'});
await p.goto('http://127.0.0.1:5173/?p=.15');await p.waitForFunction(()=>Math.abs(+document.querySelector('canvas').dataset.progress-.15)<.0002);
const before=await p.evaluate(()=>scrollY);await p.mouse.wheel(0,8000);await p.waitForTimeout(1100);
const afterBurst=await p.evaluate(()=>({y:scrollY,p:+document.querySelector('canvas').dataset.progress}));assert.ok(afterBurst.y>before);assert.ok(afterBurst.p<.17,'Strong wheel skipped the sentence');
const samples=[];for(let i=0;i<12;i++){await p.mouse.wheel(0,600);await p.waitForTimeout(40);samples.push(await p.evaluate(()=>({t:performance.now(),p:+document.querySelector('canvas').dataset.progress,y:scrollY})));}
assert.ok(samples.at(-1).p>afterBurst.p);const elapsed=(samples.at(-1).t-samples[0].t)/1000;const earlyExit=samples.find(s=>s.p>=.19);if(earlyExit)assert.ok((earlyExit.t-samples[0].t)/1000>=1.4,'Reading phrase passed too quickly');console.log('Wheel samples',samples[0],samples.at(-1),'elapsed',elapsed);
await p.waitForTimeout(1200);const stopped=await p.evaluate(()=>scrollY);await p.waitForTimeout(450);assert.equal(await p.evaluate(()=>scrollY),stopped,'Wheel queue did not settle');
await p.mouse.wheel(0,-1200);await p.waitForTimeout(1000);assert.ok(await p.evaluate(()=>scrollY)<stopped,'Direction reversal did not respond');
const reverse=await p.evaluate(()=>scrollY);
await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(1000);assert.equal(await p.evaluate(()=>scrollY),0,'Manual navigation was overridden');
assert.equal(errors.length,0,errors.join('\n'));
const report={frames,oldCircleRemoved:true,reverseParticlesIdentical:true,before,afterBurst,samples,stopped,reverse,manualNavigation:true,errors};fs.writeFileSync('qa/particle-flow/report.json',JSON.stringify(report,null,2));console.log('Particle flow and reading-scroll QA passed');
}finally{await browser.close();}

