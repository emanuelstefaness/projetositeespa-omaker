import {chromium} from '@playwright/test';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'C:/Users/celei/AppData/Local/ms-playwright/chromium-1234/chrome-win64/chrome.exe',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
fs.mkdirSync('qa/editorial',{recursive:true});
const errors=[],frames=[],layouts=[];
try{
 const page=await browser.newPage({viewport:{width:1440,height:1000}});
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:5173/?debug=1');
 await page.waitForFunction(()=>document.querySelector('canvas')?.dataset.camera);
 await page.getByLabel('Suavização',{exact:true}).fill('0');await page.waitForTimeout(250);
 await page.addStyleTag({content:'.debug-panel{visibility:hidden!important}'});
 async function go(p){await page.evaluate(async p=>{const{progressToScroll}=await import('/src/scroll-motion.ts');scrollTo(0,progressToScroll(p)*(document.querySelector('.experience').offsetHeight-innerHeight));},p);await page.waitForFunction(p=>Math.abs(+document.querySelector('canvas').dataset.progress-p)<.0002,p);}
 async function inspect(){return page.evaluate(()=>{
  const a=document.querySelector('.narrative'),c=document.querySelector('canvas'),rects=[];
  const walker=document.createTreeWalker(a,NodeFilter.SHOW_TEXT);let n;
  while(n=walker.nextNode())if(n.textContent.trim()){const range=document.createRange();range.selectNodeContents(n);for(const r of range.getClientRects())rects.push({x:r.x,y:r.y,right:r.right,bottom:r.bottom});}
  return {p:+c.dataset.progress,phase:+a.dataset.textPhase,reading:a.dataset.reading,opacity:+getComputedStyle(a).opacity,text:a.innerText,theme:document.querySelector('.stage').className,rects,viewport:[innerWidth,innerHeight],overflow:document.documentElement.scrollWidth>innerWidth,camera:c.dataset.camera,particles:c.dataset.particles,calls:+c.dataset.drawcalls,triangles:+c.dataset.triangles,build:+c.dataset.build,experiment:c.dataset.experiment};
 });}
 function check(s){assert.ok(!s.overflow,`page overflow ${s.p}`);if(s.opacity>.8)assert.ok(s.rects.every(r=>r.x>=0&&r.right<=s.viewport[0]+2&&r.y>=100&&r.bottom<s.viewport[1]-110),`text clipped or overlaps navigation at ${s.p}, ${s.viewport}`);}
 const poses=[0,.06,.15,.26,.36,.42,.49,.56,.60,.635,.67,.70,.76,.83,.895,.93,.961,.99,1];

 for(const p of poses){await go(p);const s=await inspect();check(s);frames.push(s);await page.screenshot({path:`qa/editorial/frame-${Math.round(p*1000)}.png`});console.log('Inspected',p,s.calls,s.triangles);}
 const reversePoses=[.99,.76,.635,.49,.26,.06,0];
 for(const p of reversePoses){await go(p);const actual=await inspect(),expected=frames.find(s=>s.p===p);assert.equal(actual.camera,expected.camera);assert.equal(actual.particles,expected.particles);await page.screenshot({path:`qa/editorial/back-${Math.round(p*1000)}.png`});}
 const reversePixels=JSON.parse(execFileSync('python',['-c',`from PIL import Image,ImageChops
import json
from pathlib import Path
root=Path('qa/editorial');result=[]
for p in [990,760,635,490,260,60,0]:
 a=Image.open(root/f'frame-{p}.png').convert('RGB');b=Image.open(root/f'back-{p}.png').convert('RGB');d=ImageChops.difference(a,b)
 result.append({'p':p/1000,'differentPixels':sum(any(c) for c in d.get_flattened_data()),'maxChannelDelta':max(v[1] for v in d.getextrema())})
print(json.dumps(result))`],{encoding:'utf8'}));
 // A handful of one-level edge pixels can differ in compositor antialiasing.
 assert.ok(reversePixels.every(x=>x.differentPixels<=30&&x.maxChannelDelta<=3),JSON.stringify(reversePixels));
 for(const [width,height] of [[1280,800],[1920,1080]]){await page.setViewportSize({width,height});await page.waitForTimeout(150);for(const p of [0,.15,.26,.36,.49,.60,.635,.67,.70,.83,.93,.961,.99]){await go(p);const s=await inspect();check(s);layouts.push({p,viewport:s.viewport,text:s.text,reading:s.reading});}await go(0);await page.screenshot({path:`qa/editorial/opening-${width}.png`});}
 // Slow native-wheel steps exercise the default smoothing, followed by a fast jump.
 await page.setViewportSize({width:1440,height:1000});await page.reload();await page.waitForFunction(()=>document.querySelector('canvas')?.dataset.camera);await go(0);
 for(let i=0;i<6;i++){await page.mouse.wheel(0,100);await page.waitForTimeout(90);}
 await page.waitForFunction(()=>Math.abs(+document.querySelector('canvas').dataset.progress-scrollY/(document.querySelector('.experience').offsetHeight-innerHeight))<.0002);
 assert.ok(+(await page.locator('canvas').getAttribute('data-progress'))>.0001);
 await page.mouse.wheel(0,11000);await page.waitForTimeout(900);assert.ok(+(await page.locator('canvas').getAttribute('data-progress'))<.10,'Fast wheel skipped the opening');
 await go(.635);await page.waitForFunction(expected=>document.querySelector('canvas').dataset.camera===expected,frames.find(s=>s.p===.635).camera);
 assert.equal(errors.length,0);
 const report={desktopFrames:frames,additionalDesktopLayouts:layouts,reverseCoordinatesIdentical:true,reversePixels,slowNativeWheel:true,fastNativeWheel:true,errors};
 fs.writeFileSync('qa/editorial/report.json',JSON.stringify(report,null,2));console.log('Editorial QA passed:',frames.length,'frames,',layouts.length,'additional layouts');
}finally{await browser.close();}

