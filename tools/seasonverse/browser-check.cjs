'use strict';
// Run against the root of either the local server or GitHub Pages, in fresh profiles only.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {createHash}=require('node:crypto');
const root=(process.env.COURSE_URL||'http://127.0.0.1:8864/').replace(/\/?$/,'/');
const out=process.env.QA_DIR||'/private/tmp/seasonverse-check';
fs.mkdirSync(out,{recursive:true});
const checks=[],errors=[];
const done=name=>{checks.push(name);console.log('PASS',name);};
const saved=(p,id='seasonverse')=>p.evaluate(k=>LearningFeedback.history().filter(s=>s.courseId===k),id);
const shot=(p,file)=>p.screenshot({path:path.join(out,file+'.png'),fullPage:true,animations:'disabled'});
const ready=p=>p.waitForFunction(()=>document.querySelector('#offline-status')?.innerText.includes('已保存'),null,{timeout:30000});
const read=p=>p.waitForSelector('#reading .word');
const first='竹外桃花三两枝，春江水暖鸭先知。';
const summer='小荷才露尖尖角，早有蜻蜓立上头。';
const pairs=[first,summer,'停车坐爱枫林晚，霜叶红于二月花。','孤舟蓑笠翁，独钓寒江雪。'];
const spoilers=/惠崇春江|咏柳|《小池》|晓出净慈寺|《山行》|《江雪》|苏轼|贺知章|杨万里|杜牧|柳宗元|竹外桃花三两枝|春江水暖鸭先知|碧玉妆成一树高|二月春风似剪刀|小荷才露尖尖角|早有蜻蜓立上头|接天莲叶无穷碧|映日荷花别样红|停车坐爱枫林晚|霜叶红于二月花|千山鸟飞绝|万径人踪灭|孤舟蓑笠翁|独钓寒江雪/;
let browser;

async function open(options={},init){
  const c=await browser.newContext({viewport:{width:1280,height:800},serviceWorkers:'block',...options});
  if(init)await c.addInitScript(init);
  const p=await c.newPage();
  p.setDefaultTimeout(15000);
  p.on('pageerror',e=>errors.push(e.message));
  p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
  p.on('request',r=>{if(r.method()!=='GET'||(/^https?:/.test(r.url())&&!r.url().startsWith(root)))errors.push(r.method()+' '+r.url());});
  return {p,c};
}

async function fit(p){
  const trouble=await p.evaluate(()=>{
    const all=document.querySelectorAll('main,nav,button,textarea,input,#landscape,#reading,#summary,#book,#change');
    return [...all].filter(el=>{
      const box=el.getBoundingClientRect();
      return box.width&&(box.right>innerWidth+1||box.left< -1||el.scrollWidth>el.clientWidth+2);
    }).map(el=>el.id||el.textContent.slice(0,20)).concat(document.documentElement.scrollWidth>innerWidth+1?['viewport']:[]);
  });
  assert.deepEqual(trouble,[]);
}

async function blind(p){
  await p.waitForSelector('#verse');
  assert.equal(await p.isVisible('#reading'),false);
  assert.equal(await p.isVisible('[data-pick]'),false);
  assert.doesNotMatch((await p.innerText('main')).replace(/\s+/g,''),spoilers);
}

async function switchView(p,hit){
  const views=p.locator('[data-view]');
  assert.ok(await views.count()>=2);
  const svg=p.locator('#landscape svg').first();
  const before=await svg.innerHTML();
  const next=p.locator('[data-view]:not([aria-pressed="true"])').first();
  const id=await next.getAttribute('data-view');
  await hit(next);
  assert.equal(await p.getAttribute('[data-view][aria-pressed="true"]','data-view'),id);
  assert.notEqual(await svg.innerHTML(),before);
}

async function compareOptions(p){
  const buttons=p.locator('#change [data-pick]');
  assert.ok(await buttons.count()>=2);
  await buttons.first().click();
  const response=await p.innerText('#response');
  assert.ok(response.trim());
  await buttons.last().click();
  assert.notEqual(await p.innerText('#response'),response);
  await p.reload();
  await read(p);
  assert.equal(await buttons.last().getAttribute('aria-pressed'),'true');
}

