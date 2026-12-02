'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),{webcrypto}=require('node:crypto');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8'),L=require('../pump-content.js'),M=require('../pump-model.js'),C=require('../catalog.js');
const plain=x=>JSON.parse(JSON.stringify(x));
function device(){const data=new Map(),localStorage={get length(){return data.size;},key:i=>[...data.keys()][i]??null,getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v))};const window={localStorage,crypto:webcrypto},ctx=vm.createContext({window,Blob,TextEncoder});for(const f of ['learning-feedback.js','learning-backup.js'])vm.runInContext(read(f),ctx);return {F:window.LearningFeedback,B:window.LearningBackup};}
test('pump comparison changes only starting tyre pressure and reaches different valve states',()=>{
  const low=M.create(2),high=M.create(3.5);M.move(low,.4);M.move(high,.4);
  assert.equal(low.volume,high.volume);assert.equal(low.phase,'delivery');assert.equal(high.phase,'compression');
  assert.ok(low.totalOut>0);assert.equal(high.totalOut,0);assert.ok(M.pressure(high)<M.tirePressure(high));
});
test('vacuum bag transfer requires correct valve orientation AND sufficient forward pressure',()=>{
  assert.equal(L.transfer.bag-L.transfer.chamber,20);assert.ok(20>L.transfer.crack);assert.ok(L.transfer.chamber-L.transfer.outside<0);
  for(let route=0;route<3;route++)for(let valve=0;valve<3;valve++)assert.equal(L.judgeTransfer(route,valve),route===0&&valve===0);
  for(const a of [-1,3,NaN,'0',null])assert.throws(()=>L.judgeTransfer(a,0),RangeError);
});
test('restored model accepts only finite whitelisted physics, stays paused and recalculates volume',()=>{
  const m=Object.assign(M.create(3.5),{initialTire:3.5,xr:1});M.move(m,.3);
  const safe=L.sanitize({page:1,seen:['intake','intake','junk'],model:{...m,volume:800,phase:'delivery',inlet:true,evil:'x'}});
  assert.equal(safe.model.volume,.12+.88*.3);assert.equal(safe.model.phase,'stop');assert.equal(safe.model.inlet,false);assert.equal(safe.model.evil,undefined);assert.deepEqual(safe.seen,['intake']);
  for(const bad of [null,{},Infinity,NaN])assert.equal(L.sanitize({model:{...m,gas:bad}}).model,null);
  assert.equal(L.sanitize({model:{...m,position:-1}}).model,null);assert.equal(L.sanitize(null).page,0);
});
test('records retain first answer, pre-answer help, explanation and draft through export/import',async()=>{
  const d=device(),log=d.F.create(L.title,L.tasks);log.help(0,'先看了原理与实验');log.submit(0,L.predictions[0],false,'因为手往下');log.finish(0);
  const first=plain(log.records[0].first);log.reopen(0);log.submit(0,L.predictions[1],true,'比较两边');log.finish(0);
  const model=Object.assign(M.create(2),{initialTire:2,xr:1});M.move(model,.4);log.point({pump:{page:1,model,seen:['delivery'],example:true}});log.draft(1,{reason:'<img src=x onerror=alert(1)> 我的理由'});log.submit(1,'观察快照',null,log.records[1].draft.reason);log.finish(1);
  assert.deepEqual(plain(log.records[0].first),first);assert.equal(first.helped,true);assert.match(log.html(),/&lt;img/);assert.doesNotMatch(log.html(),/<img src=x/);
  const other=device();assert.equal((await other.B.importText(d.B.exportText().content)).added,1);
  const copy=other.F.create(L.title,L.tasks);assert.deepEqual(plain(copy.records[0].first),first);assert.equal(copy.records[1].first.correct,null);assert.equal(copy.records[1].draft.reason,log.records[1].draft.reason);assert.ok(L.sanitize(copy.checkpoint.pump).model);
  assert.equal(other.F.history()[0].courseId,'pump');assert.equal(copy.records[2].done,false);
});
test('pump has catalog, records, stable application identity and cache-discoverable assets',()=>{
  const c=C.items.find(c=>c.id==='pump');assert.equal(c.group,'explore');assert.equal(c.tasks,L.tasks.length);assert.equal(C.home([]).explore.id,'pump');
  const d=device();assert.ok(d.F.courses.some(c=>c[0]==='pump'&&c[1]===L.title&&c[2]==='pump.html'));
  for(const key of ['id','scope','start_url'])assert.equal(JSON.parse(read('app.webmanifest'))[key],'./');
  const html=read('pump.html');for(const f of ['pump-model.js','pump-content.js','pump-figure.js','pump-course.js','pump-course.css','app.js','learning-feedback.js'])assert.ok(html.includes(f));
  assert.match(html,/<link rel="preload" href="pump-figure.js" as="script">/);assert.match(html,/MIT License/);
  for(const f of ['pump-course.js','pump-figure.js'])new vm.Script(read(f));
});
