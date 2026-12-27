'use strict';
const {test,before,after}=require('node:test'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=(process.env.COURSE_URL||'http://127.0.0.1:8895/').replace(/\/?$/,'/');
const cards=Object.assign({},...['counting','numbers','motion'].map(g=>require('../../olympiad-'+g)));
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
test('all 28 ordinary lessons allow an unaided start and a paper check without completing any required work',async t=>{
  const p=await open(t);
  let date=25;
  for(const [id,[q,later]]of Object.entries(cards)){
    if(id==='yinghua')continue;
    await p.clock.setFixedTime(at(date));
    await visit(p,id+'.html');
    const before=(await p.evaluate(id=>LearningFeedback.history().find(s=>s.courseId===id),id));
    await unseen(p,q);
    await p.click('.om-main');
    assert.equal(await p.innerText('.om-result'),q.answer,id);
    assert.equal(await p.innerText('.om-why'),q.why,id);
    if(q.figure){
      await p.locator('.om-bridge summary').first().click();
      assert.ok(await p.locator('.om-figure').evaluate(async img=>{await img.decode();return img.naturalWidth>0;}));
    }
    await p.locator('.om-bridge summary').last().click();
    assert.equal(await p.innerText('.om-bridge p'),q.bridge,id);
    await close(p);
    const s=await first(p);
    assert.equal(s.courseId,id);
    assert.equal(s.checkpoint.olympiad.now.route,'paper',id);
    assert.equal(s.records.filter(r=>r.done).length,before?.records.filter(r=>r.done).length||0,id);
    assert.equal(s.records.filter(r=>r.first).length,before?.records.filter(r=>r.first).length||0,id);
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),id);
    await p.clock.setFixedTime(at(date+1));await visit(p);
    await unseen(p,later);
    await p.click('.om-main');
    assert.equal(await p.innerText('.om-result'),later.answer,id);
    assert.equal(await p.innerText('.om-why'),later.why,id);
    await p.locator('.om-bridge summary').last().click();
    assert.equal(await p.innerText('.om-bridge p'),later.bridge,id);
    await close(p);
    assert.deepEqual((await first(p)).records,s.records,id);
    date+=2;
  }
  await visit(p,'records.html');
  assert.equal(await p.evaluate(()=>LearningBackup.exportText().count),28);
});
test('an unfinished legacy bridge keeps its original eight layouts even without an answer yet',async t=>{
  const p=await open(t);
  await visit(p,'stairs.html');
  await p.evaluate(()=>{
    const tasks=structuredClone(StairsLesson.tasks);
    tasks[2].context='用长度 1 或 2 的砖铺满 5 格长条；自行识别分类对象和前面剩余长度。';
    const old=LearningFeedback.create(StairsLesson.title,tasks,true);
    old.finish(0);old.finish(1);
  });
  await p.reload();
  assert.doesNotMatch(await p.innerText('#stair-task'),/伸缩缝/);
  await p.click('[data-tile="1"]');await p.click('[data-tile="2"]');
  assert.deepEqual((await first(p)).checkpoint.stairs.tiles,[1,2]);
  await p.fill('#tile-answer','8');await p.click('[data-submit]');
  assert.equal((await first(p)).records[2].first.correct,true);
  await p.locator('[data-next]').first().click();await p.click('#stair-restart');
  assert.match((await first(p)).records[2].context,/伸缩缝/);
  assert.equal(await p.locator('.om-bar').count(),1);
});
test('new bridge refuses a straddling brick, checks the changed rule and preserves 8 as the first attempt',async t=>{
  const p=await open(t,820,1180);
  await visit(p,'stairs.html');
  assert.doesNotMatch(await p.innerText('body'),/拆解最后一跳|分类计数与递推/);
  await p.fill('#guess','5');await p.click('[data-submit]');await p.locator('[data-next]').first().click();
  await p.click('[data-choice=last]');await p.click('[data-submit]');await p.locator('[data-next]').first().click();
  assert.match(await p.innerText('#stair-task'),/伸缩缝/);
  assert.equal(await p.locator('.stair-response').count(),0);
  assert.equal(await p.locator('.has-joint').count(),1);
  await p.click('[data-tile="1"]');await p.click('[data-tile="2"]');
  assert.match(await p.innerText('#tile-status'),/压住/);
  assert.deepEqual((await first(p)).checkpoint.stairs.tiles,[1]);
  await p.click('[data-tile="1"]');await p.click('[data-tile="2"]');await p.click('[data-tile="1"]');
  assert.match(await p.innerText('#tile-status'),/铺好了/);
  await p.fill('#tile-answer','8');await p.click('[data-submit]');
  assert.equal((await first(p)).records[2].first.correct,false);
  assert.match(await p.innerText('.stair-response'),/2 × 3 ＝ 6/);
  await p.fill('#tile-answer','6');await p.click('[data-submit]');await p.locator('[data-next]').first().click();
  await p.reload();const s=await first(p);
  assert.deepEqual(s.records[2].attempts.map(r=>r.correct),[false,true]);
  assert.match(s.records[2].first.answer,/ 8 种/);
  assert.equal(s.records.length,3);assert.ok(s.records.every(r=>r.done));
  assert.equal(s.checkpoint.olympiad,undefined);
  await visit(p);assert.equal(await p.isVisible('.om-home'),false);
  await p.clock.setFixedTime(at(26));await p.reload();await unseen(p,cards.stairs[1]);
  await p.click('.om-work .om-plain:last-child');await close(p);
  const after=await first(p);
  assert.equal(after.id,s.id);assert.equal(after.checkpoint.olympiad.later.route,'read');
  assert.deepEqual(after.records[2].first,s.records[2].first);
  assert.equal(after.completedAt,s.completedAt);
});
test('iPad: save before help, optional hint and self-report, one delayed question, no repeat, exact backup round trip',async t=>{
  const p=await open(t,1024,768);
  await visit(p,'stairs.html');
  await unseen(p,cards.stairs[0]);
  const text='我先按长音个数分。<b>草稿</b>';
  await p.fill('#om-idea',text);await close(p);await p.reload();await unseen(p,cards.stairs[0]);
  assert.equal(await p.inputValue('#om-idea'),text);
  await p.click('.om-work .om-plain:first-child');
  assert.equal(await p.innerText('.om-light'),cards.stairs[0].hint);
  await p.fill('#om-idea','我再按最后一个音分。');await p.click('.om-main');assert.equal(await p.locator('.om-prior b').count(),0);
  await p.click('.om-work .om-row button:last-child');await close(p);
  const initial=await first(p);
  assert.equal(initial.checkpoint.olympiad.now.self,'unsure');
  assert.equal(initial.checkpoint.olympiad.now.route,'wrote');
  assert.ok(initial.checkpoint.olympiad.now.hint);
  assert.equal(initial.records.at(-1).helps.length,0);
  await visit(p);assert.equal(await p.isVisible('.om-home'),false);
  await p.clock.setFixedTime(at(26));await p.reload();
  assert.equal(await p.locator('.om-home:visible').count(),1);
  assert.doesNotMatch(await p.innerText('.om-home'),/楼梯|踩旗|分类|灯/);
  await p.click('.om-home .om-plain');await p.reload();assert.equal(await p.isVisible('.om-home'),false);
  await p.clock.setFixedTime(at(27));await p.reload();await unseen(p,cards.stairs[1]);
  await p.fill('#om-idea','先挑 1 号灯');await p.click('.om-main');
  assert.equal(await p.getAttribute('.om-origin','href'),'stairs.html');
  await p.click('.om-dialog .om-main');await p.waitForSelector('.om-home',{state:'hidden'});
  await p.reload();assert.equal(await p.isVisible('.om-home'),false);
  await visit(p,'records.html');const saved=await first(p);
  assert.deepEqual(saved.checkpoint.olympiad.now,initial.checkpoint.olympiad.now);
  assert.deepEqual(saved.records,initial.records);
  assert.equal(saved.checkpoint.olympiad.now.beforeHint,text);
  const summary=await p.innerText('#records-list');
  for(const str of ['隔天回想','先挑 1 号灯',text,'还想再理一理','我再按最后一个音分。'])assert.ok(summary.includes(str),str);
  assert.ok(saved.records.every(r=>!r.first&&!r.done));
  const file=await p.evaluate(()=>LearningBackup.exportText().content);
  const other=await open(t);await other.clock.setFixedTime(at(27));await visit(other,'records.html');
  assert.equal((await other.evaluate(content=>LearningBackup.importText(content),file)).added,1);
  await visit(other,'stairs.html');
  assert.deepEqual((await first(other)).checkpoint,saved.checkpoint);
  await other.click('.om-bar .om-plain');assert.equal(await other.innerText('.om-result'),cards.stairs[1].answer);
  await close(other);await visit(other);assert.equal(await other.isVisible('.om-home'),false);
});
test('the 24-question clock, intermission and review remain separate',async t=>{
  const p=await open(t);
  await visit(p,'yinghua.html');assert.equal(await p.locator('.om-bar').count(),0);
  await p.locator('label:has([value="split"])').click();await p.click('[data-action="start"]');
  for(const h of [15,16,17]){
    assert.equal(await p.locator('.om-bar').count(),0);
    await p.clock.setFixedTime(at(25,h));await p.reload();
    if(h<17){assert.equal(await p.locator('.om-bar').count(),0);await p.click('[data-action="continue"]');}
  }
  await unseen(p,cards.yinghua[0]);await close(p);
  await p.click('[data-action=transfer]');assert.equal(await p.locator('.om-bar').count(),0);
  await p.clock.setFixedTime(at(26));await visit(p);await unseen(p,cards.yinghua[1]);
  await p.click('.om-main');assert.equal(await p.innerText('.om-why'),cards.yinghua[1].why);
  await close(p);await visit(p,'records.html');
  assert.ok((await p.innerText('#records-list')).includes(cards.yinghua[1].scene));
});
test('offline: a visited lesson, a next-day home prompt and its reasoning load without network',async t=>{
  const p=await open(t,820,1180,true);
  await visit(p,'stairs.html');
  await p.waitForFunction(()=>document.querySelector('#offline-status')?.textContent.includes('已保存'),null,{timeout:50000});
  await p.context().setOffline(true);await p.reload();
  await unseen(p,cards.stairs[0]);await p.click('.om-main');await close(p);
  await p.clock.setFixedTime(at(26));await visit(p);
  await unseen(p,cards.stairs[1]);await p.click('.om-main');
  assert.equal(await p.innerText('.om-why'),cards.stairs[1].why);
  await p.locator('.om-bridge summary').first().click();
  await p.locator('.om-figure').evaluate(img=>img.decode());
});