async function offlineBook(p,url){
  // Browser-side data is read only after going offline. Compare to the release file, not another cached fetch.
  const pdf=fs.readFileSync(path.join(__dirname,'../../assets/seasonverse-week10.pdf'));
  const response=await p.evaluate(async url=>{
    const r=await fetch(url,{cache:'no-store'}),data=await r.arrayBuffer();
    const range=await fetch(url,{cache:'no-store',headers:{Range:'bytes=0-4'}});
    return {status:r.status,range:range.status,bounds:range.headers.get('Content-Range'),header:await range.text(),
      digest:[...new Uint8Array(await crypto.subtle.digest('SHA-256',data))]};
  },url);
  assert.deepEqual(response,{status:200,range:206,bounds:'bytes 0-4/'+pdf.length,header:'%PDF-',
    digest:[...createHash('sha256').update(pdf).digest()]});
}

async function untitled(p){
  const prompts=new Set(),prior=(await saved(p))[0].records.map(r=>r.first);
  // The native details element opens before its asynchronous toggle event.
  // Never expose an editable field without its prompt and input handler.
  const premature=await p.evaluate(()=>{
    document.querySelector('.later > summary').click();
    return !!document.querySelector('#extra-answer').getClientRects().length&&
      !document.querySelector('#extra-task').textContent.trim();
  });
  assert.equal(premature,false,'review answer field must not precede its prompt');
  for(let i=0;i<4;i++){
    await p.waitForSelector('#extra-answer');
    const text=(await p.innerText('#extra-task')).trim();
    assert.ok(text);
    assert.doesNotMatch(text.replace(/\s+/g,''),spoilers);
    assert.ok(!prompts.has(text),'four different review prompts');
    prompts.add(text);
    assert.equal(await p.inputValue('#extra-answer'),'');
    assert.ok(!await p.isVisible('#extra-result')||!(await p.innerText('#extra-result')).trim());
    if(i===0)await p.fill('#extra-answer','我选这幅画。<em id="probe">复习</em>');
    await p.click('#extra-reveal');
    await p.waitForSelector('#extra-result');
    await p.waitForFunction(()=>document.querySelector('#extra-picture').naturalWidth>0);
    assert.ok((await p.innerText('#extra-result')).trim().length>12,'poem and explanation');
    assert.equal(await p.locator('#probe').count(),0);
    await fit(p);
    if(i===0)await shot(p,'mac-untitled');
    if(i<3)await p.click('#extra-next');
  }
  const state=(await saved(p))[0];
  assert.deepEqual(state.records.map(r=>r.first),prior);
  assert.ok(state.checkpoint.extra);
  await p.reload();await p.waitForSelector('#summary');
  assert.deepEqual((await saved(p))[0].checkpoint.extra,state.checkpoint.extra);
  await p.click('.later > summary');
  await p.waitForSelector('#extra-result');
  assert.equal(await p.innerText('#extra-task'),[...prompts].at(-1));
  await p.click('#extra-next');
  assert.equal(await p.innerText('#extra-count'),'无题画　1 / 4');
  assert.equal(await p.inputValue('#extra-answer'),'');
  assert.equal(await p.isVisible('#extra-result'),false);
  done('four title-free prompts, written and oral review, separate checkpoint preserved on reload');
}

