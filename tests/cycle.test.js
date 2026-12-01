'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {webcrypto}=require('node:crypto'),L=require('../cycle-content.js'),C=require('../catalog.js');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8'),plain=x=>JSON.parse(JSON.stringify(x));
function device(fail=false){const data=new Map(),localStorage={get length(){return data.size;},key:i=>[...data.keys()][i]??null,getItem:k=>data.get(k)??null,setItem:(k,v)=>{if(fail)throw Error('QuotaExceeded');data.set(k,String(v));}};const window={localStorage,crypto:webcrypto},context=vm.createContext({window,Blob,TextEncoder});for(const f of ['learning-feedback.js','learning-backup.js'])vm.runInContext(read(f),context);return {F:window.LearningFeedback,B:window.LearningBackup};}
test('independent repeated list and advancing pointer agree with remainder location for every first 1000 barrels',()=>{
  let slot=1,group=1;const list=Array.from({length:250},()=>['banana','star','banana','shield']).flat();for(let n=1;n<=1000;n++){const d=L.locate(n);assert.equal(d.item,list[n-1]);assert.equal(d.slot,slot);assert.equal(d.group,group);assert.equal(4*d.q+d.r,n);assert.ok(d.r>=0&&d.r<4);slot++;if(slot===5){slot=1;group++;}}
});
test('zero remainder belongs to the last slot, including first full group and the large-number boundary',()=>{
  assert.deepEqual(L.locate(1),{n:1,q:0,r:1,slot:1,group:1,item:'banana'});assert.deepEqual(L.locate(4),{n:4,q:1,r:0,slot:4,group:1,item:'shield'});assert.equal(L.locate(18).item,'star');assert.deepEqual(L.locate(2026),{n:2026,q:506,r:2,slot:2,group:507,item:'star'});assert.deepEqual(L.locate(2028),{n:2028,q:507,r:0,slot:4,group:507,item:'shield'});assert.equal(L.locate(2029).group,508);assert.equal(L.locate(2029).slot,1);assert.equal(L.locate(L.MAX).item,'banana');
});
test('removing complete four-barrel groups preserves the slot without manufacturing a zero-th item',()=>{
  for(let n=5;n<=10000;n++){assert.equal(L.locate(n).slot,L.locate(n-4).slot);assert.equal(L.locate(n).item,L.locate(n-4).item);assert.equal(L.locate(n).group,L.locate(n-4).group+1);}for(const n of [0,-1,2.5,Infinity,NaN,L.MAX+1])assert.throws(()=>L.locate(n),RangeError);
});
test('the two banana phases have different successors; periods 1, 2 and 3 have counterexamples',()=>{
  assert.equal(L.locate(1).item,L.locate(3).item);assert.notEqual(L.locate(2).item,L.locate(4).item);for(const p of [1,2,3]){const w=L.periodWitness(p);assert.notEqual(w.a,w.b);assert.equal(w.right-w.left,p);assert.equal(L.locate(w.left).item,w.a);assert.equal(L.locate(w.right).item,w.b);}assert.equal(L.periodWitness(4),null);assert.deepEqual(L.periodWitness(2),{left:2,right:4,a:'star',b:'shield'});
});
test('independent clockwise stepping finds a three-jump period despite six platforms',()=>{
  let position=1;const returns=[];for(let t=0;t<=3000;t++){assert.equal(L.platform(t),position);if(t>0&&position===1)returns.push(t);for(let k=0;k<2;k++){position++;if(position>6)position=1;}}assert.deepEqual(returns.slice(0,4),[3,6,9,12]);assert.deepEqual([0,1,2,3].map(L.platform),[1,3,5,1]);assert.equal(L.platform(2026),3);assert.equal(L.platform(2028),1);assert.equal(L.platform(2029),3);assert.equal(L.platform(L.MAX),1);
});
test('zero jumps is a valid initial state while barrel zero is invalid; full-width inputs retain integer meaning',()=>{
  assert.equal(L.platform(0),1);assert.throws(()=>L.locate(0),RangeError);assert.equal(L.integer('２０２８'),2028);assert.equal(L.integer('000004'),4);assert.equal(L.valid(L.integer('0')),false);for(const s of ['1.5','-1','2e3','2028桶','', '1000000'])assert.equal(L.integer(s),null);assert.throws(()=>L.platform(-1),RangeError);assert.throws(()=>L.platform(3.5),RangeError);
});
test('malformed imports cannot create invalid indices, a fake choice or completed course',()=>{
  const s=L.sanitize({throws:-1,labN:0,labInput:'x'.repeat(20),jumps:Infinity,coldChoice:'__proto__',zeroChoice:'<script>',transferChoice:'6',bonusFirst:{choice:'bad'},coldReason:'a'.repeat(999),done:true});assert.equal(s.throws,0);assert.equal(s.labN,18);assert.equal(s.labInput.length,6);assert.equal(s.jumps,0);assert.equal(s.coldChoice,'');assert.equal(s.zeroChoice,'');assert.equal(s.transferChoice,'');assert.equal(s.bonusFirst,null);assert.equal(s.coldReason.length,600);assert.equal('done' in s,false);
});
test('first answers, operation state, help phases and shortest-period first choice survive backup without changing old course',async()=>{
  const a=device(),old=a.F.create('酷霸的五盏灯，为什么总差一步？',[{title:'旧课'}]);old.submit(0,'奇偶性不变',true);old.finish(0);const before=plain(a.F.history()[0]);const log=a.F.create(L.title,L.tasks);log.submit(0,'香蕉',false,'隔一桶重复');log.help(0,'观察投桶');log.submit(0,'星星',true,'18余2');log.finish(0);log.help(1,'完整组图解');log.submit(1,'盾牌',true,'2028是507组末尾');log.finish(1);const state=L.sanitize({throws:7,labN:2028,labInput:'2028',zeroChoice:'shield',jumps:3,transferChoice:'3',transferReason:'1→3→5→1，每3跳一轮',bonusChoice:'four',bonusFirst:{choice:'two'}});log.point({cycle:state});log.draft(2,{transferReason:state.transferReason});
  const b=device(),text=a.B.exportText().content;assert.equal((await b.B.importText(text)).added,2);assert.equal((await b.B.importText(text)).skipped,2);const resumed=b.F.create(L.title,L.tasks);assert.equal(resumed.index,2);assert.deepEqual(plain(resumed.checkpoint.cycle),state);assert.equal(resumed.records[0].first.answer,'香蕉');assert.equal(resumed.records[0].first.helped,false);assert.equal(resumed.records[1].first.helped,true);assert.equal(resumed.records[0].attempts.length,2);assert.deepEqual(plain(a.F.history().find(s=>s.id===before.id)),before);
});
test('uncertain continuation and unavailable storage never require a click quota or invent extra attempts',()=>{
  assert.equal(L.revised({answer:'暂时不确定；尚未判断',explanation:''},'尚未判断',' '),false);const d=device(true),log=d.F.create(L.title,L.tasks);for(let i=0;i<3;i++){log.submit(i,'暂时不确定',null);log.finish(i);}assert.equal(log.index,3);assert.ok(log.records.every(r=>r.attempts.length===1));assert.equal(d.F.storageError,true);
});
test('the Donkey Kong lesson is a single discoverable entry with all local resources and reduced motion support',()=>{
  assert.equal(C.items.filter(c=>c.id==='cycle').length,1);assert.ok(C.select({query:'数学思维'}).some(c=>c.id==='cycle'));for(const id of ['balance','stairs','pigeonhole','parity','cycle'])assert.ok(C.select({query:'数学思维'}).some(c=>c.id===id));assert.equal(device().F.courses.find(c=>c[0]==='cycle')[2],'cycle.html');for(const m of read('cycle.html').matchAll(/(?:src|href)="([^"?#]+)(?:[^\"]*)"/g))if(!m[1].startsWith('http'))assert.ok(fs.existsSync(path.join(__dirname,'..',m[1])),m[1]);assert.match(read('cycle.js'),/冬奇刚：棕色大猩猩/);assert.match(read('cycle.css'),/prefers-reduced-motion/);
});
