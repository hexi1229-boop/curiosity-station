'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {webcrypto}=require('node:crypto'),L=require('../pigeonhole-content.js'),C=require('../catalog.js');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8'),plain=x=>JSON.parse(JSON.stringify(x));
function allocations(n,k){if(k===1)return [[n]];const out=[];for(let i=0;i<=n;i++)for(const rest of allocations(n-i,k-1))out.push([i,...rest]);return out;}
function device(fail=false){const data=new Map(),localStorage={get length(){return data.size;},key:i=>[...data.keys()][i]??null,getItem:k=>data.get(k)??null,setItem:(k,v)=>{if(fail)throw Error('QuotaExceeded');data.set(k,String(v));}};const window={localStorage,crypto:webcrypto},context=vm.createContext({window,Blob,TextEncoder});for(const f of ['learning-feedback.js','learning-backup.js'])vm.runInContext(read(f),context);return {F:window.LearningFeedback,B:window.LearningBackup};}
test('independent exhaustive allocations verify each minimal guarantee, not just the displayed example',()=>{
  for(let k=1;k<=5;k++)for(let r=1;r<=4;r++){const n=L.threshold(k,r);assert.ok(allocations(n,k).every(a=>a.some(x=>x>=r)),`${k}/${r}: sufficient`);assert.ok(allocations(n-1,k).some(a=>a.every(x=>x<r)),`${k}/${r}: necessary`);}
  for(const args of [[0,3],[3,0],[2.5,3],[3,Infinity]])assert.throws(()=>L.threshold(...args),RangeError);
});
test('six can succeed but does not guarantee; seven always succeeds without guaranteeing exactly three or a named box',()=>{
  assert.ok(allocations(6,3).some(a=>a.every(x=>x<3)));assert.ok(allocations(6,3).some(a=>a.some(x=>x>=3)));assert.ok(allocations(7,3).every(a=>a.some(x=>x>=3)));
  assert.deepEqual(L.describe([2,2,2],6,3),{remaining:0,full:true,reached:[],max:2});assert.equal(L.describe([2,2,2],7,3).full,false);assert.equal(L.describe([2,2,2],7,3).remaining,1);
  assert.deepEqual(L.describe([7,0,0],7,3).reached,[0]);assert.equal([7,0,0].includes(3),false);
  for(let n=0;n<=30;n++){assert.equal([0,n,0][0],0);assert.equal(L.validCounts([0,n,0],n),true);}
});
test('coin moves conserve the total and allow unlimited per-box capacity instead of manufacturing the conclusion',()=>{
  let c=[0,0,0];for(let i=1;i<=7;i++){c=L.move(c,7,0,1);assert.deepEqual(c,[i,0,0]);assert.equal(L.describe(c,7,3).remaining,7-i);}assert.equal(L.move(c,7,1,1),null);
  for(let i=6;i>=0;i--){c=L.move(c,7,0,-1);assert.deepEqual(c,[i,0,0]);}assert.equal(L.move(c,7,0,-1),null);assert.equal(L.move(c,7,3,1),null);assert.equal(L.move(c,7,0,2),null);assert.equal(L.move([3,-1,0],7,0,1),null);
});
test('minimum feedback distinguishes insufficient, sufficient-but-not-minimal and exact boundary',()=>{
  assert.match(L.minimumFeedback('6',3,3),/还不够/);assert.match(L.minimumFeedback('8',3,3),/不是最少/);assert.match(L.minimumFeedback('７',3,3),/对上/);assert.match(L.minimumFeedback('10',5,3),/还不够/);assert.match(L.minimumFeedback('11',5,3),/对上/);assert.match(L.minimumFeedback('',5,3),/尚未/);
  assert.equal(L.integer('１１'),11);for(const s of ['1.5','-1','Infinity','11人',''])assert.equal(L.integer(s),null);
});
test('invalid imported state cannot mint coins, select fake answers or unlock completion',()=>{
  const s=L.sanitize({coldCounts:[4,1,0],labCounts:[2,-1,3],labTotal:99,group:'<script>',proofChoice:'__proto__',coldReason:'x'.repeat(999),specifiedFirst:{choice:'bad'},done:true});assert.deepEqual(s.coldCounts,[0,0,0]);assert.deepEqual(s.labCounts,[0,0,0]);assert.equal(s.labTotal,6);assert.equal(s.group,'');assert.equal(s.proofChoice,'');assert.equal(s.coldReason.length,600);assert.equal(s.specifiedFirst,null);assert.equal('done' in s,false);
});
test('first judgment, help timing, allocation and optional-first record survive export and resume without changing old records',async()=>{
  const a=device(),old=a.F.create('登顶踩旗，有多少条不同路线？',[{title:'旧课'}]);old.submit(0,'5 条',true,'按最后一跳分');old.finish(0);const before=plain(a.F.history()[0]);
  const log=a.F.create(L.title,L.tasks);log.submit(0,'能避开',false,'随便放');log.help(0,'预测后试摆');log.submit(0,'不能避开',true,'每箱最多1只有3');log.finish(0);log.help(1,'四枚短示例');log.submit(1,'7 枚',true,'6枚可各2');log.finish(1);
  const state=L.sanitize({coldChoice:'forced',coldCounts:[4,0,0],labTotal:7,labCounts:[2,2,2],minimum:'7',proofChoice:'cap',people:'11',group:'days',transferReason:'每天2人只能安排10人',specified:'never',specifiedFirst:{choice:'seven'}});log.point({pigeonhole:state});log.draft(2,{transferReason:state.transferReason});
  const b=device(),text=a.B.exportText().content;assert.equal((await b.B.importText(text)).added,2);assert.equal((await b.B.importText(text)).skipped,2);const resumed=b.F.create(L.title,L.tasks);assert.equal(resumed.index,2);assert.deepEqual(plain(resumed.checkpoint.pigeonhole),state);assert.equal(resumed.records[0].first.answer,'能避开');assert.equal(resumed.records[0].first.helped,false);assert.equal(resumed.records[1].first.helped,true);assert.equal(resumed.records[0].attempts.length,2);assert.deepEqual(plain(a.F.history().find(s=>s.id===before.id)),before);
});
test('uncertain continue does not invent a correction, and storage failure never locks the learner',()=>{
  assert.equal(L.revised({answer:'暂时不确定；未选择',explanation:''},'未选择',' '),false);assert.equal(L.revised({answer:'暂时不确定；未选择',explanation:''},'7 枚',''),true);
  const d=device(true),log=d.F.create(L.title,L.tasks);for(let i=0;i<3;i++){log.submit(i,'暂时不确定',null);log.finish(i);}assert.equal(log.index,3);assert.equal(d.F.storageError,true);assert.ok(log.records.every(r=>r.attempts.length===1));
});
test('new course has one entry, discoverable math chain, existing links and offline resources',()=>{
  assert.equal(C.items.filter(c=>c.id==='pigeonhole').length,1);assert.equal(C.items.find(c=>c.id==='pigeonhole').group,'school');const ids=C.select({subject:'数学',query:'数学思维'}).map(c=>c.id);for(const id of ['balance','stairs','pigeonhole'])assert.ok(ids.includes(id));assert.equal(device().F.courses.find(c=>c[0]==='pigeonhole')[2],'pigeonhole.html');
  for(const m of read('pigeonhole.html').matchAll(/(?:src|href)="([^"?#]+)(?:[^\"]*)"/g))if(!m[1].startsWith('http'))assert.ok(fs.existsSync(path.join(__dirname,'..',m[1])),m[1]);assert.match(read('pigeonhole.css'),/prefers-reduced-motion/);assert.match(read('sw.js'),/CACHE_PREFIX\}v212/);
});
