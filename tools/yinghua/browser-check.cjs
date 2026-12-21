'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_MODULE || process.env.HOME+'/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const assert=require('node:assert/strict'), fs=require('node:fs');
const Q=require('../../yinghua-content');
const base=process.env.COURSE_URL||'http://127.0.0.1:8897/';
const url=base+'yinghua.html', out=process.env.QA_DIR||'/private/tmp/yinghua-qa';
const errors=[], report=[];
fs.mkdirSync(out,{recursive:true});
let browser;
const step=300000;
async function pageFor(viewport,extra={}) {
  const c=await browser.newContext({viewport,hasTouch:viewport.width<1200,serviceWorkers:'block',...extra});
  const page=await c.newPage();
  page.on('pageerror',err=>errors.push(err.stack||err.message));
  page.on('response',res=>{if(res.status()>=400)errors.push([res.status(),res.url()]);});
  page.setDefaultTimeout(12000);
  return page;
}
async function real() {
  const p=await pageFor({width:1366,height:768});
  const session=await p.context().newCDPSession(p);
  await session.send('Network.enable');
  session.on('Network.requestWillBeSent',({request,initiator})=>{
    if (!request.url.startsWith(base)) report.push({external:new URL(request.url).protocol,source:initiator.stack?.callFrames.map(f=>f.url.split(':')[0])||initiator.type});
  });
  await p.goto(url);
  await p.screenshot({path:out+'/start.png'});
  await p.click('[data-action=start]');
  const start=Date.now();
  await p.screenshot({path:out+'/live.png'});
  await p.waitForFunction(()=>document.querySelector('.index strong')?.textContent==='02',null,{timeout:309000});
  const elapsed=Date.now()-start;
  assert.ok(elapsed>=299000 && elapsed<=302500,elapsed);
  report.push('First switch after '+elapsed+' ms on the real browser clock');
}
async function checkPage(p,i) {
  const state=await p.evaluate(()=>({
    idx:document.querySelector('.index strong')?.textContent,
    text:document.querySelector('.problem')?.innerText,
    right:document.documentElement.scrollWidth-window.innerWidth,
    bottom:document.querySelector('.actions')?.getBoundingClientRect().bottom-window.innerHeight,
    reveal:!!document.querySelector('.topic, .answer, .transfer, .jump, details, [data-jump], .annotation'),
    article:document.body.innerText
  }));
  assert.equal(+state.idx,i+1);
  assert.ok(state.text.includes(Q[i].ask));
  assert.ok(!state.reveal && !Q.some((q,j)=>state.article.includes(q.topic)||state.article.includes(q.solution)||state.article.includes(q.variant)||(i!==j&&state.article.includes(q.ask))));
  assert.ok(state.right<=0 && state.bottom<=0,'Layout '+[p.viewportSize().width,i+1,state.right,state.bottom]);
}
async function runScreen(width,height) {
  const p=await pageFor({width,height}),size=width+'x'+height;
  await p.clock.install({time:new Date('2026-12-22T06:00:00Z')});
  await p.clock.pauseAt(new Date('2026-12-22T06:00:02Z'));
  await p.goto(url);
  assert.deepEqual(await p.evaluate(()=>Array.from(document.querySelectorAll('script[src],link[href],img[src]'),
    el=>el.src||el.href).filter(h=>!h.startsWith(location.origin+'/'))),[]);
  assert.equal(await p.locator('.problem, .answer').count(),0);
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  if(width===1366 && await p.isVisible('#expand')){
    await p.click('#expand');
    await p.waitForFunction(()=>!!document.fullscreenElement);
    await p.click('#expand');
    await p.waitForFunction(()=>!document.fullscreenElement);
  }
  await p.screenshot({path:out+'/'+size+'-start.png'});
  await p.click('[data-action=start]');
  assert.equal(await p.textContent('time'),'05:00');
  for(let i=0;i<24;i++) {
    await checkPage(p,i);
    if([1,3,4,5,7,11,18,19,20,22,23].includes(i)) await p.screenshot({path:out+'/'+size+'-'+(i+1)+'.png'});
    if(i===4) await p.click('[data-action=flag]');
    await p.clock.fastForward(step-1);
    assert.equal(await p.textContent('time'),'00:01');
    assert.equal(await p.locator('.answer').count(),0);
    await p.clock.fastForward(1);
  }
  await p.waitForSelector('.jump');
  assert.equal(await p.locator('[data-jump="4"][aria-current=true]').count(),1);
  assert.equal(await p.locator('.jump button').count(),24);
  for(let i=0;i<24;i++){
    await p.click('.jump [data-jump="'+i+'"]');
    assert.equal(await p.textContent('.answer strong'),Q[i].answer);
    assert.deepEqual(await p.locator('.paper li').allTextContents(),Q[i].steps);
    assert.equal(await p.locator('.transfer details p').isVisible(),false);
    await p.click('.transfer summary');
    assert.equal(await p.innerText('.transfer details p'),Q[i].solution);
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    assert.equal(await p.locator('.annotation').count(),Q[i].figure?1:0);
    if(Q[i].figure==='leaf') assert.equal(await p.locator('.annotation path').evaluate(el=>getComputedStyle(el).stroke!=='none'),true);
    if(Q[i].figure && width===1024 && height===768) await p.locator('.paper .diagram').screenshot({path:out+'/sol-'+(i+1)+'.png'});
    if(i===11) await p.screenshot({path:out+'/'+size+'-review.png',fullPage:true});
  }
  await p.click('[data-mark="2"]');
  await p.reload();
  assert.ok(await p.locator('.jump button[data-jump="23"].m2').count());
  await p.goto(base+'records.html');
  assert.match(await p.innerText('.saved-session'),/24 需要订正/);
  assert.match(await p.innerText('.saved-session'),/05 未核对 ★/);
  const backup=await p.evaluate(()=>LearningBackup.exportText().content);
  assert.ok(backup.includes('yinghua'));
  await p.evaluate(async s=>{localStorage.clear();await LearningBackup.importText(s);},backup);
  await p.goto(url);
  assert.ok(await p.locator('.jump button[data-jump="23"].m2').count());
  await p.click('[data-action=restart]');
  await p.click('[value=cancel]');
  assert.equal(await p.locator('.jump button').count(),24);
  await p.click('[data-action=restart]');
  await p.click('[value=reset]');
  await p.click('[data-action=start]');
  assert.equal(await p.locator('.answer').count(),0);
  assert.equal(await p.evaluate(()=>LearningFeedback.history().length),2);
  await p.context().close();
  report.push(size+' all 24 × 299999+1 ms, no leaks, fit, full review, flags, backup round trip, restart');
}
async function split() {
  const p=await pageFor({width:1024,height:768});
  await p.clock.install({time:new Date('2026-12-22T06:00:00Z')});
  await p.clock.pauseAt(new Date('2026-12-22T06:00:02Z'));
  await p.goto(base);
  assert.equal(await p.locator('a[href="yinghua.html"]').count(),1);
  await p.goto(base+'courses.html?q='+encodeURIComponent('英华'));
  assert.equal(await p.locator('#course-results a').count(),1);
  await p.click('a[href="yinghua.html"]');
  await p.tap('[value=split]');
  await p.tap('[data-action=start]');
  await p.clock.fastForward(2*step+67100);
  await checkPage(p,2);
  await p.tap('[data-action=flag]');
  await p.reload();
  assert.equal(await p.textContent('time'),'03:53');
  assert.equal(await p.getAttribute('[data-action=flag]','aria-pressed'),'true');
  await p.clock.fastForward(6*step);
  assert.ok(await p.isVisible('.rest'));
  await p.clock.fastForward(86400000);
  await p.reload();
  assert.equal(await p.locator('.transfer,.answer,.problem').count(),0);
  await p.tap('[data-action=continue]');
  await checkPage(p,8);
  await p.clock.fastForward(step*8);
  assert.ok(await p.isVisible('.rest'));
  await p.tap('[data-action=continue]');
  await checkPage(p,16);
  await p.clock.fastForward(step*8);
  assert.equal(await p.locator('[aria-current=true]').textContent(),'03★');
  await p.context().close();
  report.push('touch, entry, delayed callback, reload, no early release between rounds, overnight rest');
}
async function storageFailure() {
  const p=await pageFor({width:1180,height:820});
  await p.clock.install();
  await p.addInitScript(()=>{
    Object.defineProperty(window,'localStorage',{get(){throw new DOMException('Storage unavailable','SecurityError');}});
  });
  await p.goto(url);
  await p.tap('[data-action=start]');
  await checkPage(p,0);
  assert.equal(await p.getAttribute('#learning-save-status','data-state'),'failed');
  await p.tap('[data-action=flag]');
  await p.clock.fastForward(24*step);
  assert.equal(await p.innerText('.answer strong'),Q[0].answer);
  assert.equal(await p.getAttribute('#learning-save-status','data-state'),'failed');
  await p.context().close();
  report.push('blocked storage announced correctly, timer and review still usable');
}
async function offline() {
  const p=await pageFor({width:1180,height:820},{serviceWorkers:'allow'});
  await p.clock.install();
  await p.goto(url);
  await p.waitForFunction(()=>document.querySelector('#offline-status')?.innerText.includes('已保存'),null,{timeout:55000});
  await p.click('[data-action=start]');
  await p.context().setOffline(true);
  await p.reload();
  await checkPage(p,0);
  await p.click('[data-action=flag]');
  await p.goto(base+'records.html');
  assert.match(await p.innerText('.saved-session'),/本组回看标记 01/);
  await p.goto(base);
  await p.click('.start-link');
  await checkPage(p,0);
  await p.clock.fastForward(24*step);
  await p.click('.jump [data-jump="23"]');
  await p.click('.transfer summary');
  assert.equal(await p.innerText('.transfer details p'),Q[23].solution);
  await p.context().close();
  report.push('real service worker, warm-cache offline reload, local record, offline home resume and review');
}
(async()=>{
  try {
    browser=await chromium.launch({channel:'chrome',headless:true});
    if(process.argv.includes('--real')) await real();
    else {
      for(const size of [[1366,768],[768,1024],[1024,768],[1194,834],[1920,1080],[1024,660],[1280,720]]) await runScreen(...size);
      await split();
      await storageFailure();
      await offline();
    }
    assert.deepEqual(errors,[]);
  } catch(e) { console.error(e);process.exitCode=1; }
  finally { console.log({base,report,errors});await browser?.close(); }
})();
