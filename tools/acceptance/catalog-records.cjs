'use strict';
// Smoke check every record-producing route in disposable profiles. Only the
// first editable state is exercised; lesson-specific tests cover full attempts.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=(process.env.COURSE_URL||'http://127.0.0.1:8895/').replace(/\/?$/,'/');
const settings={viewport:{width:820,height:1180},reducedMotion:'reduce',serviceWorkers:'block'};

async function tryLesson(page,id,url){
  // The repair hub itself does not store a session. Enter its first practice.
  await page.goto(root+(id==='repair'?'repair.html?round=1&practice=restore':url),{waitUntil:'domcontentloaded'});
  if(id==='math'||id==='chinese'){
    let lesson=page.frameLocator('#lesson-frame');
    if(id==='math'){
      lesson=lesson.frameLocator('#codex-visualization');
      await lesson.locator('#cs-chapter').selectOption('5');
    }else await lesson.locator('#tab-practice').click();
    await lesson.locator('.practice-lab [data-action=start]').click();
    await lesson.locator('input[name=pl-answer]').first().check();
  }else{
    await page.evaluate(id=>{
      const get=selector=>[...document.querySelectorAll(selector)].find(el=>
        !el.disabled&&!el.readOnly&&el.offsetWidth>0&&el.offsetHeight>0);
      function enter(el,value){
        if(!el)return;
        el.value=value;
        for(const type of ['input','change'])el.dispatchEvent(new Event(type,{bubbles:true}));
      }
      if(id==='prexia')get('#launch-capsule')?.click();
      if(id==='yinghua')get('[data-action=start]')?.click();
      if(['balance','rocket','scale'].includes(id))get('[data-panel=quiz]')?.click();
      get('[data-annotation]')?.click();
      get('[data-choice],[data-answer],[data-option],[data-first],input[type=radio],button[data-cold],[data-guess]')?.click();
      enter(get('textarea,input[type=text],input:not([type])'),'50');
      const slider=get('input[type=range]');
      if(slider)enter(slider,slider.min||'1');
      const select=get('select');
      if(select?.options.length>1)enter(select,select.options[1].value);
    },id);
  }
  await page.waitForFunction(course=>Object.keys(localStorage).some(key=>
    key.startsWith('curiosity-station:learning:v1:')&&JSON.parse(localStorage.getItem(key)).courseId===course
  ),id,{timeout:5000});
}

test('all registered lessons write compatible drafts that survive a mixed device transfer',async t=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH});
  t.after(()=>browser.close());
  const source=await browser.newContext(settings);
  const records=await source.newPage();
  await records.goto(root+'records.html');
  const routes=await records.evaluate(()=>Array.from(new Map(LearningFeedback.courses.map(([id,,url])=>[id,url]))));
  assert.ok(routes.length>0);
  await records.goto('about:blank');
  const queue=routes.slice();
  await Promise.all(Array.from({length:3},async()=>{
    const page=await source.newPage();
    page.setDefaultTimeout(10000);
    while(queue.length){
      const [id,url]=queue.shift();
      try{await tryLesson(page,id,url);}
      catch(error){throw new Error(id+' · '+url+' · '+error.message);}
    }
    await page.close();
  }));
  await records.goto(root+'records.html');
  const file=await records.evaluate(()=>LearningBackup.exportText());
  const sessions=JSON.parse(file.content).sessions;
  assert.deepEqual(new Set(sessions.map(s=>s.courseId)),new Set(routes.map(([id])=>id)));
  const target=await browser.newContext(settings);
  const receiving=await target.newPage();
  await receiving.goto(root+'records.html');
  const result=await receiving.evaluate(text=>LearningBackup.importText(text),file.content);
  assert.equal(result.added,file.count);
  await receiving.reload();
  const restored=await receiving.evaluate(()=>JSON.parse(LearningBackup.exportText().content).sessions);
  assert.equal(restored.length,sessions.length);
  const byOrigin=new Map(restored.map(s=>[s.backupOriginId,s]));
  for(const s of sessions){
    const copy=byOrigin.get(s.id);
    assert.equal(copy?.courseId,s.courseId);
    assert.deepEqual(copy.records,s.records,s.courseId);
    assert.deepEqual(copy.checkpoint,s.checkpoint,s.courseId);
  }
  t.diagnostic(routes.length+' routes, '+sessions.length+' sessions exported, imported and re-exported');
});
