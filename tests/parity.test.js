'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {webcrypto}=require('node:crypto'),L=require('../parity-content.js'),C=require('../catalog.js');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8'),plain=x=>JSON.parse(JSON.stringify(x));
const bits=(mask,n)=>Array.from({length:n},(_,i)=>(mask>>i)&1),count=mask=>mask.toString(2).replace(/0/g,'').length;
function device(fail=false){const data=new Map(),localStorage={get length(){return data.size;},key:i=>[...data.keys()][i]??null,getItem:k=>data.get(k)??null,setItem:(k,v)=>{if(fail)throw Error('QuotaExceeded');data.set(k,String(v));}};const window={localStorage,crypto:webcrypto},context=vm.createContext({window,Blob,TextEncoder});for(const f of ['learning-feedback.js','learning-backup.js'])vm.runInContext(read(f),context);return {F:window.LearningFeedback,B:window.LearningBackup};}
test('all 320 legal two-lamp moves preserve parity, with exactly the three stated count changes',()=>{
  const deltas=new Set();for(let mask=0;mask<32;mask++)for(let i=0;i<5;i++)for(let j=i+1;j<5;j++){const before=bits(mask,5),after=L.flip(before,[i,j]);assert.deepEqual(after,bits(mask^(1<<i)^(1<<j),5));const delta=L.sum(after)-L.sum(before);deltas.add(delta);assert.equal(L.sum(after)%2,L.sum(before)%2);assert.deepEqual(before,bits(mask,5));}assert.deepEqual([...deltas].sort((a,b)=>a-b),[-2,0,2]);
});
test('independent breadth-first search reaches exactly the even states from zero and odd states from one',()=>{
  for(const start of [0,1]){const seen=new Set([start]),queue=[start];while(queue.length){const mask=queue.shift();for(let i=0;i<5;i++)for(let j=i+1;j<5;j++){const next=mask^(1<<i)^(1<<j);if(!seen.has(next)){seen.add(next);queue.push(next);}}}assert.equal(seen.size,16);for(let m=0;m<32;m++)assert.equal(seen.has(m),count(m)%2===start);assert.equal(seen.has(31),start===1);}
});
test('one initially lit lamp has the advertised constructive path; four lights from zero is not completion',()=>{
  let b=L.board(1);b.selected=[1,2];b=L.apply(b);assert.deepEqual(b.bits,[1,1,1,0,0]);assert.deepEqual(b.trail,[1,3]);b.selected=[3,4];b=L.apply(b);assert.deepEqual(b.bits,[1,1,1,1,1]);assert.deepEqual(b.trail,[1,3,5]);assert.deepEqual(b.selected,[]);
  let off=L.flip([0,0,0,0,0],[0,1]);off=L.flip(off,[2,3]);assert.equal(L.sum(off),4);assert.notEqual(L.sum(off),5);
});
test('changing to three lamps reverses parity each time and the four-step construction lights all four',()=>{
  for(let m=0;m<16;m++)for(let omit=0;omit<4;omit++){const next=L.flip(bits(m,4),[0,1,2,3].filter(i=>i!==omit),3);assert.notEqual(L.sum(next)%2,count(m)%2);}
  assert.deepEqual([0,1,2,3,4].map(s=>L.sum(L.bonusState(s))),[0,3,2,1,4]);assert.deepEqual(L.bonusState(4),[1,1,1,1]);for(let lamp=0;lamp<4;lamp++)assert.equal(L.bonusMoves.filter(pair=>pair.includes(lamp)).length,3);assert.throws(()=>L.bonusState(5),RangeError);
});
test('track boundaries and independent reachable set agree with the exit proof and witness',()=>{
  const seen=new Set([3]),queue=[3];while(queue.length){const n=queue.shift();for(const d of [-2,2]){const next=n+d;if(next>=0&&next<=12&&!seen.has(next)){seen.add(next);queue.push(next);}}}assert.deepEqual([...seen].sort((a,b)=>a-b),[1,3,5,7,9,11]);let p=3;for(let i=0;i<4;i++)p=L.jump(p,2);assert.equal(p,11);assert.equal(L.jump(11,2),null);assert.equal(L.jump(1,-2),null);assert.equal(L.jump(3,1),null);assert.equal(L.jump(3,-1),null);
});
test('an operation requires exactly two distinct valid lamps, and selection alone does not flip',()=>{
  const b=L.board(0);b.selected=[0];assert.equal(L.apply(b),null);assert.deepEqual(b.bits,[0,0,0,0,0]);for(const pair of [[0,0],[0,5],[0,1,2],[-1,1],[0,1.5]])assert.equal(L.flip(b.bits,pair),null);assert.equal(L.flip(b.bits,[],0),null);b.selected=[0,4];assert.deepEqual(L.apply(b).bits,[1,0,0,0,1]);assert.deepEqual(b.bits,[0,0,0,0,0]);
});
test('invalid stored states cannot change starting parity, invent legal operations or unlock progress',()=>{
  const s=L.sanitize({start:99,cold:{bits:[1,1,1,1,1],selected:[0,0],trail:[0,5]},lab:{bits:[1,0,0,0,0]},position:10,route:[3,10],caseIndex:99,bonusStep:99,proofChoice:'<script>',bonusFirst:{choice:'bad'},coldReason:'x'.repeat(999),done:true});assert.deepEqual(s.cold,L.board(0));assert.deepEqual(s.lab,L.board(0));assert.equal(s.position,3);assert.deepEqual(s.route,[3]);assert.equal(s.caseIndex,0);assert.equal(s.bonusStep,0);assert.equal(s.bonusFirst,null);assert.equal(s.proofChoice,'');assert.equal(s.coldReason.length,600);assert.equal('done' in s,false);
});
test('first answer, guided help, board selection, route and bonus first choice survive backup without altering old course',async()=>{
  const a=device(),old=a.F.create('金币怎么分，总有一个宝箱躲不开？',[{title:'旧课'}]);old.submit(0,'7枚',true);old.finish(0);const before=plain(a.F.history()[0]);
  const log=a.F.create(L.title,L.tasks);log.submit(0,'可以',false,'还没找到');log.help(0,'观察翻灯');log.submit(0,'不可能',true,'偶数不会变奇数');log.finish(0);log.help(1,'三类示例');log.submit(1,'奇偶不变',true);log.finish(1);
  const state=L.sanitize({cold:{bits:[1,1,0,0,0],selected:[2],trail:[0,2]},start:1,lab:{bits:[1,1,1,0,0],selected:[3,4],trail:[1,3]},position:7,route:[3,5,7],transferChoice:'eleven',transferReason:'3→5→7→9→11，始终奇数',bonusChoice:'possible',bonusFirst:{choice:'impossible'},bonusStep:2});log.point({parity:state});log.draft(2,{transferReason:state.transferReason});
  const b=device(),text=a.B.exportText().content;assert.equal((await b.B.importText(text)).added,2);assert.equal((await b.B.importText(text)).skipped,2);const resumed=b.F.create(L.title,L.tasks);assert.equal(resumed.index,2);assert.deepEqual(plain(resumed.checkpoint.parity),state);assert.equal(resumed.records[0].first.answer,'可以');assert.equal(resumed.records[0].first.helped,false);assert.equal(resumed.records[1].first.helped,true);assert.equal(resumed.records[0].attempts.length,2);assert.deepEqual(plain(a.F.history().find(s=>s.id===before.id)),before);
});
test('uncertain continue and unavailable storage still allow completion without false retry records',()=>{
  assert.equal(L.revised({answer:'暂时不确定；尚未判断',explanation:''},'尚未判断',' '),false);assert.equal(L.revised({answer:'尚未判断',explanation:''},'不能到',''),true);const d=device(true),log=d.F.create(L.title,L.tasks);for(let i=0;i<3;i++){log.submit(i,'暂时不确定',null);log.finish(i);}assert.equal(log.index,3);assert.ok(log.records.every(r=>r.attempts.length===1));assert.equal(d.F.storageError,true);
});
test('characters and course are registered once beside the math chain and local resources exist',()=>{
  assert.equal(C.items.filter(c=>c.id==='parity').length,1);assert.ok(C.select({group:'school',query:'奇偶'}).some(c=>c.id==='parity'));for(const id of ['balance','stairs','pigeonhole','parity'])assert.ok(C.select({query:'数学思维'}).some(c=>c.id===id));assert.equal(device().F.courses.find(c=>c[0]==='parity')[2],'parity.html');for(const m of read('parity.html').matchAll(/(?:src|href)="([^"?#]+)(?:[^\"]*)"/g))if(!m[1].startsWith('http'))assert.ok(fs.existsSync(path.join(__dirname,'..',m[1])),m[1]);assert.match(read('parity.js'),/酷霸：红发/);assert.match(read('parity.js'),/害羞幽灵王：戴宝石/);assert.match(read('parity.css'),/prefers-reduced-motion/);
});
