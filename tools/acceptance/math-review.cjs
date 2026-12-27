'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {at,open,visit,first,close,unseen}=require('./review-helpers');
const cards=Object.assign({},...['records','geometry','quantities','reasoning'].map(g=>require('../../math-'+g)));
const paths=Object.fromEntries(require('../../learning-feedback').courses.map(([id,,url])=>[id,url]));
async function complete(p,id){
  await p.evaluate(id=>{
    const F=LearningFeedback,t=F.courses.find(c=>c[0]===id)[1],n=id==='math'?5:1;
    const log=F.create(t,Array.from({length:n},(_,i)=>'测试题 '+i),true);
    for(let i=0;i<n;i++){log.submit(i,'测试',true);log.finish(i);}
  },id);
}
async function verify(p,q){
  if(q.sketch)await p.locator('.om-material').evaluate(img=>img.decode());
  await p.click('.om-main');
  assert.equal(await p.innerText('.om-result'),q.answer);
  assert.equal(await p.innerText('.om-why'),q.why);
  if(q.figure){
    await p.locator('.om-bridge summary').first().click();
    await p.locator('.om-figure').evaluate(img=>img.decode());
  }
  await p.locator('.om-bridge summary').last().click();
  assert.equal(await p.innerText('.om-bridge p'),q.bridge);
  assert.ok(await p.locator('.om-dialog').evaluate(d=>d.scrollWidth<=d.clientWidth));
}
test('each math review can be retrieved without clues on a new local day, never a second card',async t=>{
  const p=await open(t,820,1180);await visit(p);
  let date=25;
  for(const [id,[,q]]of Object.entries(cards)){
    await complete(p,id);
    await p.evaluate(()=>window.dispatchEvent(new Event('pageshow')));
    assert.equal(await p.isVisible('.om-home'),false,id);
    await p.clock.setFixedTime(at(++date));
    await p.evaluate(()=>window.dispatchEvent(new Event('pageshow')));
    await unseen(p,q);await verify(p,q);
    assert.equal(await p.locator('.om-origin').getAttribute('href'),paths[id]);
    await close(p);
    const s=await first(p);
    assert.equal(s.courseId,id);
    assert.equal(s.checkpoint.olympiad.later.route,'paper',id);
    assert.ok(s.records.every(r=>r.done&&r.first.correct));
    assert.equal(await p.isVisible('.om-home'),false,id);
  }
});
test('seven optional problems leave the lesson alone, including the circle frame after completion',async t=>{
  const p=await open(t,1366,820,true);
  for(const [id,[q]]of Object.entries(cards)){
    if(!q)continue;
    await visit(p,paths[id]);
    if(id==='math'){
      assert.equal(await p.locator('.om-bar').count(),0);
      const f=p.frameLocator('#lesson-frame').frameLocator('#codex-visualization');
      await f.locator('select:visible').first().selectOption('5');
      // The nested viewer resizes and scrolls as each question loads. Use keyboard focus.
      const act=name=>f.locator('[data-action="'+name+'"]:visible').press('Enter');
      await act('start');
      for(let i=0;i<5;i++){
        assert.equal(await p.locator('.om-bar').count(),0);
        await act('solution');
        await act('next');
      }
      await p.waitForSelector('.om-open');
      assert.ok((await first(p)).records.every(r=>r.done));
    }
    const initial=await p.evaluate(id=>LearningFeedback.history().find(s=>s.courseId===id),id);
    await unseen(p,q);
    await verify(p,q);
    await close(p);
    const s=await first(p);
    assert.equal(s.courseId,id);assert.equal(s.checkpoint.olympiad.now.route,'paper',id);
    if(initial)assert.deepEqual(s.records,initial.records);
    else assert.ok(s.records.every(r=>!r.done));
    await p.reload();await p.click('.om-open');
    assert.equal(await p.innerText('.om-result'),q.answer);
    await close(p);
  }
  await visit(p,'lesson.html?topic=chinese');
  assert.equal(await p.locator('.om-bar').count(),0);
});
test('iPad strokes survive a hint and solution but never enter the saved record',async t=>{
  const p=await open(t,820,1180);
  await visit(p,'triangle180.html');await unseen(p,cards.triangle180[0]);
  await p.locator('.om-pen').tap();
  const ink=p.locator('.om-surface svg'),line=ink.locator('polyline');
  await ink.scrollIntoViewIfNeeded();const rect=await ink.boundingBox();
  async function stroke(){
    await p.mouse.move(rect.x+30,rect.y+35);await p.mouse.down();
    await p.mouse.move(rect.x+150,rect.y+75,{steps:8});await p.mouse.up();
    assert.ok(await line.evaluate(l=>l.points.length>3));
  }
  await stroke();await p.click('.om-workspace .om-plain');
  assert.equal(await line.count(),0);await stroke();
  await p.fill('#om-idea','想把原来的标牌补全');
  await p.getByText('给一点线索',{exact:true}).click();
  await verify(p,cards.triangle180[0]);assert.equal(await line.count(),1);
  await close(p);await p.reload();await p.click('.om-open');
  assert.equal(await line.count(),0);
  const saved=(await first(p)).checkpoint.olympiad.now;
  assert.equal(saved.beforeHint,'想把原来的标牌补全');assert.equal(saved.hint,true);
  assert.ok(!('points' in saved));
});
test('tank flow and changing bases are only available after submitting, no compulsory actions',async t=>{
  const p=await open(t,1180,820);
  await visit(p,paths['repair-work-02']);
  assert.equal(await p.locator('#tank-plan').count(),0);
  const fields=p.locator('.answer-pair input');
  await fields.nth(0).fill('6');await fields.nth(1).fill('2');
  await p.click('#commit-answer');
  const record=(await first(p)).records[0];
  assert.ok(record.first.correct);
  for(const [minute,a,b,total]of [[0,0,0,8],[3,9,15,12],[6,30,30,12],[8,36,48,0]]){
    await p.locator('[data-minute="'+minute+'"]').tap();
    const text=await p.innerText('.tank-preview');
    for(const phrase of [a+' / 36 升',b+' / 48 升',total+' 升/分'])assert.ok(text.includes(phrase),text);
  }
  await p.locator('#tank-minute').press('ArrowLeft');
  assert.match(await p.innerText('.tank-preview'),/39 \/ 48/);
  assert.deepEqual((await first(p)).records[0],record);
  await visit(p,'repair.html?round=math-transfer-01&practice=transfer01-changing-whole&exam=1');
  await p.click('#start-assessment');
  for(let i=0;i<3;i++){
    assert.equal(await p.locator('#battery-plan').count(),0);
    await p.click('#unsure-answer');
  }
  await p.fill('#exam-answer','9/20');await p.fill('#exam-reason','第一段用10，第二段用12，剩18。');
  assert.equal(await p.locator('#battery-plan').count(),0);
  await p.clock.setFixedTime(at(26));await p.click('#commit-answer');
  const final=await first(p);assert.ok(final.records[3].first.correct);
  assert.ok(final.records.every(r=>r.done));
  await p.click('#battery-plan summary');
  for(const [base,ratio]of [[30,'9/20'],[40,'7/20'],[30,'9/20']]){
    await p.click('[data-base="'+base+'"]');
    assert.equal(await p.innerText('.battery-preview .takeaway b'),ratio);
    const proportion=await p.evaluate(()=>document.querySelector('.fraction-ruler').offsetWidth/document.querySelector('#battery-plan .amount-meter').offsetWidth);
    assert.ok(Math.abs(proportion-base/40)<.005);
  }
  assert.deepEqual((await first(p)).records,final.records);
  await p.reload();assert.ok(await p.isVisible('#battery-plan summary'));
});
test('mixed hub distinguishes one math task from a language task, no trigger from opening alone',async t=>{
  const p=await open(t);
  await visit(p,'repair.html?round=1&practice=encourage');await p.click('#unsure-answer');
  await p.clock.setFixedTime(at(26));await visit(p);
  assert.equal(await p.isVisible('.om-home'),false);
  await visit(p,'repair.html?round=1&practice=progress');await p.fill('#exam-answer','12');
  await p.clock.setFixedTime(at(27));await visit(p);
  assert.equal(await p.isVisible('.om-home'),false);
  await visit(p,'repair.html?round=1&practice=progress');await p.fill('#exam-answer','12');await p.click('#commit-answer');
  const s=await first(p);
  assert.ok(s.records[1].first.correct);assert.equal(s.checkpoint.mathVisit.index,1);
  await p.clock.setFixedTime(at(28));await visit(p);await unseen(p,cards.repair[1]);await verify(p,cards.repair[1]);
  await close(p);assert.deepEqual((await first(p)).records,s.records);
});
test('legacy titles continue the same session after the wording change',async t=>{
  const p=await open(t);
  for(const [id,old]of [['journey','人停了，图上的线为什么还在？'],['discount','打折再加运费，为什么不能一起乘？'],['weighted','两组平均数都有了，为什么不能再除以2？']]){
    const L=require('../../'+id+'-content');
    await visit(p);
    await p.evaluate(({old,tasks})=>{
      const log=LearningFeedback.create(old,tasks,true);
      log.note(0,'旧版记录测试');
    },{old,tasks:L.questions||L.tasks});
    const session=await first(p);
    assert.equal(session.courseId,id);
    await visit(p,paths[id]);
    const active=await p.evaluate(()=>LearningFeedback.history()[0]);
    assert.equal(active.id,session.id);
    assert.ok(active.records[0].notes.includes('旧版记录测试'));
    if(cards[id][0]){
      await unseen(p,cards[id][0]);await p.click('.om-main');
      assert.equal((await first(p)).id,session.id);await close(p);
    }
  }
  await visit(p,'records.html');
  const content=await p.evaluate(()=>LearningBackup.exportText().content);
  const other=await open(t,820,1180);await visit(other,'records.html');
  assert.equal((await other.evaluate(content=>LearningBackup.importText(content),content)).added,3);
  const saved=await other.evaluate(()=>LearningFeedback.history());
  assert.ok(saved.every(s=>s.records[0].notes.includes('旧版记录测试')));
  assert.equal(saved.find(s=>s.courseId==='journey').checkpoint.olympiad.now.scene,cards.journey[0].scene);
});
test('offline drawing, solution figure and later retrieval all work on a visited route',async t=>{
  const p=await open(t,820,1180,true);
  await visit(p,paths.journey);
  await p.waitForFunction(()=>document.querySelector('#offline-status')?.textContent.includes('已保存'),null,{timeout:60000});
  await p.context().setOffline(true);await p.reload();
  await unseen(p,cards.journey[0]);await verify(p,cards.journey[0]);await close(p);
  await p.clock.setFixedTime(at(26));await visit(p);
  await unseen(p,cards.journey[1]);await verify(p,cards.journey[1]);
  await close(p);await p.reload();assert.equal(await p.isVisible('.om-home'),false);
});
test('on a slow first visit the diagram reserves its space and the drawing controls stay put',async t=>{
  const p=await open(t,820,1180);
  const q=cards.journey[0];
  let release;
  const hold=new Promise(resolve=>{release=resolve;});
  await p.route('**/'+q.sketch,async route=>{await hold;await route.continue();});
  await visit(p,paths.journey);
  const request=p.waitForRequest(r=>r.url().endsWith(q.sketch));
  await p.click('.om-open');await request;
  const image=p.locator('.om-material'),pen=p.locator('.om-pen');
  const before=await pen.boundingBox(),height=(await image.boundingBox()).height;
  release();await image.evaluate(img=>img.decode());
  const after=await pen.boundingBox();
  assert.ok(height>100,'collapsed first frame: '+height);
  assert.ok(Math.abs(after.y-before.y)<1,'drawing tools moved by '+(after.y-before.y)+' px');
});
