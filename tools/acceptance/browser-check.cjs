'use strict';
// Use disposable profiles. All answers and file transfers stay on the test device.
const {test,before,after}=require('node:test');
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=(process.env.COURSE_URL||'http://127.0.0.1:8895/').replace(/\/?$/,'/');
let browser;
before(async()=>{browser=await chromium.launch({executablePath:process.env.CHROME_PATH});});
after(async()=>{await browser?.close();});

async function open(t,path,tablet=false){
  const viewport=tablet?{width:820,height:1180}:{width:1280,height:800};
  const ctx=await browser.newContext({viewport,hasTouch:tablet,reducedMotion:'reduce',serviceWorkers:'block'});
  const p=await ctx.newPage(),errors=[];
  p.setDefaultTimeout(10000);
  p.on('pageerror',e=>errors.push(e.message));
  p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
  t.after(async()=>{await ctx.close();assert.deepEqual(errors,[]);});
  await p.goto(root+path,{waitUntil:'domcontentloaded',timeout:30000});
  return p;
}
const record=(p,i)=>p.evaluate(index=>LearningFeedback.history()[0].records[index],i);
const fits=async p=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),p.url());

test('brackets: an incomplete observation never scores a correct expansion as wrong',async t=>{
  const p=await open(t,'brackets.html',true);
  await p.locator('[data-cold]').first().click();
  await p.check('#cold-unsure');
  await p.click('#cold-submit');
  for(const btn of await p.locator('[data-gate]').all())await btn.click();
  await p.locator('#sample-value').press('End');
  for(const [id,n] of Object.entries({'expanded-x':'-6','expanded-constant':'8','final-x':'-1','final-constant':'8','lab-reason':'括号外的系数分别乘括号里的每一项，再合并同类项。'}))await p.fill('#'+id,n);
  await p.reload();
  await p.click('#lab-submit');
  const lab=await record(p,1);
  assert.equal(lab.first.correct,true);
  assert.equal(lab.done,true);
  assert.equal(lab.helps.length,0);
  assert.ok(await p.isVisible('#transfer-submit'));
  await fits(p);
});

test('recurring: negative differences give the same reduced fraction, equal or unaligned rows do not',async t=>{
  const p=await open(t,'recurring.html');
  await p.click('[data-page="1"]');
  const subtract=async(a,b)=>{
    await p.selectOption('#rd-shift-0',String(a));
    await p.selectOption('#rd-shift-1',String(b));
    await p.click('#rd-cancel');
    return p.innerText('#rd-proof');
  };
  assert.match(await subtract(0,2),/[−-]99x\s*＝\s*[−-]25/);
  await p.reload();
  assert.equal(await p.locator('#rd-proof .rd-fraction').last().getAttribute('aria-label'),'99分之25');
  assert.equal(await subtract(2,2),'');
  assert.match(await p.innerText('#rd-status'),/0＝0/);
  assert.equal(await subtract(0,1),'');
  assert.doesNotMatch(await p.innerText('#rd-status'),/0＝0/);
  await p.click('[data-page="2"]');
  assert.match(await subtract(1,2),/[−-]90x\s*＝\s*[−-]23/);
  await fits(p);
});

