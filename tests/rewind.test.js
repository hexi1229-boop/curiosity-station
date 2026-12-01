'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {webcrypto}=require('node:crypto'),L=require('../rewind-content.js'),C=require('../catalog.js');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8'),plain=x=>JSON.parse(JSON.stringify(x));
function device(fail=false){const data=new Map(),localStorage={get length(){return data.size;},key:i=>[...data.keys()][i]??null,getItem:k=>data.get(k)??null,setItem:(k,v)=>{if(fail)throw Error('QuotaExceeded');data.set(k,String(v));}};const window={localStorage,crypto:webcrypto},context=vm.createContext({window,Blob,TextEncoder});for(const f of ['learning-feedback.js','learning-backup.js'])vm.runInContext(read(f),context);return {F:window.LearningFeedback,B:window.LearningBackup};}
test('independent search verifies both starts and rejects reversing only operations but not order',()=>{
  const first=[],second=[];for(let n=0;n<=1000;n++){if(n+n+4===18)first.push(n);if((n+n-6)/3===8)second.push(n);}assert.deepEqual(first,[7]);assert.deepEqual(second,[15]);assert.notEqual((18/2-4)*2+4,18);assert.deepEqual(L.forward(15),[15,30,24,8]);assert.deepEqual(L.rewind(L.reverseOrder),[8,24,30,15]);
});
test('all six inverse-card permutations evaluated independently; only reverse chronological order solves the task',()=>{
 const ids=['triple','addSix','halve'];const results=[];for(const a of ids)for(const b of ids)for(const c of ids){if(new Set([a,b,c]).size!==3)continue;const order=[a,b,c];let n=8;const expected=[n];for(const id of order){n=id==='triple'?n+n+n:id==='addSix'?n+6:n/2;expected.push(n);}assert.deepEqual(L.rewind(order),expected);assert.equal(L.correctOrder(order),(n*2-6)/3===8);results.push(n);}assert.equal(results.filter(n=>n===15).length,1);assert.deepEqual(L.rewind([]),[8]);
});
test('every same-day departure is checked against the deadline, distinguishing latest from merely on time',()=>{
 const onTime=[];for(let start=0;start<1390;start++){const schedule=L.itinerary(start);let time=start;for(let i=0;i<15+25+10;i++)time++;assert.equal(schedule.at(-1),time);if(time<=1170)onTime.push(start);}assert.equal(Math.max(...onTime),1120);assert.deepEqual(L.itinerary(1120),[1120,1135,1160,1170]);assert.ok(L.itinerary(1121).at(-1)>L.deadline);assert.ok(L.itinerary(1119).at(-1)<L.deadline);
});
test('time parsing keeps minutes distinct from decimal hours and supports full-width input',()=>{
 assert.equal(L.time('１８：４０'),1120);assert.equal(L.time('19:30'),1170);assert.equal(L.clock(1135),'18:55');for(const s of ['18.40','18:60','24:00','-1:30','18:4','19:30extra',''])assert.equal(L.time(s),null);for(let n=0;n<1440;n++)assert.equal(L.time(L.clock(n)),n);assert.throws(()=>L.clock(1440));assert.throws(()=>L.itinerary(1390));
});
test('invalid or repeated cards cannot execute arbitrary operations or claim a valid reverse path',()=>{
 for(const order of [null,['triple','triple'],['__proto__'],['constructor'],['eval'],['triple','addSix','halve','extra']]){assert.equal(L.validOrder(order),false);assert.throws(()=>L.rewind(order));}assert.throws(()=>L.forward(Infinity));assert.equal(L.integer('７'),7);assert.equal(L.integer('7e0'),null);
});
test('erasing ones creates ten distinct valid predecessors, so a witness is not uniqueness',()=>{
 const candidates=Array.from({length:100},(_,i)=>i).filter(n=>n-n%10===20);assert.deepEqual(candidates,[20,21,22,23,24,25,26,27,28,29]);assert.equal(candidates.includes(23),true);assert.equal(candidates.length,10);
});
test('checkpoint whitelist preserves work without accepting forged progress',()=>{
 const s=L.sanitize({demoStep:9,labOrder:['__proto__'],timelineStep:-1,transferTime:'18:40',bonusChoice:'many',bonusFirst:{choice:'unique'},done:true,coldReason:'a'.repeat(999)});assert.equal(s.demoStep,0);assert.deepEqual(s.labOrder,[]);assert.equal(s.timelineStep,0);assert.equal(s.transferTime,'18:40');assert.equal(s.coldReason.length,600);assert.equal('done' in s,false);assert.equal(s.bonusFirst.choice,'unique');
});
test('first answers, edits, hints and reverse sequence survive export and resume without changing previous lesson',async()=>{
 const a=device(),old=a.F.create('冬奇刚的木桶机关：第2026桶里是什么？',[{title:'旧课'}]);old.submit(0,'盾牌',true);old.finish(0);const before=plain(a.F.history()[0]);const log=a.F.create(L.title,L.tasks);log.submit(0,'5',false,'先除2再减4');log.help(0,'倒带示例');log.submit(0,'7',true,'先减4再除2');log.finish(0);log.submit(1,'÷2 → ＋6 → ×3',false);log.help(1,'正向验算');log.point({rewind:L.sanitize({labOrder:L.reverseOrder,labReason:'从最后一步撤销',demoStep:2,bonusChoice:'many',bonusFirst:{choice:'unique'}})});
 const b=device();assert.equal((await b.B.importText(a.B.exportText().content)).added,2);const resumed=b.F.create(L.title,L.tasks);assert.equal(resumed.index,1);assert.equal(resumed.records[0].first.answer,'5');assert.equal(resumed.records[0].attempts.length,2);assert.equal(resumed.records[1].first.helped,false);assert.deepEqual(plain(resumed.checkpoint.rewind.labOrder),L.reverseOrder);assert.deepEqual(plain(a.F.history().find(s=>s.id===before.id)),before);
});
test('uncertain continuation needs neither operation quotas nor extra attempts even if saving fails',()=>{
 assert.equal(L.revised({answer:'暂时不确定；尚未判断',explanation:''},'尚未判断',''),false);const d=device(true),log=d.F.create(L.title,L.tasks);for(let i=0;i<3;i++){log.submit(i,'暂时不确定',null);log.finish(i);}assert.equal(log.index,3);assert.ok(log.records.every(r=>r.attempts.length===1));assert.equal(d.F.storageError,true);
});
test('the course has one catalog entry and keeps the whole olympiad chain accessible',()=>{
 assert.equal(C.items.filter(c=>c.id==='rewind').length,1);assert.equal(C.home([]).featured.id,'pairing');for(const id of ['balance','stairs','pigeonhole','parity','cycle','rewind'])assert.ok(C.select({query:'数学思维'}).some(c=>c.id===id));assert.equal(device().F.courses.find(c=>c[0]==='rewind')[2],'rewind.html');for(const m of read('rewind.html').matchAll(/(?:src|href)="([^"?#]+)(?:[^\"]*)"/g))if(!m[1].startsWith('http'))assert.ok(fs.existsSync(path.join(__dirname,'..',m[1])),m[1]);assert.match(read('rewind.css'),/prefers-reduced-motion/);
});
test('balance guided continuation survives backup without rewriting a failed first attempt as independent success',async()=>{
 const a=device(),questions=Array.from({length:5},(_,i)=>({title:'任务'+i})),log=a.F.create('9 个果子，只称 2 次？',questions);
 for(let i=0;i<2;i++){log.submit(i,'测试答案',true);log.finish(i);}
 log.submit(2,'第1局两称后仍有3个候选',false);log.help(2,'主动查看完整方法');log.draft(2,{$guided:true});log.finish(2,'看过方法，尚未独立完成');
 const b=device();assert.equal((await b.B.importText(a.B.exportText().content)).added,1);const resumed=b.F.create('9 个果子，只称 2 次？',questions);assert.equal(resumed.index,3);assert.equal(resumed.records[2].first.correct,false);assert.equal(resumed.records[2].attempts.length,1);assert.equal(resumed.records[2].draft.$guided,true);assert.equal(resumed.records[2].self,'看过方法，尚未独立完成');assert.match(resumed.html(),/尚未独立完成/);
});
