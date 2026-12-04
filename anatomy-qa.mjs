import {chromium} from '@playwright/test';import fs from 'node:fs';import assert from 'node:assert/strict';import{execFileSync}from'node:child_process';
const b=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'C:/Users/celei/AppData/Local/ms-playwright/chromium-1234/chrome-win64/chrome.exe',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});const errors=[],states=[];
try{const p=await b.newPage({viewport:{width:1440,height:1000}});p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});await p.goto('http://127.0.0.1:5173/?debug=1');await p.waitForFunction(()=>document.querySelector('canvas')?.dataset.camera);await p.getByLabel('Suavização',{exact:true}).fill('0');await p.waitForTimeout(200);await p.addStyleTag({content:'.debug-panel{visibility:hidden!important}'});
async function go(progress){await p.evaluate(async progress=>{const{progressToScroll}=await import('/src/scroll-motion.ts');scrollTo(0,progressToScroll(progress)*(document.querySelector('.experience').offsetHeight-innerHeight));},progress);await p.waitForFunction(progress=>Math.abs(+document.querySelector('canvas').dataset.progress-progress)<.0002,progress);}
for(const progress of [0,.04,.08,.115,.15,.208,.26,.49,.635,.76,.99]){await go(progress);await p.waitForFunction(()=>Array.from(document.images).every(i=>i.complete&&i.naturalWidth>0));await p.screenshot({path:`qa/anatomy/final-${Math.round(progress*1000)}.png`});states.push(await p.locator('canvas').evaluate(c=>({...c.dataset})));console.log('Anatomy',progress);}
await go(0);await p.screenshot({path:'qa/anatomy/reverse-0.png'});assert.equal(await p.locator('canvas').getAttribute('data-brain-count'),'24192');
const comparison=JSON.parse(execFileSync('python',['-c',`from PIL import Image,ImageChops
import json
from pathlib import Path
root=Path('qa');out=[]
for n in [150,260,490,635,760,990]:
 a=Image.open(root/'editorial'/f'frame-{n}.png').convert('RGB').crop((0,105,1440,940));b=Image.open(root/'anatomy'/f'final-{n}.png').convert('RGB').crop((0,105,1440,940));d=ImageChops.difference(a,b);out.append({'p':n/1000,'differentPixels':sum(any(c) for c in d.get_flattened_data())})
a=Image.open(root/'anatomy'/'final-0.png');b=Image.open(root/'anatomy'/'reverse-0.png');out.append({'p':0,'reverseDifferentPixels':sum(any(c) for c in ImageChops.difference(a,b).get_flattened_data())})
print(json.dumps(out))`],{encoding:'utf8'}));
assert.ok(comparison.every(x=>(x.differentPixels??x.reverseDifferentPixels)<=30),JSON.stringify(comparison));
await p.setViewportSize({width:1280,height:800});await p.waitForTimeout(200);await go(0);await p.screenshot({path:'qa/anatomy/final-1280.png'});assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
assert.equal(errors.length,0,errors.join('\n'));fs.writeFileSync('qa/anatomy/report.json',JSON.stringify({states,comparison,errors},null,2));console.log('Anatomy QA passed',comparison);
}finally{await b.close();}