// Inspect the actual finite segments, not only the model's arm length.
test('lever: perpendicular meets the drawn line and all labels fit from 0 to 90 degrees',async t=>{
  const p=await open(t,'lever.html',true);
  const inspect=()=>p.locator('svg[aria-label*="杠杆侧视图"]').evaluate(svg=>{
    const lines=[...svg.querySelectorAll('line')],origin=svg.querySelector('circle').cx.baseVal.value;
    const [axis,arm]=[lines.find(l=>l.hasAttribute('stroke-dasharray')&&l.x2.baseVal.value>origin),
                      lines.find(l=>l.x1.baseVal.value===origin&&l.x2.baseVal.value>=origin&&!l.hasAttribute('marker-end'))];
    const dx=axis.x2.baseVal.value-axis.x1.baseVal.value,dy=axis.y2.baseVal.value-axis.y1.baseVal.value;
    const ax=arm.x2.baseVal.value,ay=arm.y2.baseVal.value;
    // SVG baseVal uses single-precision coordinates. Compare distances in drawing units.
    const length=Math.hypot(dx,dy),epsilon=0.01*length;
    const px=ax-axis.x1.baseVal.value,py=ay-axis.y1.baseVal.value;
    const {width,height}=svg.viewBox.baseVal;
    const labels=[...svg.querySelectorAll('text')].map(n=>n.getBBox());
    return {
      meets:Math.abs(px*dy-py*dx)<epsilon&&px*dx+py*dy>=-epsilon&&px*dx+py*dy<=dx*dx+dy*dy+epsilon,
      normal:Math.abs((ax-origin)*dx+(ay-arm.y1.baseVal.value)*dy)<epsilon,
      inside:labels.every(b=>b.x>=0&&b.y>=0&&b.x+b.width<=width&&b.y+b.height<=height),
      separate:labels.every((a,i)=>labels.slice(i+1).every(b=>a.x+a.width<=b.x||b.x+b.width<=a.x||a.y+a.height<=b.y||b.y+b.height<=a.y))
    };
  });
  const valid={meets:true,normal:true,inside:true,separate:true};
  assert.deepEqual(await inspect(),valid,'opening diagram');
  await p.click('[data-page="1"]');
  for(const angle of ['0','60','90']){
    await p.selectOption('#mc-angle',angle);
    for(const key of ['Home','End']){
      await p.press('#mc-b',key);
      assert.deepEqual(await inspect(),valid,angle+' '+key);
    }
  }
  await fits(p);
});

test('point reading and a poem survive actual export, fresh profile import, repeat import',async t=>{
  const p=await open(t,'courses.html',true);
  await p.fill('#course-search','古诗词');
  await p.click('a[href="seasonverse.html"]');
  await p.fill('#verse','竹外桃花三两枝');
  await p.click('#reveal');
  await p.waitForSelector('#poem');
  await p.goto(root+'chentaiqiu.html');
  await p.locator('[data-annotation]:visible').first().click();
  await p.goto(root+'records.html');
  const work=page=>page.evaluate(()=>LearningFeedback.history().map(s=>[s.courseId,s.records,s.checkpoint]).sort((a,b)=>a[0].localeCompare(b[0])));
  const source=await work(p);
  assert.deepEqual(source.map(s=>s[0]),['chentaiqiu','seasonverse']);
  const download=p.waitForEvent('download').catch(()=>null);
  await p.click('#export-records');
  assert.match(await p.innerText('#backup-status'),/已生成全部 2 次/);
  const file=await (await download).path();
  const q=await open(t,'records.html');
  assert.deepEqual(await work(q),[]);
  for(const added of [2,0]){
    await q.setInputFiles('#backup-file',file);
    await q.waitForFunction(n=>document.querySelector('#backup-status').textContent.includes('新增 '+n+' 份'),added);
    await q.reload();
    assert.deepEqual(await work(q),source);
  }
});

test('direction: unrelated units are format errors, a full-width correct answer survives reload',async t=>{
  const p=await open(t,'repair.html?round=direction-01&practice=direction-complement',true);
  const first=()=>p.evaluate(()=>LearningFeedback.history().flatMap(s=>s.records).filter(r=>r.first).map(r=>r.first));
  await p.fill('#exam-answer','50天');
  await p.click('#commit-answer');
  assert.match(await p.innerText('#exam-message'),/这次输入未计入作答/);
  assert.deepEqual(await first(),[]);
  await p.fill('#exam-answer','５０°');
  await p.click('#commit-answer');
  await p.reload();
  const attempts=await first();
  assert.equal(attempts.length,1);
  assert.equal(attempts[0].correct,true);
  assert.match(attempts[0].answer,/５０°/);
  await fits(p);
});

