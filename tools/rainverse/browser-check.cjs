'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {createHash}=require('node:crypto');
const root=(process.env.COURSE_URL||'http://127.0.0.1:8864/').replace(/\/?$/,'/');
const out=process.env.QA_DIR||'/private/tmp/rainverse-check';
fs.mkdirSync(out,{recursive:true});
const checks=[],errors=[];
const done=name=>{checks.push(name);console.log('PASS',name);};
const saved=p=>p.evaluate(()=>LearningFeedback.history().filter(s=>s.courseId==='rainverse'));
const ready=p=>p.waitForFunction(()=>document.querySelector('#offline-status')?.innerText.includes('已保存'),null,{timeout:30000});
const shot=(p,file)=>p.screenshot({path:path.join(out,file+'.png'),fullPage:true,animations:'disabled'});
const section=(p,n)=>p.locator('[data-page="'+n+'"]').click();
const cold=/天街小雨|草色遥看|随风潜入夜|润物细无声|黑云翻墨|白雨跳珠|七八个星|两三点雨|孤帆远影|唯见长江|春夜喜雨|早春呈水部|望湖楼醉书|西江月|黄鹤楼送|韩愈|杜甫|苏轼|辛弃疾|李白/;
let browser;

async function open(options={},init){
  const c=await browser.newContext({viewport:{width:1280,height:800},serviceWorkers:'block',...options});
  if(init)await c.addInitScript(init);
  const p=await c.newPage();
  p.setDefaultTimeout(12000);
  p.on('pageerror',e=>errors.push(e.message));
  p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
  p.on('request',r=>{if(r.method()!=='GET'||(/^https?:/.test(r.url())&&!r.url().startsWith(root)))errors.push(r.method()+' '+r.url());});
  return {p,c};
}
async function fit(p){
  const issues=await p.evaluate(()=>{
    const overflow=[...document.querySelectorAll('main,nav,button,textarea,input,#reading,#summary,#book')].filter(el=>{
      const box=el.getBoundingClientRect();
      return box.width&&(box.right>innerWidth+1||box.left< -1||el.scrollWidth>el.clientWidth+2);
    }).map(el=>el.id||el.textContent.slice(0,20));
    if(document.documentElement.scrollWidth>innerWidth+1)overflow.push('viewport');
    return overflow;
  });
  assert.deepEqual(issues,[]);
}
async function blind(p){
  await p.waitForSelector('#verse');
  assert.equal(await p.isVisible('#reading'),false);
  assert.doesNotMatch((await p.innerText('main')).replace(/\s+/g,''),cold);
}
async function offlineBook(p,url,expected){
  const response=await p.evaluate(async url=>{
    const r=await fetch(url,{cache:'no-store'}),data=await r.arrayBuffer();
    const range=await fetch(url,{cache:'no-store',headers:{Range:'bytes=0-4'}});
    return {status:r.status,range:range.status,bounds:range.headers.get('Content-Range'),header:await range.text(),
      digest:[...new Uint8Array(await crypto.subtle.digest('SHA-256',data))]};
  },url);
  assert.deepEqual(response,{status:200,range:206,bounds:'bytes 0-4/'+expected.length,header:'%PDF-',
    digest:[...createHash('sha256').update(expected).digest()]});
}