async function journey(){
  const {p,c}=await open({serviceWorkers:'allow'});
  await p.goto(root);await ready(p);
  await p.click('a[href="courses.html?group=school"]');
  await p.fill('#course-search','窗外的雨');
  await p.click('a[href="rainverse.html"]');await ready(p);
  await p.fill('#verse','随风潜入夜，润物细无声。');await p.click('#reveal');await read(p);
  assert.equal(await p.locator('#book').evaluate(a=>a.href),root+'assets/rainverse-week09.pdf');
  const old=await saved(p,'rainverse');
  assert.equal(old.length,1);assert.match(old[0].records[0].first.answer,/随风潜入夜/);
  await p.click('a[href^="courses.html"]');
  await p.fill('#course-search','四季入画');
  assert.equal(await p.locator('.catalog-card').count(),1);
  await p.click('a[href="seasonverse.html"]');
  await blind(p);await ready(p);await fit(p);
  assert.match(await p.innerText('h1'),/四季入画/);
  await shot(p,'mac-first');
  for(const n of [3,2,1,0]){
    await p.click('[data-page="'+n+'"]');await blind(p);
    assert.equal(await p.inputValue('#verse'),'');
  }
  await p.click('#reveal');await blind(p);
  assert.ok((await p.innerText('#alert')).trim()||await p.isVisible('#verse:invalid'));
  assert.ok((await saved(p)).every(s=>s.records.every(r=>!r.first&&!r.done)));
  done('catalog and prior course, four unseen prompts, no blank submission');

  const original='竹外桃花三两支，春江水暖鸭先知。',why='我看见鸭子下了水。<b id="probe">春</b>';
  await p.fill('#verse',original);await p.fill('#why',why);await p.reload();
  assert.equal(await p.inputValue('#verse'),original);assert.equal(await p.inputValue('#why'),why);
  await p.click('#reveal');await read(p);
  assert.equal(await p.locator('#probe').count(),0);
  const initial=(await saved(p))[0].records[0].first;
  assert.equal(initial.answer,original);assert.equal(initial.explanation,why);
  assert.equal(initial.correct,null);assert.equal(initial.helped,false);
  await p.click('[data-poem="river"]');
  assert.match(await p.innerText('#poem'),/春江水暖鸭先知/);
  assert.match(await p.innerText('.check'),/枝/);
  await p.click('[data-poem="willow"]');assert.match(await p.innerText('#poem'),/二月春风似剪刀/);
  await p.click('[data-poem="river"]');
  await compareOptions(p);await fit(p);await shot(p,'mac-reading');
  await p.click('#revise');await p.fill('#verse',first);await p.fill('#why','春水渐暖，鸭子已经下水。');
  await p.click('#reveal');await read(p);await p.click('#next');await blind(p);
  const revised=(await saved(p))[0].records[0];
  assert.deepEqual(revised.first,initial);
  assert.equal(revised.attempts.at(-1).answer,first);
  assert.equal(revised.attempts.at(-1).helped,true);
  assert.equal(revised.done,true);
  done('draft reload, first character mismatch and reason, changed condition, original kept after editing');

  await p.click('#hint');assert.ok((await p.innerText('#clue')).trim());
  await p.fill('#verse',summer);await p.click('#reveal');await read(p);
  await p.click('[data-poem="pond"]');assert.match(await p.innerText('#poem'),/小荷才露尖尖角/);
  await p.click('[data-poem="lotus"]');assert.match(await p.innerText('#poem'),/接天莲叶无穷碧/);
  assert.match(await p.innerText('.check'),/《小池》/);
  assert.equal(await p.innerText('#model-title'),'换幅画再读');
  await compareOptions(p);await fit(p);await shot(p,'mac-summer');
  await p.click('#next');await blind(p);
  await p.click('#oral');await read(p);assert.equal(await p.locator('[data-pick]').count(),0);
  await p.click('#next');await blind(p);
  await p.click('#unsure');await read(p);assert.equal(await p.locator('[data-pick]').count(),0);
  await p.click('#next');await p.waitForSelector('#summary');await fit(p);
  await shot(p,'mac-summary');
  await untitled(p);
  const session=(await saved(p))[0];
  assert.equal(session.records.length,4);
  assert.ok(session.records[1].helps.some(h=>h.phase==='首答前'));
  assert.equal(session.records[1].first.helped,true);
  assert.notEqual(session.records[2].first.answer,session.records[3].first.answer);
  assert.ok(session.records.every(r=>r.done&&r.attempts.every(a=>a.correct===null)));
  assert.deepEqual(await saved(p,'rainverse'),old);
  done('lotus close-up and panorama, hint timing, oral and reading routes, no previous-session overwrite');

  const url=await p.locator('#book').evaluate(a=>a.href);
  assert.equal(url,root+'assets/seasonverse-week10.pdf');
  await p.click('a[href="records.html"]');await p.waitForSelector('.saved-session');
  await p.selectOption('#course-filter','seasonverse');
  assert.equal(await p.locator('.saved-session').count(),1);
  assert.ok((await p.innerText('#records-list')).includes(original));
  assert.equal(await p.locator('#probe').count(),0);
  const backup=await p.evaluate(()=>LearningBackup.exportText().content);
  const copy=await open();
  await copy.p.goto(root+'records.html');
  assert.deepEqual(await copy.p.evaluate(async text=>[(await LearningBackup.importText(text)).added,
    (await LearningBackup.importText(text)).skipped],backup),[2,2]);
  await copy.p.reload();await copy.p.selectOption('#course-filter','seasonverse');
  await copy.p.click('.continue-lesson');await copy.p.waitForSelector('#summary');
  assert.equal(copy.p.url(),root+'seasonverse.html');
  assert.deepEqual((await saved(copy.p))[0].records,session.records);
  assert.deepEqual((await saved(copy.p))[0].checkpoint.extra,session.checkpoint.extra);
  assert.deepEqual((await saved(copy.p,'rainverse'))[0].records,old[0].records);
  await copy.c.close();
  done('filtered history, escaped text, two independent records preserved on backup and restore');

  await c.setOffline(true);
  await p.click('.continue-lesson[href="seasonverse.html"]');await p.waitForSelector('#summary');
  await p.reload();await p.waitForSelector('#summary');
  await p.waitForFunction(()=>document.querySelector('#offline-status')?.innerText.includes('离线'));
  await offlineBook(p,url);
  assert.deepEqual((await saved(p))[0].records,session.records);
  await p.click('#restart');await blind(p);await p.fill('#verse','新一轮');
  const history=await saved(p);
  assert.equal(history.length,2);
  assert.deepEqual(history.find(s=>s.id===session.id).records,session.records);
  assert.deepEqual(await saved(p,'rainverse'),old);
  await c.close();
  done('offline restore, byte-identical week 10 PDF, range request and fresh round');
}

