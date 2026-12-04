// QA da página da área (/areas/<id>): abertura a partir do card, seções, próxima área, voltar, voltar do navegador e link direto.
// Uso (Vite em 5173): node area-qa.mjs   |   W=390 H=844 TAG=mobile node area-qa.mjs
import {chromium} from '@playwright/test';import fs from 'node:fs';
const W=+(process.env.W||1440),Hh=+(process.env.H||900),tag=process.env.TAG||'desktop',dir='qa/area';fs.mkdirSync(dir,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:'C:/Users/celei/AppData/Local/ms-playwright/chromium-1234/chrome-win64/chrome.exe',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await browser.newPage({viewport:{width:W,height:Hh}});const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
const shot=n=>p.screenshot({path:`${dir}/${tag}-${n}.png`});
const act=()=>p.evaluate(()=>document.querySelector('canvas').dataset.active);
const out={};
await p.goto('http://127.0.0.1:5173/?debug=1');await p.waitForFunction(()=>document.querySelector('canvas')?.dataset.camera,null,{timeout:60000});
await p.getByLabel('Suavização',{exact:true}).fill('0');await p.addStyleTag({content:'.debug-panel{visibility:hidden!important}'});
await p.getByRole('button',{name:/Pular experiência/}).click();
await p.waitForFunction(()=>document.querySelector('canvas').dataset.active==='0',null,{timeout:90000});await p.waitForTimeout(2500);
await p.getByRole('button',{name:'Selecionar Tecnologia para Saúde'}).click();await p.waitForTimeout(3500);out.before=await act();await shot('0-card');
// abertura: quadros no meio da animação (SwiftShader é lento: os tempos são aproximados)
await p.getByRole('button',{name:'Explorar área ↗'}).click();
let at=0;for(const t of [120,380,700]){await p.waitForTimeout(t-at);at=t;await shot(`1-open-${t}`);}
await p.waitForTimeout(1500);await shot('2-hero');
out.url=new URL(p.url()).pathname;out.title=await p.title();
// seções: revela tudo e fotografa em várias alturas
await p.evaluate(()=>document.querySelectorAll('.area-rv').forEach(e=>e.classList.add('in')));
const H=await p.evaluate(()=>document.querySelector('.area-page').scrollHeight);out.pageHeight=H;
let k=0;for(let y=Hh;y<H;y+=Hh*.9){await p.evaluate(y=>document.querySelector('.area-page').scrollTo(0,y),y);await p.waitForTimeout(400);await shot(`3-scroll-${++k}`);}
// próxima área
await p.getByRole('button',{name:/PRÓXIMA ÁREA/}).click();await p.waitForTimeout(1800);
out.nextUrl=new URL(p.url()).pathname;out.nextTop=await p.evaluate(()=>document.querySelector('.area-page').scrollTop);await shot('4-next');
await p.waitForTimeout(3000);out.helixUnderneath=await act();
// voltar (botão): volta à órbita no card da área atual
await p.getByRole('button',{name:/Voltar à órbita/}).first().click();await p.waitForTimeout(300);await shot('5-closing');
await p.waitForTimeout(2500);out.afterBack={url:new URL(p.url()).pathname,page:await p.locator('.area-page').count(),active:await act(),overflow:await p.evaluate(()=>document.documentElement.style.overflow)};await shot('6-back');
// voltar do navegador
await p.getByRole('button',{name:'Explorar área ↗'}).click();await p.waitForTimeout(1800);out.reopen=new URL(p.url()).pathname;
await p.goBack();await p.waitForTimeout(2500);out.afterBrowserBack={url:new URL(p.url()).pathname,page:await p.locator('.area-page').count()};
// link direto
await p.goto('http://127.0.0.1:5173/areas/agrotech');await p.waitForSelector('.area-page');await p.waitForTimeout(1500);await shot('7-direct');
out.direct={title:await p.title(),h1:await p.locator('.area-page h1').textContent()};
await p.getByRole('button',{name:/Voltar à órbita/}).first().click();await p.waitForFunction(()=>!document.querySelector('.area-page'),null,{timeout:30000}).catch(()=>{});
out.directBack={url:new URL(p.url()).pathname,page:await p.locator('.area-page').count()};
console.log(JSON.stringify(out,null,1));console.log(JSON.stringify({errors}));await browser.close();
