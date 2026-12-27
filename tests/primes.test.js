'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),{webcrypto}=require('node:crypto');
const L=require('../primes-content.js'),W=require('../primes-waves.js'),C=require('../catalog.js');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8'),plain=x=>JSON.parse(JSON.stringify(x));
function device(fail=false){const data=new Map(),localStorage={get length(){return data.size;},key:i=>[...data.keys()][i]??null,getItem:k=>data.get(k)??null,setItem:(k,v)=>{if(fail)throw Error('QuotaExceeded');data.set(k,String(v));}};const window={localStorage,crypto:webcrypto},context=vm.createContext({window,Blob,TextEncoder});for(const f of ['learning-feedback.js','learning-backup.js'])vm.runInContext(read(f),context);return {F:window.LearningFeedback,B:window.LearningBackup};}
test('rectangles enumerate every positive divisor without counting rotations or square roots twice',()=>{for(let n=1;n<=200;n++){const divisors=Array.from({length:n},(_,i)=>i+1).filter(d=>n%d===0);assert.deepEqual(L.factors(n),divisors);const all=L.pairs(n);assert.ok(all.every(([a,b])=>a*b===n&&a<=b));assert.equal(new Set(all.map(p=>p.join(','))).size,all.length);}assert.deepEqual(L.pairs(12),[[1,12],[2,6],[3,4]]);assert.deepEqual(L.factors(1),[1]);assert.deepEqual(L.factors(2),[1,2]);});
test('prime labels and cumulative counts agree with an independent Eratosthenes sieve through 10000',()=>{const composite=Array(10001).fill(false);for(let i=2;i<=100;i++)if(!composite[i])for(let j=i*i;j<=10000;j+=i)composite[j]=true;for(let n=0;n<=10000;n++)assert.equal(L.prime(n),n>1&&!composite[n]);assert.equal(L.count(100),25);assert.equal(L.count(1000),168);assert.equal(L.count(10000),1229);assert.deepEqual([1,2,7,12].map(n=>L.expected[n]),['neither','prime','prime','composite']);});
test('every factor tree through 80 terminates at the same multiset, as example checks not a theorem proof',()=>{function trees(n){const ps=L.pairs(n).filter(([a])=>a>1);return ps.length?ps.flatMap(([a,b])=>trees(a).flatMap(x=>trees(b).map(y=>[...x,...y].sort((a,b)=>a-b)))):[[n]];}for(let n=2;n<=80;n++)for(const leaves of trees(n)){assert.deepEqual(leaves,L.factorize(n));assert.equal(leaves.reduce((a,b)=>a*b,1),n);}assert.deepEqual(L.factorize(12),[2,2,3]);assert.deepEqual(L.factorize(7),[7]);assert.match(read('primes.js'),/不能证明所有整数/);});
test('minimal square multiplier independently found by exhaustive positive pack search',()=>{for(let n=2;n<=120;n++){let k=1;while(!Number.isInteger(Math.sqrt(n*k)))k++;assert.equal(L.squareMultiplier(n),k);}assert.equal(L.squareMultiplier(18),2);assert.equal(18*2,6*6);assert.ok(4*4<18&&18<5*5);for(const k of [1,3,4,5,6])assert.equal(Number.isInteger(Math.sqrt(18*k)),false);});
test('numerical wave asset is finite, bounded and records actual first zeros; approximation is never exact pi',()=>{assert.equal(W.frames.length,49);assert.equal(W.zeros.length,48);assert.ok(Math.abs(W.zeros[0]-14.134725141734694)<1e-12);assert.ok(Math.abs(W.zeros[1]-21.022039638771555)<1e-12);for(const frame of W.frames){assert.equal(frame.length,393);assert.ok(frame.every(x=>Number.isFinite(x)&&x>-2&&x<29));}const xs=Array.from({length:98},(_,i)=>i+2.5),error=frame=>xs.reduce((sum,x)=>sum+Math.abs(frame[Math.round((x-2)*4)]-L.count(Math.floor(x))),0)/xs.length;assert.ok(error(W.frames[48])<error(W.frames[0]));assert.ok(Math.abs(W.frames[48][(13-2)*4]-5.5)<.03);assert.match(read('primes.js'),/不保证每个位置每一步都更准/);});
test('checkpoint validation rejects forged progress, prototype choices and out-of-range rendering values',()=>{const s=L.sanitize({n:500,cols:99,classification:{7:'__proto__'},page:999,tail:-1,waves:Infinity,x:1e99,tailSeen:[0,0,7,'2'],packs:'a'.repeat(999),done:true});assert.equal(s.n,7);assert.equal(s.cols,1);assert.equal(s.classification[7],'');assert.equal(s.page,0);assert.equal(s.waves,0);assert.equal(s.x,13);assert.deepEqual(s.tailSeen,[0]);assert.equal(s.packs.length,600);assert.equal('done'in s,false);for(const x of ['0','-1','1.5','1e2','Infinity','<script>'])assert.equal(L.integer(x),null);assert.equal(L.integer('２'),2);});
test('records and backup preserve first answers, hint timing, own explanation, revised answer and optional browsing',async()=>{const d=device(),old=d.F.create('冬奇刚的木桶机关：第2026桶里是什么？',[{title:'旧题'}]);old.submit(0,'旧答案',true);old.finish(0);const before=plain(d.F.history()[0]);const log=d.F.create(L.title,L.tasks);log.submit(0,'1是质数',false,'把1数两遍');log.help(0,'定义');log.submit(0,'1都不是',true,'只有一个不同的正因数');log.finish(0);log.help(1,'展开因数树');log.submit(1,'相同',true,'两个2一个3');log.finish(1);log.submit(2,'3包',false,'先猜');log.help(2,'配对');log.submit(2,'2包',true,'一包不行、两包可行');log.finish(2);log.note(2,'选看楼梯，不计为通过');log.point({primes:L.sanitize({page:4,tail:2,waves:32,x:29,tree2:true,tree3:true,packs:'2',packReason:'一包不行、两包可行'})});const b=device();assert.equal((await b.B.importText(d.B.exportText().content)).added,2);const r=b.F.create(L.title,L.tasks);assert.equal(r.records[0].first.answer,'1是质数');assert.equal(r.records[0].first.helped,false);assert.equal(r.records[1].first.helped,true);assert.equal(r.records[2].attempts.length,2);assert.equal(r.records[2].attempts[1].explanation,'一包不行、两包可行');assert.equal(r.checkpoint.primes.waves,32);assert.equal(r.index,3);assert.deepEqual(plain(d.F.history().find(s=>s.id===before.id)),before);});
test('uncertain continuation is honest, needs no click quotas and survives storage failure',()=>{assert.equal(L.revised({answer:'暂时不确定；尚未判断',explanation:''},'尚未判断',''),false);const d=device(true),log=d.F.create(L.title,L.tasks);for(let i=0;i<3;i++){log.submit(i,'暂时不确定',null);log.finish(i,'已看方法');}assert.equal(log.index,3);assert.ok(log.records.every(r=>r.first.correct===null&&r.attempts.length===1));assert.equal(d.F.storageError,true);});
test('course registers once with a stable record link; all teaching assets are local and no formulas are assessed',()=>{assert.equal(C.items.filter(c=>c.id==='primes').length,1);assert.equal(C.home([]).featured.id,'stairs');assert.equal(C.items.find(c=>c.id==='primes').tasks,3);assert.equal(device().F.courses.find(c=>c[0]==='primes')[2],'primes.html');for(const m of read('primes.html').matchAll(/(?:src|href)="([^"?#]+)(?:[^\"]*)"/g))if(!m[1].startsWith('http'))assert.ok(fs.existsSync(path.join(__dirname,'..',m[1])),m[1]);assert.equal(L.tasks.length,3);assert.match(read('primes.html'),/选看5–8分钟/);assert.match(read('primes.css'),/prefers-reduced-motion/);});

test('the lesson resumes a legacy draft saved just before its checkpoint, even after a second reload',async()=>{
  const d=device(),b=device();
  d.F.create(L.title,L.tasks).draft(0,{classification:{7:'prime',12:'composite'}});
  await b.B.importText(d.B.exportText().content);
  for(let reload=0;reload<2;reload++){
    const controls=new Map(),host={querySelectorAll:()=>[],querySelector(key){
      if(!controls.has(key))controls.set(key,{addEventListener(){}});
      return controls.get(key);
    }};
    const window={LearningFeedback:b.F,PrimesLesson:L,PrimeWaves:W,addEventListener(){}};
    const document={querySelector:()=>host,querySelectorAll:()=>[],addEventListener(){}};
    vm.runInNewContext(read('primes.js'),{document,window});
    assert.equal(host.querySelector('[data-kind="7"]').value,'prime');
    assert.equal(host.querySelector('[data-kind="12"]').value,'composite');
    assert.deepEqual(plain(b.F.history()[0].records[0].draft.classification),['prime','composite','','']);
  }
});

test('back up a pre-release classification before reopening the lesson; preserve the checkpoint and first answer',async()=>{
  const d=device(),log=d.F.create(L.title,L.tasks);
  log.submit(0,'1是质数',false,'误数两次');
  const state=L.sanitize({classification:{7:'prime',12:'composite',1:'neither',2:'prime'}});
  log.point({primes:state});
  log.draft(0,{classification:state.classification});
  const b=device();
  assert.equal((await b.B.importText(d.B.exportText().content)).added,1);
  const restored=b.F.create(L.title,L.tasks);
  assert.deepEqual(plain(restored.checkpoint.primes),state);
  assert.deepEqual(plain(restored.records[0].draft.classification),state.classification);
  restored.draft(0,{classification:L.classificationDraft(L.sanitize(restored.checkpoint.primes))});
  assert.deepEqual(plain(restored.records[0].draft.classification),['prime','composite','neither','prime']);
  assert.equal(restored.records[0].first.answer,'1是质数');
  assert.equal(restored.records[0].attempts.length,1);
  assert.equal(b.B.exportText().count,1);
  for(const classification of [{...state.classification,7:'bad'},{...state.classification,99:'prime'},{1:{}}]){
    log.draft(0,{classification});
    assert.throws(()=>d.B.exportText(),/未能完整读取/);
  }
});
