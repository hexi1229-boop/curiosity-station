'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {webcrypto}=require('node:crypto');
const L=require('../wordchoice-content.js'),C=require('../catalog.js');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
function device(fail=false){
  const data=new Map(),localStorage={get length(){return data.size;},key:i=>[...data.keys()][i]??null,getItem:k=>data.get(k)??null,setItem:(k,v)=>{if(fail)throw Error('QuotaExceeded');data.set(k,String(v));}};
  const window={localStorage,crypto:webcrypto},context=vm.createContext({window,Blob,TextEncoder});
  for(const file of ['learning-feedback.js','learning-backup.js'])vm.runInContext(read(file),context);
  return {F:window.LearningFeedback,B:window.LearningBackup};
}
const plain=x=>JSON.parse(JSON.stringify(x));
test('continuing after uncertainty does not invent another submission, but real revisions are retained',()=>{
  for(const prefix of ['','暂时拿不准；','暂时说不清；']){
    const first={answer:prefix+'尚未选择',explanation:''};
    assert.equal(L.isRevision(first,'尚未选择','  '),false);
    assert.equal(L.isRevision(first,'广阔',''),true);
    assert.equal(L.isRevision(first,'尚未选择','范围大'),true);
    assert.equal(first.answer,prefix+'尚未选择');
  }
  assert.equal(L.isRevision({answer:'广阔',explanation:'范围大'},'广阔',' 范围大 '),false);
});
test('word meanings overlap: neither water nor calm implies one unique adjective',()=>{
  assert.match(L.comparison('calm','guang'),/都说得通/);
  assert.match(L.comparison('calm','liao'),/都说得通/);
  assert.match(L.comparison('calm','kuan'),/并非错搭配/);
  assert.match(L.comparison('calm','zhuang'),/也可以形容平静/);
  assert.match(L.comparison('surf','guang'),/不等于句子不通/);
  assert.match(L.comparison('surf','zhuang'),/直接依据/);
  assert.equal(L.comparison('unknown','guang'),'');
});
test('malformed checkpoint cannot invent choices, force completion, or grow traces without bound',()=>{
  const s=L.sanitizeState({coldWord:'<script>',coldEvidence:['cars','cars','unknown'],coldReason:'x'.repeat(1200),labScene:'__proto__',labWord:'unknown',labSeen:['calm:guang','calm:guang','bad'],transferA:'kuan',transferEvidence:['room','bad'],mastered:true,completed:true});
  assert.equal(s.coldWord,'');assert.deepEqual(s.coldEvidence,['cars']);assert.equal(s.coldReason.length,800);
  assert.equal(s.labScene,'calm');assert.equal(s.labWord,'liao');assert.deepEqual(s.labSeen,['calm:guang']);
  assert.deepEqual(s.transferEvidence,['room']);assert.equal('completed' in s,false);assert.equal('mastered' in s,false);
  assert.deepEqual(L.sanitizeState(null),L.sanitizeState({}));
});
test('first explanation, help timing, revisions, checkpoints and unrelated records survive backup and resume',async()=>{
  const from=device(),other=from.F.create('3⁴是12吗？把乘方拆开看',[{title:'旧课'}]);other.submit(0,'旧答案',null,'旧解释');other.finish(0);
  const old=plain(from.F.history()[0]),log=from.F.create(L.title,L.tasks);
  log.submit(0,'辽阔；水天相接',null,'看起来很远');log.help(0,'首答后对照');log.submit(0,'广阔；水天相接',null,'也能写范围大');log.finish(0);
  log.help(1,'短示例');log.submit(1,'比较过平远和浪头',null,'撞、轰鸣写气势');log.finish(1);
  log.help(2,'卡住再看提示');log.draft(2,{'transfer-reason':'活动变多，不是房间增加'});
  const state=L.sanitizeState({coldWord:'guang',coldEvidence:['horizon'],labScene:'surf',labWord:'zhuang',labSeen:['calm:zhuang','surf:zhuang'],transferA:'kuan',transferB:'guang',transferEvidence:['width','choice'],transferReason:'活动变多，不是房间增加'});
  log.point({wordchoice:state});
  const session=plain(from.F.history().find(s=>s.courseId===L.id));
  assert.equal(session.records[0].first.answer,'辽阔；水天相接');assert.equal(session.records[0].first.correct,null);
  assert.equal(session.records[0].first.helped,false);assert.equal(session.records[0].attempts[1].helped,true);
  assert.equal(session.records[2].helps[0].phase,'首答前');
  assert.deepEqual(plain(from.F.history().find(s=>s.id===old.id)),old);
  const backup=from.B.exportText();assert.equal(backup.count,2);
  const into=device(),result=await into.B.importText(backup.content);assert.equal(result.added,2);
  const resumed=into.F.create(L.title,L.tasks);assert.equal(resumed.index,2);
  assert.deepEqual(plain(resumed.checkpoint.wordchoice),state);assert.equal(resumed.records[0].first.explanation,'看起来很远');
  assert.equal((await into.B.importText(backup.content)).skipped,2);
  resumed.submit(2,'宽阔；广阔',null,'选择更多');resumed.finish(2,'仍需帮助');
  assert.equal(resumed.index,3);assert.equal(resumed.submit(2,'不能覆盖'),false);
});
test('storage failure remains visible as failure and does not crash the lesson model',()=>{
  const d=device(true),log=d.F.create(L.title,L.tasks);log.point({wordchoice:L.sanitizeState({})});
  assert.equal(d.F.storageError,true);assert.equal(log.submit(0,'暂时拿不准',null),true);
  log.finish(0);assert.equal(log.index,1);assert.equal(d.F.storageError,true);
});
test('one new school entry preserves course links and supports searchable synonyms',()=>{
  assert.equal(C.items.filter(c=>c.id===L.id).length,1);assert.equal(C.select({subject:'语文'}).find(c=>c.format!=='repair').id,L.id);
  assert.equal(C.select({subject:'语文',query:'辽阔'})[0].id,L.id);
  const d=device();assert.equal(d.F.courses.filter(c=>c[0]===L.id).length,1);
  assert.equal(d.F.courses.find(c=>c[0]===L.id)[2],'wordchoice.html');
  assert.ok(C.items.some(c=>c.id==='repair'));assert.ok(C.items.some(c=>c.id==='yungong'));
});
