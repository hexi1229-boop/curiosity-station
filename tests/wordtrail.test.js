'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),{webcrypto,createHash}=require('node:crypto');
const L=require('../wordtrail-content.js'),C=require('../catalog.js'),read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8'),plain=x=>JSON.parse(JSON.stringify(x));
function device(fail=false){const data=new Map(),localStorage={get length(){return data.size;},key:i=>[...data.keys()][i]??null,getItem:k=>data.get(k)??null,setItem:(k,v)=>{if(fail)throw Error('QuotaExceeded');data.set(k,String(v));}};const window={localStorage,crypto:webcrypto},context=vm.createContext({window,Blob,TextEncoder});for(const f of ['learning-feedback.js','learning-backup.js'])vm.runInContext(read(f),context);return {F:window.LearningFeedback,B:window.LearningBackup};}
test('closed choices distinguish both light senses, insufficient evidence, fee scope and charging action',()=>{
  let pass=0;for(const a of ['weight','lamp','colour','burn'])for(const b of ['weight','lamp','colour','burn']){const result=L.judge(0,L.sanitize({answers:[{a,b}]}));assert.equal(result,a==='weight'&&b==='lamp');if(result)pass++;}assert.equal(pass,1);
  for(const which of ['a','b','ask'])assert.equal(L.judge(1,L.sanitize({answers:[{},{which}]})),which==='ask');
  for(const fee of ['free','parts','check'])for(const action of ['pay','charge','empty'])assert.equal(L.judge(2,L.sanitize({answers:[{},{},{fee,action}]})),fee==='parts'&&action==='charge');
  assert.equal(L.judge(0,L.sanitize({answers:[{a:'weight'}]})),null);assert.equal(L.judge(2,L.sanitize()),null);
});
test('two properties genuinely pick different boxes; changing the reply rechecks the same selected box',()=>{
  const keys=Object.keys(L.boxes),lighter=keys.reduce((a,b)=>L.boxes[a].weight<L.boxes[b].weight?a:b);assert.equal(lighter,'a');assert.equal(L.boxes.b.colour,'浅蓝色');assert.equal(L.boxes.a.colour,'深蓝色');
  for(const reply of ['weight','colour'])for(const box of keys){const s=L.sanitize({reply,box}),expected=reply==='weight'?box===lighter:box==='b';assert.equal(L.caseFeedback(s).includes('还不符合'),!expected);}
  assert.match(L.caseFeedback(L.sanitize({box:'a'})),/还不知道对方在比较/);assert.match(L.caseFeedback(L.sanitize({reply:'weight'})),/选一个箱子/);
  assert.match(L.replies.colour.text,/dark case.*black wall/);assert.match(L.replies.weight.text,/carry it upstairs/);
});
test('evidence and original expression are recorded without keyword or length grading',()=>{
  const s=L.sanitize({answers:[{a:'weight',b:'lamp'}],evidence:[[1,2,4,5]],reasons:['因为搬上楼和照明的目标不同']});assert.equal(L.judge(0,s),true);const a=L.answer(0,s);for(const n of [1,2,4,5])assert.ok(a.includes(L.note[n]));
  for(const line of ['', 'I mean the colour.', '<script>bad</script>', 'a'.repeat(700)]){const t=L.sanitize({answers:[{},{which:'ask'}],lines:['',line]});assert.equal(L.judge(1,t),true);}
  assert.match(L.notice[0],/^Checking your controller is free of charge\.$/);assert.match(L.notice[1],/^If it needs a new part, you pay only for that part\.$/);assert.match(L.notice[2],/before you come/);
});
test('restore rejects prototype keys, impossible choices and evidence indices while preserving bounded drafts',()=>{
  const s=L.sanitize({page:99,reply:'__proto__',box:'constructor',compare:'bad',transfer:'bad',answers:[{a:'__proto__',b:'lamp'}],evidence:[[0,0,6,-1,2,'3'],[1],[0,4]],hints:[5,1,-2],reasons:['x'.repeat(900)]});assert.equal(s.reply,'');assert.equal(s.box,'');assert.equal(s.compare,'weight');assert.equal(s.transfer,'fee');assert.equal(s.page,0);assert.equal(s.answers[0].a,'');assert.deepEqual(s.evidence,[[0,2],[],[0]]);assert.deepEqual(s.hints,[0,1,0]);assert.equal(s.reasons[0].length,700);
});
test('first judgement, real assistance timing and revision survive backup; older math evidence is untouched',async()=>{
  const d=device(),old=d.F.create('花果山分桃：再加一条线索，就能确定吗？',[{title:'旧题'}]);old.submit(0,'25',false,'旧理由');old.finish(0);const before=plain(d.F.history()[0]);
  const log=d.F.create(L.title,L.tasks),s=L.sanitize({answers:[{a:'lamp',b:'lamp'}],evidence:[[3,5]],reasons:['两个都是灯']});log.submit(0,L.answer(0,s),L.judge(0,s),s.reasons[0]);const first=plain(log.records[0].first);log.help(0,'打开工作台（含观察数据）');s.answers[0].a='weight';s.evidence[0]=[1,2,4,5];log.submit(0,L.answer(0,s),L.judge(0,s),'要看周围句子');log.finish(0);log.help(1,'查看简注');log.submit(1,'要先问清',true,'信息不足');log.point({wordtrail:L.sanitize({page:1,reply:'colour',box:'a'}),proofPanels:{0:true}});
  const target=device();await target.B.importText(d.B.exportText().content);const restored=target.F.create(L.title,L.tasks);assert.deepEqual(plain(restored.records[0].first),first);assert.equal(restored.records[0].first.helped,false);assert.equal(restored.records[1].first.helped,true);assert.equal(restored.checkpoint.wordtrail.box,'a');assert.deepEqual(plain(d.F.history().find(x=>x.id===before.id)),before);
});
test('uncertain and empty explanations can finish, no duplicate revisions, fresh rounds and storage failure remain honest',()=>{
  const d=device(),log=d.F.create(L.title,L.tasks),s=L.sanitize();for(let i=0;i<3;i++){log.submit(i,'暂时不确定；'+L.answer(i,s),null,'');assert.equal(L.revised(log.records[i].attempts.at(-1),L.answer(i,s),''),false);log.finish(i);}assert.equal(log.index,3);const next=d.F.create(L.title,L.tasks,true);next.point({wordtrail:L.sanitize()});assert.equal(d.F.history().length,2);const broken=device(true).F.create(L.title,L.tasks);broken.submit(0,'暂时不确定',null);assert.match(broken.html(),/本机保存未成功/);
});
test('original local speech clips are nonempty and bound to exact authored scripts, with an actual transparent character asset',()=>{
  const audit=JSON.parse(read('assets/audio/wordtrail-transcripts.json'));for(const key of ['note','weight','colour','notice']){assert.equal(audit[key].script,L.scripts[key]);assert.ok(audit[key].durationSeconds>1&&audit[key].durationSeconds<40);const bytes=fs.readFileSync(path.join(__dirname,'../assets/audio',audit[key].file));assert.ok(bytes.length>20000);assert.equal(createHash('sha256').update(bytes).digest('hex'),audit[key].sha256);assert.equal(bytes.toString('ascii',4,8),'ftyp');}
  const png=fs.readFileSync(path.join(__dirname,'../assets/characters/nezha-note-v1.png'));assert.equal(png.readUInt32BE(16),1199);assert.equal(png.readUInt32BE(20),1312);assert.equal(png[25],6);
});
test('course and offline assets integrate without changing URLs, layout preferences or prior records',()=>{
  const order=C.items.map(x=>x.id);assert.equal(C.items.filter(x=>x.id===L.id).length,1);assert.ok(order.indexOf(L.id)>order.indexOf('peaches'));assert.equal(C.home([]).featured.id,'stairs');assert.equal(device().F.courses.find(x=>x[0]===L.id)[2],'wordtrail.html');
  for(const match of read('wordtrail.html').matchAll(/(?:src|href)="([^"?#]+)(?:[^\"]*)"/g)){if(match[1].startsWith('https:'))continue;assert.ok(fs.existsSync(path.join(__dirname,'..',match[1])),match[1]);}
  for(const file of ['wordtrail.js','wordtrail-content.js'])new vm.Script(read(file));for(const key of ['id','start_url','scope'])assert.equal(JSON.parse(read('app.webmanifest'))[key],'./');
  assert.match(read('wordtrail.css'),/prefers-reduced-motion/);assert.match(read('wordtrail.js'),/a\.onplaying=/);assert.match(read('wordtrail.js'),/P\.workbench\(log,i\)/);assert.match(read('wordtrail.html'),/非原著情节/);assert.doesNotMatch(read('wordtrail.js'),/信息还没有说明比较的是哪种属性/);
  const log=device().F.create(L.title,L.tasks);log.submit(0,'<img onerror=bad()>',null,'<script>bad</script>');assert.doesNotMatch(log.html(),/<script>|<img/);assert.match(log.html(),/&lt;script/);
});
