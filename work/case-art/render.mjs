// Renders the card illustrations (work/case-art/arte.html). Vite must be running on 5173.
// Light versions -> work/case-art/out/light-aN.png (cases); dark versions -> work/case-art/out/dark-aN.png (area cards, shown blurred).
// Convert to webp afterwards (see README, "Galeria helicoidal").
import {chromium} from '@playwright/test';
import {mkdirSync} from 'node:fs';
mkdirSync('work/case-art/out',{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'C:/Users/celei/AppData/Local/ms-playwright/chromium-1234/chrome-win64/chrome.exe'});
const p=await browser.newPage({viewport:{width:1700,height:1100}});
for(const mode of ['light','dark']){
 await p.goto(`http://127.0.0.1:5173/work/case-art/arte.html${mode==='dark'?'?dark':''}`);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(500);
 const n=await p.locator('svg').count();
 for(let i=1;i<=n;i++)await p.locator(`#a${i}`).screenshot({path:`work/case-art/out/${mode}-a${i}.png`});
}
await browser.close();
