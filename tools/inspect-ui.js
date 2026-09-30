"use strict";
const { chromium } = require(process.env.BYTE_PLAYWRIGHT || "C:/Users/Pedro/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright");
const { pathToFileURL } = require("url");
const path = require("path");
(async () => {
  const route = process.argv[2] || "home", width = Number(process.argv[3]) || 1366, height = Number(process.argv[4]) || 768;
  const browser = await chromium.launch({headless:true, executablePath: process.env.BYTE_BROWSER || "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"});
  const page = await browser.newPage({viewport:{width,height}, reducedMotion:"reduce"});
  await page.addInitScript(() => {
    localStorage.setItem("byte-intro-done","1");localStorage.setItem("byte-tutorial-done","1");localStorage.setItem("byte-level","1");
    localStorage.setItem("byte-completed",JSON.stringify({"computer-0":true}));
    localStorage.setItem("byte-voice-settings",JSON.stringify({version:1,mode:"off",volume:.75,rate:1.08}));
  });
  await page.addInitScript(require("../tests/helpers/module-stage-fixture"));
  const errors=[];page.on("pageerror",e=>errors.push(String(e)));
  await page.goto(pathToFileURL(path.resolve(__dirname,"../index.html")).href);
  await page.evaluate(r=>go(prepareModuleStage(r),{skipNarration:true}),route);
  if(process.argv[5]) await page.evaluate(code => (0,eval)(code),process.argv[5]);
  await page.evaluate(async()=> {await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})));});
  const metrics = await page.evaluate(()=>{
    const box=el=>{const r=el.getBoundingClientRect();return {class:el.className,text:el.textContent.trim().slice(0,65),x:r.x,y:r.y,w:r.width,h:r.height};};
    return {page:state.page,root:{w:document.documentElement.scrollWidth,h:document.documentElement.scrollHeight},mascots:[...document.querySelectorAll('img.mascot')].map(el=>({...box(el),parent:el.parentElement.className})),panels:[...document.querySelectorAll('main > *, main .card')].map(box),outside:[...document.querySelectorAll('main button, main input, main select')].filter(el=>{const r=el.getBoundingClientRect();return r.width && (r.right>innerWidth+1||r.bottom>innerHeight+1||r.x<0||r.y<0);}).map(box)};
  });
  console.log(JSON.stringify({errors,...metrics},null,2));
  await page.screenshot({path:path.resolve(__dirname,'../validation/remodel-'+route+'-'+width+'.png'),fullPage:true});
  await browser.close();
})().catch(e=>{console.error(e);process.exitCode=1;});
