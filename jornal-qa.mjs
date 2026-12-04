// QA do caderno da área no site (entrada no card da hélice). Servidor em 5173:  node jornal-qa.mjs
import {chromium} from '@playwright/test';import fs from 'node:fs';
const dir='qa-jornal';fs.mkdirSync(dir,{recursive:true});
const browser=await chromium.launch({executablePath:'C:/Users/celei/AppData/Local/ms-playwright/chromium-1234/chrome-win64/chrome.exe',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await browser.newPage({viewport:{width:1440,height:900}});const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
const shot=n=>p.screenshot({path:`${dir}/${n}.png`});
const st=()=>p.evaluate(()=>({mode:document.body.dataset.mode,url:location.pathname,active:document.querySelector('canvas').dataset.active,pos:document.querySelector('canvas').dataset.position,scrollY:Math.round(scrollY),focus:document.activeElement?.getAttribute('aria-label')||document.activeElement?.className}));
const mode=m=>p.waitForFunction(m=>document.body.dataset.mode===m,m,{timeout:120000});
const out={};
await p.goto('http://127.0.0.1:5173/?debug=1');await p.waitForFunction(()=>document.querySelector('canvas')?.dataset.camera,null,{timeout:60000});
await p.getByLabel('Suavização',{exact:true}).fill('0');await p.addStyleTag({content:'.debug-panel{visibility:hidden!important}'});
await p.getByRole('button',{name:/Pular experiência/}).click();
await p.waitForFunction(()=>document.querySelector('canvas').dataset.active==='0',null,{timeout:90000});await p.waitForTimeout(2500);
await p.getByRole('button',{name:'Selecionar AgroTech'}).click();await p.waitForTimeout(3500);out.before=await st();
await p.getByRole('button',{name:'Explorar área ↗'}).click();
await p.getByRole('button',{name:'Explorar área ↗'}).click({force:true,timeout:1500}).catch(()=>{});
await p.waitForFunction(()=>__exp.u>.5,null,{timeout:60000});await shot('1-entrada');
await mode('reading');await p.waitForTimeout(2500);out.reading={...await st(),landed:await p.evaluate(()=>!!document.querySelector('.jr-hero-img canvas'))};await shot('2-leitura');
await p.mouse.move(720,500);for(let k=0;k<5;k++){await p.mouse.wheel(0,500);await p.waitForTimeout(250);}
out.mid={...await st(),jr:await p.evaluate(()=>document.querySelector('.jr-scroll').scrollTop)};await shot('3-meio');
await p.keyboard.press('Escape');await mode('expo');await p.waitForTimeout(1500);out.afterEsc=await st();await shot('4-volta');
// entrar e voltar pelo botão do navegador
await p.getByRole('button',{name:'Explorar área ↗'}).click();await mode('reading');await p.waitForTimeout(800);
await p.goBack();await mode('expo');await p.waitForTimeout(800);out.afterHistory=await st();
// fechar durante a entrada
await p.getByRole('button',{name:'Explorar área ↗'}).click();await p.waitForFunction(()=>__exp.u>.35,null,{timeout:60000});
await p.getByRole('button',{name:/Voltar à exposição/}).first().click({timeout:1000}).catch(()=>p.keyboard.press('Escape'));
await mode('expo');await p.waitForTimeout(800);out.afterAbort=await st();
// celular durante a leitura
await p.getByRole('button',{name:'Explorar área ↗'}).click();await mode('reading');await p.waitForTimeout(1000);
await p.setViewportSize({width:390,height:844});await p.waitForTimeout(1800);await shot('5-celular');
await p.getByRole('button',{name:/Voltar à exposição/}).first().click();await mode('expo');await p.waitForTimeout(1200);out.mobileBack=await st();
console.log(JSON.stringify(out));console.log(JSON.stringify({errors}));await browser.close();