test('oral English: a natural response can proceed; keyword lists never receive a correctness score',async t=>{
  const p=await open(t,'activewords.html');
  await p.check('#baseline-unsure');
  await p.click('#baseline-submit');
  await p.click('#baseline-next');
  await p.click('#example-cover');
  for(const [k,v] of Object.entries({stuck:'got stuck',try:'gave it a try',figure:'figured it out',better:'worked better'}))await p.fill('#recall-'+k,v);
  await p.click('#recall-submit');
  await p.click('#recall-oral-start');
  await p.click('#recall-oral-done');
  const answer='We got stuck. We gave short passes a try, and our plan worked much better.';
  await p.fill('#sport-text',answer);
  await p.check('#sport-spoken');
  await p.click('#sport-oral-submit');
  const entry=await record(p,2);
  assert.equal(entry.done,true);
  assert.equal(entry.first.correct,null);
  assert.equal(entry.first.answer,answer);
  await p.fill('#transfer-text','got stuck gave it a try worked better');
  await p.click('#transfer-submit');
  const transfer=await record(p,3);
  assert.equal(transfer.done,false);
  assert.equal(transfer.first.correct,null);
  await fits(p);
});

test('AI rescue: answer and all three battery cards interpret the same unit',async t=>{
  const p=await open(t,'aicoding.html');
  // Isolate the transfer step. Save prior progress via the public course API.
  await p.evaluate(()=>{
    const L=AICodingLesson,session=LearningFeedback.create(L.title,L.tasks);
    session.finish(0);session.finish(1);
    session.point({aicoding:{modelChoice:'energy',predictions:{low:'abort',exact:'execute',extra:'execute'},transferOperator:'less'}});
  });
  await p.reload();
  await p.fill('#route-energy','4格');
  await p.fill('#needed-energy','６格');
  await p.fill('#transfer-reason','沙暴地面每格消耗更多电量');
  await p.click('#verify-transfer');
  assert.equal((await record(p,2)).first.correct,true);
  assert.equal(await p.locator('.transfer-result.pass').count(),3);
  assert.match(await p.locator('.transfer-result').first().innerText(),/程序会安全停止/);
});

test('a stale cached content module cannot wrongly score or discard a draft',async t=>{
  const p=await open(t,'repair.html?round=direction-01&practice=direction-complement');
  await p.fill('#exam-answer','50°');
  // Reproduce the previous module's API without accessing an external build.
  await p.evaluate(()=>{delete RepairLesson.numberValue;delete RepairLesson.fraction;});
  await p.click('#commit-answer');
  assert.match(await p.innerText('#exam-message'),/联网刷新/);
  assert.equal(await p.evaluate(()=>LearningFeedback.history().some(s=>s.records.some(r=>r.first))),false);
  await p.reload();
  assert.equal(await p.inputValue('#exam-answer'),'50°');
  await p.click('#commit-answer');
  assert.equal(await p.evaluate(()=>LearningFeedback.history().flatMap(s=>s.records).find(r=>r.first).first.correct),true);
});

test('games: a tablet tap reaches the start link and shows feedback until the game opens',async t=>{
  const p=await open(t,'',true);
  const start=p.locator('.game-entry .start-link');
  const label=await start.textContent();
  await p.locator('.hub-nav a[href="#games"]').tap();
  const box=await start.boundingBox();
  assert.ok(box.y>=0 && box.y+box.height<=p.viewportSize().height);
  let pending;
  await p.exposeFunction('recordGameStatus',status=>{pending=status;});
  await start.evaluate(el=>document.addEventListener('click',()=>window.recordGameStatus(el.textContent),{once:true}));
  await p.touchscreen.tap(box.x+box.width/2,box.y+box.height/2);
  await p.waitForURL('**/blaze-soccer.html');
  assert.match(pending,/正在打开/);
  await p.locator('#titleScreen [data-action="solo"]').tap();
  await p.locator('#pitch').waitFor({state:'visible'});
  await p.locator('#touchPad').waitFor({state:'visible'});
  await p.waitForFunction(()=>document.querySelector('#signal').hidden);
  await p.tap('#pass');
  await p.tap('#shoot');
  await p.locator('#signal.curve').waitFor({state:'visible'});
  assert.match(await p.innerText('#signal'),/凌空接力/);
  await p.goBack();
  assert.equal(await start.textContent(),label);
});