async function screens(){
  for(const [width,height] of [[768,1024],[820,1180],[1024,768],[1180,820],[1440,900]]){
    const touch=width<1400;
    const {p,c}=await open({viewport:{width,height},hasTouch:touch,reducedMotion:'reduce'});
    const hit=loc=>touch?loc.tap():loc.click();
    await p.goto(root+'seasonverse.html');
    await shot(p,width+'-first');
    for(let i=0;i<4;i++){
      await hit(p.locator('[data-page="'+i+'"]'));await blind(p);await fit(p);
      await hit(p.locator('#unsure'));await read(p);await fit(p);
      assert.ok((await p.innerText('#poem')).replace(/\s+/g,'').includes(pairs[i]));
      const before=await p.innerText('#gloss');
      await hit(p.locator('#reading .word').first());
      assert.notEqual(await p.innerText('#gloss'),before);
      await switchView(p,hit);await fit(p);
      if(width===768||width===1024)await shot(p,width+'-reading-'+i);
    }
    await c.close();done(width+'×'+height+' '+(touch?'touch':'desktop')+' / four annotated scenes, visual changes and reduced motion');
  }
  const {p,c}=await open({},()=>{Storage.prototype.setItem=()=>{throw new Error('quota');};});
  await p.goto(root+'seasonverse.html');
  await p.fill('#verse','暂时不能保存');await p.click('#reveal');await read(p);
  assert.equal(await p.evaluate(()=>LearningFeedback.storageError),true);
  assert.ok(await p.isVisible('#learning-save-status[data-state="failed"]'));
  await p.click('#next');await blind(p);await c.close();done('storage failure is visible and the next scene remains usable');
}

async function main(){
  browser=await chromium.launch({headless:true,executablePath:process.env.CHROME||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
  await journey();await screens();assert.deepEqual(errors,[]);
}
main().catch(e=>{console.error(e,errors);process.exitCode=1;}).finally(async()=>{
  fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({root,checks,errors,passed:!process.exitCode},null,2));
  await browser?.close();
});
