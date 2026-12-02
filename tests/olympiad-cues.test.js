'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),{webcrypto}=require('node:crypto');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8'),plain=x=>JSON.parse(JSON.stringify(x));
function device(){const data=new Map(),window={crypto:webcrypto,localStorage:{get length(){return data.size;},key:i=>[...data.keys()][i]??null,getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v))}},context=vm.createContext({window,Blob,TextEncoder});for(const f of ['learning-feedback.js','learning-backup.js'])vm.runInContext(read(f),context);return {F:window.LearningFeedback,B:window.LearningBackup,data};}
const aliases=[['parity','酷霸的五盏灯，为什么总差一步？'],['sharedfactors','两道整除检查，为什么不能直接相乘？']];
for(const [id,oldTitle] of aliases){
 const L=require('../'+id+'-content.js');
 test(id+': renamed lesson resumes the same historical session without rewriting evidence',()=>{
  const d=device(),log=d.F.create(oldTitle,L.tasks);log.submit(0,'原来的首次答案',false,'原来的解释');log.help(0,'旧提示');log.submit(0,'订正',true,'补充理由');log.finish(0);log.point({[id]:{page:1}});log.draft(1,{text:'未交的草稿'});
  const before=plain(d.F.history()[0]),resumed=d.F.create(L.title,L.tasks);assert.equal(resumed.index,1);assert.deepEqual(plain(resumed.records),before.records);assert.deepEqual(plain(resumed.checkpoint),before.checkpoint);assert.deepEqual(plain(d.F.history()),[before]);
  resumed.note(1,'继续阅读');assert.equal(d.F.history().length,1);assert.equal(d.F.history()[0].id,before.id);assert.equal(d.F.history()[0].title,oldTitle);assert.deepEqual(plain(d.F.history()[0].records[0]),before.records[0]);
  d.F.create(L.title,L.tasks,true).save();assert.equal(d.F.history().length,2);assert.equal(d.F.history()[0].title,L.title);assert.deepEqual(plain(d.F.history().find(s=>s.id===before.id).records[0]),before.records[0]);
 });
 test(id+': old-title backups and older unknown-course records import and resume; wrong course IDs fail closed',async()=>{
  const a=device(),log=a.F.create(oldTitle,L.tasks);log.submit(0,'原答',false,'原理由');log.finish(0);log.point({[id]:{page:1}});const exported=JSON.parse(a.B.exportText().content),original=plain(exported.sessions[0]);
  exported.sessions[0].courseId='other';const b=device();assert.equal((await b.B.importText(JSON.stringify(exported))).added,1);const resumed=b.F.create(L.title,L.tasks);assert.equal(resumed.index,1);assert.deepEqual(plain(resumed.records),original.records);assert.equal(b.F.history()[0].courseId,id);assert.equal(b.F.history()[0].title,oldTitle);assert.equal((await b.B.importText(JSON.stringify(exported))).skipped,1);
  const again=device();assert.equal((await again.B.importText(b.B.exportText().content)).added,1);assert.deepEqual(plain(again.F.create(L.title,L.tasks).checkpoint),original.checkpoint);
  exported.sessions[0].courseId=id==='parity'?'sharedfactors':'parity';await assert.rejects(()=>device().B.importText(JSON.stringify(exported)));exported.sessions[0].title='不存在的课程';exported.sessions[0].courseId='other';await assert.rejects(()=>device().B.importText(JSON.stringify(exported)));
 });
}
test('removing supplied methods and neutralizing choices do not manufacture an attempt on continue',()=>{
 const cases=[
  ['parity','能做到，继续找操作顺序就行。','能全部点亮。'],
  ['parity','做不到，可能有一个始终不变的限制。','不能全部点亮。'],
  ['stairs','5 格长桥共有 8 种铺法；思路：按最右端一块砖分：长 1 留下 4 格，长 2 留下 3 格。','5 格长桥共有 8 种铺法'],
  ['stairs','5 格长桥共有 未确定 种铺法；思路：未确定','5 格长桥共有 未确定 种铺法'],
  ['pigeonhole','最少 11 人；分类：把队员按报名的星期几分成 5 类。','最少 11 人'],
  ['pigeonhole','最少 未确定 人；分类：未选择','最少 未确定 人']
 ];
 for(const [id,oldAnswer,answer] of cases){const L=require('../'+id+'-content.js');for(const prefix of ['','暂时不确定；']){const first={answer:prefix+oldAnswer,explanation:'原话'},before=plain(first);assert.equal(L.revised(first,answer,'原话'),false);assert.equal(L.revised(first,answer,'新的解释'),true);assert.equal(L.revised(first,answer+'另一个判断','原话'),true);assert.deepEqual(first,before);}}
});