test('PWA update: previous runtime entry and draft survive, fresh units and backup work offline',async t=>{
  const ctx=await browser.newContext({viewport:{width:1024,height:768},hasTouch:true,serviceWorkers:'allow'});
  t.after(()=>ctx.close());
  const p=await ctx.newPage();
  const path='repair.html?round=direction-01&practice=direction-complement';
  // Older cache fixture, no real user's desktop or storage involved.
  await p.route('**/app.js',route=>route.fulfill({contentType:'application/javascript',body:''}));
  await p.goto(root+path);
  await p.fill('#exam-answer','５０°');
  await p.evaluate(async()=>{
    const old=await caches.open('curiosity-station-v225');
    await old.put('learning-backup.js',new Response('stale'));
    await old.put('previous-runtime.html',new Response('saved lesson'));
  });
  await p.unroute('**/app.js');
  await p.goto(root);
  await p.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:45000});
  const cachesAfter=await p.evaluate(async()=>{
    const keys=(await caches.keys()).filter(k=>/^curiosity-station-v\d+$/.test(k));
    const active=await caches.open(keys[0]);
    return {keys,old:await (await active.match('previous-runtime.html'))?.text(),
      current:(await (await active.match('learning-backup.js'))?.text())?.includes('LearningBackup')};
  });
  assert.equal(cachesAfter.keys.length,1);
  assert.notEqual(cachesAfter.keys[0],'curiosity-station-v225');
  assert.equal(cachesAfter.old,'saved lesson');
  assert.equal(cachesAfter.current,true);
  t.diagnostic('active cache '+cachesAfter.keys[0]);
  await p.goto(root+path);
  await p.waitForFunction(()=>document.querySelector('#offline-status')?.textContent.includes('已保存'),null,{timeout:45000});
  await ctx.setOffline(true);
  await p.reload();
  assert.equal(await p.inputValue('#exam-answer'),'５０°');
  await p.click('#commit-answer');
  await p.goto(root+'records.html');
  assert.equal(await p.evaluate(()=>LearningFeedback.history()[0].records.find(r=>r.first).first.correct),true);
  assert.equal(await p.evaluate(()=>LearningBackup.exportText().count),1);
  await fits(p);
});

test('brackets: a real sign error stays in the first attempt after an unassisted-by-slider correction',async t=>{
  const p=await open(t,'brackets.html');
  await p.locator('[data-cold]').first().click();
  await p.check('#cold-unsure');
  await p.click('#cold-submit');
  for(const [id,n] of Object.entries({'expanded-x':'-6','expanded-constant':'-8','final-x':'-1','final-constant':'8'}))await p.fill('#'+id,n);
  await p.check('#lab-unsure');
  await p.click('#lab-submit');
  assert.equal((await record(p,1)).first.correct,false);
  await p.fill('#expanded-constant','＋８');
  await p.click('#lab-submit');
  await p.reload();
  const lab=await record(p,1);
  assert.deepEqual(lab.attempts.map(a=>a.correct),[false,true]);
  assert.equal(lab.first.correct,false);
  assert.equal(lab.attempts[1].helped,true);
  assert.equal(lab.done,true);
  assert.ok(await p.isVisible('#transfer-submit'));
});

test('an open records tab can export a draft saved in another lesson tab after the storage event',async t=>{
  const records=await open(t,'records.html');
  const lesson=await records.context().newPage();
  await lesson.goto(root+'chentaiqiu.html');
  await lesson.locator('[data-annotation]:visible').first().click();
  await records.bringToFront();
  await records.waitForSelector('.saved-session');
  const data=await records.evaluate(()=>JSON.parse(LearningBackup.exportText().content).sessions);
  assert.equal(data.length,1);
  assert.equal(data[0].courseId,'chentaiqiu');
  assert.deepEqual(data[0].records,await lesson.evaluate(()=>LearningFeedback.history()[0].records));
});
