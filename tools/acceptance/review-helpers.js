'use strict';
const {before,after}=require('node:test'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=(process.env.COURSE_URL||'http://127.0.0.1:8895/').replace(/\/?$/,'/');
const at=(day,h=14)=>new Date(2026,11,day,h);
let browser;
before(async()=>{browser=await chromium.launch({executablePath:process.env.CHROME_PATH});});
after(async()=>{await browser?.close();});
async function open(t,width=1280,height=800,offline=false){
  const ctx=await browser.newContext({viewport:{width,height},hasTouch:width<=1180,reducedMotion:'reduce',serviceWorkers:offline?'allow':'block'});
  const p=await ctx.newPage(),errors=[];
  p.setDefaultTimeout(9000);
  p.on('pageerror',e=>errors.push(e.message));
  p.on('response',r=>{if(r.status()>=400)errors.push(r.url()+' '+r.status());});
  t.after(async()=>{await ctx.close();assert.deepEqual(errors,[]);});
  await p.clock.setFixedTime(at(25));
  return p;
}
const visit=(p,path='')=>p.goto(base+path,{waitUntil:'domcontentloaded',timeout:40000});
const first=p=>p.evaluate(()=>LearningFeedback.history()[0]);
const close=async p=>{await p.click('.om-dialog .om-head button');await p.waitForSelector('.om-dialog',{state:'detached'});};
async function unseen(p,q){
  await p.click('.om-open');
  const d=p.locator('.om-dialog');
  assert.equal(await d.locator('.om-scene').innerText(),q.scene);
  assert.equal(await d.locator('a,.om-result,.om-bridge,.om-why').count(),0);
  const text=await d.innerText();
  for(const hidden of [q.answer,q.hint,q.why,q.bridge])assert.ok(!text.includes(hidden),hidden);
  assert.equal(await d.evaluate(n=>n.scrollWidth<=n.clientWidth&&n.getBoundingClientRect().right<=innerWidth),true);
}
module.exports={at,open,visit,first,close,unseen};
