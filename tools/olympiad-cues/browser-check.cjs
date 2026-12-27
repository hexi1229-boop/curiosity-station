'use strict';
// Run against an isolated local server; never uses the learner's browser profile.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const base=process.env.COURSE_URL||'http://127.0.0.1:8816/',out=process.env.QA_DIR||'/private/tmp/olympiad-cues-fix/browser';fs.mkdirSync(out,{recursive:true});
const keys={parity:'ParityLesson',stairs:'StairsLesson',pigeonhole:'PigeonholeLesson',sharedfactors:'SharedFactors'};
const report={checks:[],errors:[]};let browser;
async function run(name,fn){await fn();report.checks.push(name);console.log('PASS '+name);}
async function setup(id,index=0,state={},extra={}){
 const c=await browser.newContext({serviceWorkers:'block',viewport:{width:1366,height:900}}),p=await c.newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>report.errors.push(id+': '+e.message));await p.goto(base+id+'.html');
 await p.evaluate(({id,index,state,key,extra})=>{localStorage.clear();const L=window[key];if(id==='stairs'&&extra.answer)L.tasks[2].context='用长度 1 或 2 的砖铺满 5 格长条。';const f=LearningFeedback.create(extra.title||(L?L.title:'9 个果子，只称 2 次？'),L?L.tasks:Array.from({length:5},(_,i)=>({title:"验收初始化环节 "+(i+1)})),true);for(let i=0;i<index;i++)f.finish(i);f.point({[id]:state});if(extra.answer)f.submit(index,extra.answer,false,extra.reason||'');},{id,index,state,key:keys[id],extra});await p.reload();return {c,p};
}
const session=(p,id)=>p.evaluate(id=>LearningFeedback.history().find(s=>s.courseId===id),id);
async function noOverflow(p){assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'horizontal overflow');}
async function capture(p,name,selector){await p.locator(selector).scrollIntoViewIfNeeded();await p.screenshot({path:path.join(out,name+'.png')});fs.writeFileSync(path.join(out,name+'.txt'),await p.locator('body').innerText());}
(async()=>{try{
 browser=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})});
 await run('parity: neutral cold start, actual flipping, proof and transfer remain usable',async()=>{
  const {c,p}=await setup('parity');assert.doesNotMatch(await p.locator('body').innerText(),/永远到不了|始终不变的限制|那个没变的性质|总差一步|奇偶/);assert.deepEqual(await p.locator('[data-key="coldChoice"]').allTextContents(),['能全部点亮。','不能全部点亮。']);await capture(p,'parity-cold','#parity-task');
  await p.locator('[data-choice="possible"]').click();await p.locator('#cold-reason').fill('我想多试几种组合');await p.locator('[data-submit]').click();const first=(await session(p,'parity')).records[0].first;assert.equal(first.correct,false);assert.equal(first.helped,false);
  await p.locator('[data-lamp="0"]').click();await p.locator('[data-lamp="1"]').click();await p.locator('[data-flip]').click();assert.match(await p.locator('.stage-trace').innerText(),/0 → 2/);await p.locator('[data-next]').click();assert.match(await p.locator('.parity-proof').innerText(),/加2、减2或不变/);
  await p.locator('[data-start="1"]').click();for(const pair of [[1,2],[3,4]]){for(const n of pair)await p.locator('[data-lamp="'+n+'"]').click();await p.locator('[data-flip]').click();}assert.equal(await p.locator('.lamp.on').count(),5);
  await p.locator('[data-choice="parity"]').click();await p.locator('[data-choice="one"]').click();await p.locator('[data-submit]').click();await p.locator('[data-next]').click();for(let i=0;i<4;i++)await p.locator('[data-jump="2"]').click();await p.locator('[data-choice="eleven"]').click();await p.locator('[data-submit]').click();await p.locator('[data-next]').first().click();const s=await session(p,'parity');assert.ok(s.records.every(r=>r.done));assert.deepEqual(s.records[0].first,first);await c.close();
 });
 for(const config of [
  {id:'stairs',input:'#tile-answer',reason:'#tile-reason',right:'6',wrong:'8',proof:'.stair-response',leak:/按最右端一块砖分：|长 1 留下 4 格|每格选一种砖/},
  {id:'pigeonhole',input:'#people',reason:'#transfer-reason',right:'11',wrong:'10',proof:'.coin-response',leak:/把队员按报名的星期几分成|每位队员各是一类|目标是 3 人，所以分成/}
 ])for(const mode of ['correct','wrong-then-revise','hint','unsure'])await run(config.id+': '+mode+' without a supplied classification',async()=>{
  const {id,input,reason,right,wrong,proof,leak}=config,{c,p}=await setup(id,2);assert.doesNotMatch(await p.locator('body').innerText(),leak);assert.equal(await p.locator('[data-choice]').count(),0);assert.equal(await p.locator(proof).count(),0);
  if(mode==='correct'){await capture(p,id+'-transfer',id==='stairs'?'#stair-task':'#coin-task');if(id==='stairs'){await p.locator('[data-tile="2"]').click();await p.locator('[data-tile="1"]').click();assert.match(await p.locator('#tile-status').innerText(),/已铺 3 格/);}}
  if(mode==='hint'){await p.locator('details[data-help] summary').click();await p.waitForFunction(id=>LearningFeedback.history().find(s=>s.courseId===id).records[2].helps.length>0,id);}
  if(mode==='unsure')await p.locator('[data-unsure]').click();else{await p.locator(input).fill(mode==='wrong-then-revise'?wrong:right);await p.locator(reason).fill('这是我自己的数法，需要核对有没有漏掉');await p.reload();assert.equal(await p.locator(reason).inputValue(),'这是我自己的数法，需要核对有没有漏掉');await p.locator('[data-submit]').click();}
  let s=await session(p,id),first=s.records[2].first;assert.equal(first.correct,mode==='unsure'?null:mode!=='wrong-then-revise');assert.equal(first.helped,mode==='hint');assert.ok(await p.locator(proof).isVisible());
  if(mode==='wrong-then-revise'){await p.locator(input).fill(right);await p.locator(reason).fill('现在补全了原来漏掉的情况');await p.locator('[data-submit]').click();assert.equal((await session(p,id)).records[2].attempts.length,2);}
  await p.locator('[data-next]').first().click();s=await session(p,id);assert.equal(s.records[2].done,true);assert.deepEqual(s.records[2].first,first);assert.equal(s.records[2].attempts.length,mode==='wrong-then-revise'?2:1);await p.reload();assert.deepEqual((await session(p,id)).records[2].first,first);await c.close();
 });
 for(const mode of ['correct','wrong-then-revise','help','unsure'])await run('balance: '+mode+' preserves original judgment and reason',async()=>{
  const {c,p}=await setup('balance',3),box=p.locator('#balance-question');assert.doesNotMatch(await box.innerText(),/好运当成了保证|一次最多 3 种结果|不能称 4 对 4/);assert.deepEqual(await box.locator('[data-answer]').allTextContents(),['同意他的说法。','不同意他的说法。']);
  await p.locator('#minimum-reason').fill('如果左边重，四个里面还不知道是哪一个');await p.locator('#check-judgment').click();assert.equal((await session(p,'balance')).records[3].first,null);
  if(mode==='correct')await capture(p,'balance-judgment','#balance-question');
  if(mode==='help'){await box.locator('details summary').click();await p.waitForFunction(()=>LearningFeedback.history().find(s=>s.courseId==='balance').records[3].helps.length>0);}
  if(mode==='unsure'){await p.locator('#show-method').click();const first=(await session(p,'balance')).records[3].first;assert.equal(first.correct,null);assert.equal(first.explanation,'如果左边重，四个里面还不知道是哪一个');await p.locator('#continue-with-help').click();assert.equal((await session(p,'balance')).records[3].attempts.length,1);}
  else{await box.locator('[data-answer="'+(mode==='wrong-then-revise'?0:1)+'"]').click();assert.equal((await session(p,'balance')).records[3].first,null);await p.reload();assert.equal(await p.locator('#minimum-reason').inputValue(),'如果左边重，四个里面还不知道是哪一个');await p.locator('#check-judgment').click();const first=(await session(p,'balance')).records[3].first;assert.equal(first.correct,mode!=='wrong-then-revise');assert.equal(first.helped,mode==='help');assert.equal(first.explanation,'如果左边重，四个里面还不知道是哪一个');if(mode==='wrong-then-revise'){await p.locator('[data-answer="1"]').click();await p.locator('#minimum-reason').fill('我改变判断：左盘重时仍有四个候选');await p.locator('#check-judgment').click();}assert.match(await p.locator('#question-feedback').innerText(),/左边 4 个都可能/);await p.locator('#next-question').click();const s=await session(p,'balance');assert.deepEqual(s.records[3].first,first);assert.equal(s.records[3].attempts.length,mode==='wrong-then-revise'?2:1);}
  assert.match(await p.locator('#balance-question h3').innerText(),/12 个果子/);await c.close();
 });
 await run('legacy parity labels resume without creating a second session or fake revision',async()=>{
  const title='酷霸的五盏灯，为什么总差一步？',answer='能做到，继续找操作顺序就行。',{c,p}=await setup('parity',0,{coldChoice:'possible',coldReason:'旧理由'},{title,answer,reason:'旧理由'});const before=await session(p,'parity');assert.match(await p.locator('h1').innerText(),/能全部点亮吗/);await p.locator('[data-next]').click();const after=await session(p,'parity');assert.equal(after.id,before.id);assert.equal(after.records[0].attempts.length,1);assert.deepEqual(after.records[0].first,before.records[0].first);await c.close();
 });
 for(const [id,state,answer] of [['stairs',{tileAnswer:'8',tileChoice:'end',tileReason:'旧解释'},'5 格长桥共有 8 种铺法；思路：按最右端一块砖分：长 1 留下 4 格，长 2 留下 3 格。'],['pigeonhole',{people:'11',group:'days',transferReason:'旧解释'},'最少 11 人；分类：把队员按报名的星期几分成 5 类。']])await run(id+': old classification attempts survive the new free response',async()=>{const {c,p}=await setup(id,2,state,{answer,reason:'旧解释'});await p.locator('[data-next]').first().click();const r=(await session(p,id)).records[2];assert.equal(r.attempts.length,1);assert.equal(r.first.answer,answer);await c.close();});
 await run('sharedfactors: renamed title and old position; product is a common multiple',async()=>{
  const {c,p}=await setup('sharedfactors',0,{page:2,offset:2,time:18},{title:'两道整除检查，为什么不能直接相乘？'});assert.match(await p.locator('h1').innerText(),/最少要多少/);assert.equal(await p.locator('[data-go="2"]').getAttribute('aria-current'),'step');await p.locator('[data-go="0"]').click();await p.locator('[data-n="24"]').click();assert.match(await p.locator('#packing-status').innerText(),/4|6/);await p.locator('[data-n="12"]').click();await noOverflow(p);await capture(p,'sharedfactors-title','h1');assert.equal((await session(p,'sharedfactors')).title,'两道整除检查，为什么不能直接相乘？');await c.close();
 });
 await run('MacBook and iPad portrait/landscape: five changed screens fit, controls remain visible',async()=>{
  for(const [id,i,selector] of [['parity',0,'#parity-task'],['stairs',2,'#stair-task'],['pigeonhole',2,'#coin-task'],['balance',3,'#balance-question'],['sharedfactors',0,'#factor-task']]){
   const {c,p}=await setup(id,i);for(const [w,h] of [[1366,900],[820,1180],[1180,820],[768,1024]]){await p.setViewportSize({width:w,height:h});await noOverflow(p);await p.locator(selector).scrollIntoViewIfNeeded();for(const el of await p.locator(selector+' button:visible').all()){const b=await el.boundingBox();assert.ok(b&&b.width>0&&b.x>=-1&&b.x+b.width<=w+1,id+' control outside viewport');}if(w===820)await capture(p,id+'-ipad',selector);}await c.close();}
 });
 await run('five visited lessons reload offline; saved work and backup import/export remain available',async()=>{
  const c=await browser.newContext({viewport:{width:820,height:1180}}),p=await c.newPage();p.setDefaultTimeout(20000);p.on('pageerror',e=>report.errors.push('offline: '+e.message));
  for(const id of Object.keys(keys).concat('balance')){await p.goto(base+id+'.html');await p.waitForFunction(()=>document.querySelector('#offline-status')?.textContent.includes('本页基础内容与离线入口已保存'));}
  await p.goto(base+'parity.html');await p.locator('[data-choice="possible"]').click();await p.locator('#cold-reason').fill('离线前的原话');await p.locator('[data-submit]').click();const original=(await session(p,'parity')).records[0].first;
  await c.setOffline(true);for(const id of Object.keys(keys).concat('balance')){await p.goto(base+id+'.html');assert.equal(await p.locator('h1').count(),1);assert.doesNotMatch(await p.locator('h1').innerText(),/还没保存在设备/);if(id==='parity')assert.deepEqual((await session(p,id)).records[0].first,original);}
  await p.goto(base+'records.html');await p.waitForFunction(()=>!!window.LearningBackup);const result=await p.evaluate(async()=>{const text=LearningBackup.exportText().content;const imported=await LearningBackup.importText(text);return {count:JSON.parse(text).sessions.length,imported};});assert.ok(result.count>=1);assert.equal(result.imported.added,0);assert.equal(result.imported.skipped,result.count);await c.close();
 });
 assert.deepEqual(report.errors,[]);report.ok=true;
 }catch(e){report.ok=false;report.failure=e.stack;console.error(e);process.exitCode=1;}finally{if(browser)await browser.close();fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));}})();