async function journey(){
  const {p,c}=await open({serviceWorkers:'allow'});
  await p.goto(root);await ready(p);
  await p.click('a[href="courses.html?group=school"]');
  await p.fill('#course-search','窗外的雨');
  assert.equal(await p.locator('.catalog-card').count(),1);
  await p.click('a[href="rainverse.html"]');
  await blind(p);await ready(p);await fit(p);
  await shot(p,'mac-first');
  for(const n of [3,2,1,0]){await section(p,n);await blind(p);}
  const before=await p.innerText('main');
  await p.click('#reveal');
  await blind(p);
  assert.ok(before!==await p.innerText('main')||await p.isVisible('#verse:invalid'),'empty response needs visible guidance');
  assert.ok((await saved(p)).every(s=>s.records.every(r=>!r.first&&!r.done)));
  done('home, unique search result, four blind scenes, empty response stays open');

  const first='随风潜入夜，润物细无声。',reason='我留意到“无声”。<b id="probe">雨</b>';
  await p.fill('#verse',first);await p.fill('#why',reason);
  await p.reload();
  assert.equal(await p.inputValue('#verse'),first);
  assert.equal(await p.inputValue('#why'),reason);
  await p.click('#reveal');await p.waitForSelector('#reading');
  assert.equal(await p.locator('#probe').count(),0);
  const original=(await saved(p))[0].records[0].first;
  assert.ok(original.answer.includes(first)&&original.explanation.includes(reason));
  assert.equal(original.correct,null);assert.equal(original.helped,false);
  await p.locator('#reading .word').first().click();
  await p.waitForSelector('#gloss');
  assert.ok((await p.innerText('#gloss')).trim());
  await shot(p,'mac-reading');
  await p.click('[data-poem="street"]');
  const street=await p.locator('#landscape').innerHTML();
  await p.locator('.word').filter({hasText:'近却无'}).click();
  assert.notEqual(await p.locator('#landscape').innerHTML(),street);
  assert.equal(await p.getAttribute('[data-view="near"]','aria-pressed'),'true');
  await p.click('[data-pick="1"]');
  assert.match(await p.innerText('#response'),/草色/);
  await p.click('[data-pick="0"]');
  assert.match(await p.innerText('#response'),/杜甫/);
  await p.reload();
  assert.equal(await p.getAttribute('[data-pick="0"]','aria-pressed'),'true');
  assert.equal((await saved(p))[0].records[0].notes.filter(n=>n.includes('换条件')).length,1);
  await p.click('#revise');
  const second='天街小雨润如酥，草色遥看近却无。';
  await p.fill('#verse',second);await p.fill('#why','从远处看，草地才像染了绿。');
  await p.click('#reveal');await p.click('#next');
  const revised=(await saved(p))[0].records[0];
  assert.deepEqual(revised.first,original);
  assert.ok(revised.attempts.at(-1).answer.includes(second));
  assert.equal(revised.attempts.at(-1).helped,true);
  assert.equal(revised.done,true);
  done('draft reload, open answer, annotation, first answer retained after revision');

  await blind(p);await p.click('#hint');
  await p.fill('#verse','黑云翻墨未遮山，白雨跳珠乱入船。');
  await p.fill('#why','雨点猛地落在船里。');await p.click('#reveal');
  await p.waitForSelector('#reading');await fit(p);await shot(p,'mac-summer');
  await p.locator('.word').filter({hasText:'忽吹散'}).click();
  assert.equal(await p.locator('#landscape .drop').count(),0);
  await p.click('[data-view="lake"]');
  assert.ok(await p.locator('#landscape .drop').count()>30);
  await p.click('[data-pick="1"]');
  assert.match(await p.innerText('#response'),/第二句读到第三句/);
  done('literary close reading, viewpoint and weather changes, first choice preserved after retry');
  await p.click('#next');await blind(p);
  await p.click('#oral');await p.waitForSelector('#reading');await p.click('#next');
  await blind(p);await p.click('#unsure');await p.waitForSelector('#reading');await p.click('#next');
  await p.waitForSelector('#summary');await fit(p);
  const session=(await saved(p))[0];
  assert.equal(session.records.length,4);
  assert.ok(session.records[1].helps.some(h=>h.phase==='首答前'));
  assert.equal(session.records[1].first.helped,true);
  assert.ok(session.records.every(r=>r.done&&r.attempts.every(a=>a.correct===null)));
  assert.equal(await p.locator('#probe').count(),0);
  await shot(p,'mac-summary');
  done('pre-answer help, oral and unsure paths, unscored summary for all four scenes');

  const url=await p.locator('#book').evaluate(a=>a.href);
  assert.equal(url,root+'assets/rainverse-week09.pdf');
  // Check the published file out of band. A client fetch here would mask missing precaching.
  const pdf=await (await c.request.get(url)).body();
  assert.ok(pdf.length>10000&&pdf.subarray(0,5).toString()==='%PDF-');
  await p.click('a[href="records.html"]');
  await p.waitForSelector('.saved-session');
  assert.ok((await p.innerText('#records-list')).includes(first));
  assert.equal(await p.locator('#probe').count(),0);
  const file=await p.evaluate(()=>LearningBackup.exportText().content);
  const copy=await open();
  await copy.p.goto(root+'records.html');
  assert.deepEqual(await copy.p.evaluate(async text=>[(await LearningBackup.importText(text)).added,
    (await LearningBackup.importText(text)).skipped],file),[1,1]);
  await copy.p.reload();await copy.p.click('.continue-lesson');
  await copy.p.waitForSelector('#summary');
  assert.equal(copy.p.url(),root+'rainverse.html');
  assert.deepEqual((await saved(copy.p))[0].records,session.records);
  await copy.c.close();
  done('escaped records, backup, independent restore and deduplication');

  await c.setOffline(true);
  await p.click('.continue-lesson');await p.waitForSelector('#summary');
  await p.reload();await p.waitForSelector('#summary');
  await p.waitForFunction(()=>document.querySelector('#offline-status')?.innerText.includes('离线'));
  await offlineBook(p,url,pdf);
  assert.deepEqual((await saved(p))[0].records,session.records);
  await p.click('#restart');await blind(p);
  await p.fill('#verse','再试一回');
  const history=await saved(p);
  assert.equal(history.length,2);
  assert.deepEqual(history.find(s=>s.id===session.id).records,session.records);
  await c.close();
  done('offline return from records, reload, full PDF and byte range, separate new round');
}

async function screens(){
  for(const [width,height] of [[768,1024],[820,1180],[1024,768],[1180,820],[1440,900]]){
    const touch=width<1400;
    const {p,c}=await open({viewport:{width,height},hasTouch:touch,reducedMotion:'reduce'});
    const hit=loc=>touch?loc.tap():loc.click();
    await p.goto(root+'rainverse.html');
    await shot(p,width+'-first');
    for(let i=0;i<4;i++){
      await hit(p.locator('[data-page="'+i+'"]'));await blind(p);await fit(p);
      await hit(p.locator('#unsure'));await p.waitForSelector('#reading');await fit(p);
      await hit(p.locator('#reading .word').first());await p.waitForSelector('#gloss');await fit(p);
      if(width===768||width===1024)await shot(p,width+'-reading-'+i);
    }
    await c.close();done(width+'×'+height+' '+(touch?'touch':'desktop')+' / four scenes, annotations, reduced motion');
  }
  const {p,c}=await open({},()=>{Storage.prototype.setItem=()=>{throw new Error('quota');};});
  await p.goto(root+'rainverse.html');
  await p.fill('#verse','草稿');await p.click('#reveal');await p.waitForSelector('#reading');
  assert.equal(await p.evaluate(()=>LearningFeedback.storageError),true);
  assert.ok(await p.isVisible('#learning-save-status[data-state="failed"]'));
  await p.click('#next');await blind(p);
  await c.close();done('storage failure announced and next scene usable');
}
async function main(){
  browser=await chromium.launch({headless:true,executablePath:process.env.CHROME||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
  await journey();await screens();assert.deepEqual(errors,[]);
}
main().catch(e=>{console.error(e,errors);process.exitCode=1;}).finally(async()=>{
  fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({root,checks,errors,passed:!process.exitCode},null,2));
  await browser?.close();
});
