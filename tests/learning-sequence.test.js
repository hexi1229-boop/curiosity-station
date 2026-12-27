'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),{webcrypto}=require('node:crypto');
const root=path.join(__dirname,'..'),C=require('../catalog.js'),read=f=>fs.readFileSync(path.join(root,f),'utf8'),plain=x=>JSON.parse(JSON.stringify(x));
const ids=['routecount','remainders','arearatio','catchup','meetagain'];
function device(){const data=new Map(),localStorage={get length(){return data.size;},key:i=>[...data.keys()][i]??null,getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v))},window={localStorage,crypto:webcrypto},ctx=vm.createContext({window,Blob,TextEncoder});for(const f of ['learning-feedback.js','learning-backup.js'])vm.runInContext(read(f),ctx);return {F:window.LearningFeedback,B:window.LearningBackup};}
function panel(open=false){const handlers={};return {open,addEventListener:(name,fn)=>handlers[name]=fn,toggle(value){this.open=value;handlers.toggle();},host(){return {querySelector:()=>this};}};}
test('suggested sequence respects actual prerequisites without hiding any existing course',()=>{const order=C.items.map(c=>c.id);assert.equal(C.items.length,119);assert.equal(new Set(order).size,119);for(const [a,b] of [['stairs','routecount'],['pairing','routecount'],['primes','remainders'],['cycle','remainders'],['parity','fieldwork'],['cycle','fieldwork'],['pairing','fieldwork'],['angle180','parallel'],['parallel','triangle180'],['triangle180','polygon360'],['parallel','arearatio'],['rigidmotion','arearatio'],['speed','catchup'],['journey','catchup'],['catchup','meetagain']])assert.ok(order.indexOf(a)<order.indexOf(b),a+' before '+b);assert.equal(C.home([]).featured.id,'stairs');});
test('early mainline includes Chinese and English between maths blocks',()=>{const courses=C.items.filter(c=>c.group==='school'&&c.format!=='repair');const end=courses.findIndex(c=>c.id==='meetagain');const early=courses.slice(0,end+1);let run=0;for(const c of early){run=c.subject==='数学'?run+1:0;assert.ok(run<=3,'long uninterrupted maths block at '+c.id);}for(const subject of ['语文','英语'])assert.ok(early.filter(c=>c.subject===subject).length>=3);});
test('existing unfinished lesson remains first, completed evidence is not reset by new ordering',()=>{const d=device(),L=require('../meetagain-content.js'),log=d.F.create(L.title,L.tasks);log.submit(0,'80',true,'自己的解释');log.finish(0);log.point({meetagain:{page:1}});const before=plain(d.F.history());assert.equal(C.home(before).featured.id,'meetagain');assert.deepEqual(plain(d.F.history()),before);assert.ok(C.select({query:'再次相遇'}).some(c=>c.id==='meetagain'));});
test('proof opens only on request, logs actual first exposure once, and retains first answer through backup',async()=>{const P=require('../lesson-proof.js'),d=device(),L=require('../meetagain-content.js'),log=d.F.create(L.title,L.tasks);log.submit(0,'0',false,'从重合开始算');const first=plain(log.records[0].first);assert.doesNotMatch(P.html(log,0,'<p>完整证明</p>','看看弧线'),/data-lesson-proof open/);const e=panel();P.bind(e.host(),log,0);assert.equal(log.records[0].helps.length,0);e.toggle(true);assert.equal(log.records[0].helps.length,1);assert.equal(log.records[0].helps[0].phase,'首答后');assert.equal(log.checkpoint.proofPanels[0],true);e.toggle(false);e.toggle(true);assert.equal(log.records[0].helps.length,1);assert.deepEqual(plain(log.records[0].first),first);const restored=panel(true);P.bind(restored.host(),log,0);restored.toggle(true);assert.equal(log.records[0].helps.length,1);const copy=device();assert.equal((await copy.B.importText(d.B.exportText().content)).added,1);const b=copy.F.create(L.title,L.tasks);assert.equal(b.checkpoint.proofPanels[0],true);assert.deepEqual(plain(b.records[0].first),first);assert.match(P.html(b,0,'<p>完整证明</p>','看看弧线'),/data-lesson-proof open/);});
test('workbench and proof are distinct help events; old evidence survives and unopened proof never blocks completion',()=>{const P=require('../lesson-proof.js'),d=device(),L=require('../catchup-content.js'),log=d.F.create(L.title,L.tasks);log.submit(0,'暂时不确定',null);log.help(0,'保留首答后打开工作台与证明');const old=plain(log.records[0].helps);P.html(log,0,'<p>原推理</p>','观察');assert.deepEqual(plain(log.records[0].helps),old);P.workbench(log,0);P.workbench(log,0);assert.equal(log.records[0].helps.length,old.length+1);for(let i=0;i<3;i++){if(i)log.submit(i,'暂时不确定',null);log.finish(i);}assert.equal(log.index,3);assert.ok(!log.records.some(r=>r.helps.some(h=>h.label==='展开完整推理')));const fresh=d.F.create(L.title,L.tasks,true);assert.doesNotMatch(P.html(fresh,0,'内容','观察'),/data-lesson-proof open/);});
test('all five lessons load and bind the disclosure; stable manifest and safe prompt text remain intact',()=>{const P=require('../lesson-proof.js'),d=device(),L=require('../meetagain-content.js'),log=d.F.create(L.title,L.tasks);assert.match(P.html(log,0,'<p>trusted content</p>','<img onerror=x>'),/&lt;img/);for(const id of ids){assert.match(read(id+'.html'),/src="lesson-proof.js"/);assert.match(read(id+'.js'),/P\.html\(log,i,/);assert.match(read(id+'.js'),/P\.bind\(host,log,i\)/);assert.match(read(id+'.js'),/P\.workbench\(log,i\)/);assert.doesNotMatch(read(id+'.js'),/log\.help\(i,'(?:保留)?首答后打开工作台与证明'\)/);new vm.Script(read(id+'.js'));}assert.match(read('learning-feedback.css'),/\.lesson-proof/);for(const k of ['id','start_url','scope'])assert.equal(JSON.parse(read('app.webmanifest'))[k],'./');});

test('a real readalong draft coexists with every registered course title in a mixed backup',async()=>{
  const {F,B}=device(),L=require('../chentaiqiu-content.js'),to=device();
  // Registry smoke coverage. Use the actual lesson draft below for the production failure.
  for(const [id,title] of F.courses){
    if(id===L.id)continue;
    const count=C.items.find(c=>c.id===id)?.tasks||5;
    F.create(title,Array(count).fill('练习')).submit(0,id,null,'保留原话');
  }
  const log=F.create(L.title,L.tasks);
  log.draft(0,L.sanitizeDraft({$seenAnnotations:['main-gu']}));
  log.note(0,'点读词句：顾');
  const file=B.exportText();
  assert.equal(file.count,F.courses.length);
  assert.equal((await to.B.importText(file.content)).added,file.count);
  assert.equal(to.B.exportText().count,file.count);
  assert.deepEqual(plain(to.F.create(L.title,L.tasks).records),plain(log.records));
  assert.equal((await to.B.importText(file.content)).skipped,file.count);

  const first={choice:'cold',evidence:['hua-hesitate'],hintLevel:0};
  const last={choice:'commitment',evidence:['wang-abandon','hua-keep'],hintLevel:2};
  log.submit(0,'初读判断：我更理解元方',null,'元方入门不顾');
  log.help(0,'迁移提示');
  log.draft(0,{addressAnswers:{zunjun:'your-father',jiajun:'my-father',jun:'you'},$transferFirst:first,$transferLast:last});
  const delta=await to.B.importText(B.exportText().content);
  assert.equal(delta.versions,1);
  assert.equal(delta.added,1);
  assert.equal(delta.skipped,file.count-1);
  assert.deepEqual(plain(to.F.create(L.title,L.tasks).records),plain(log.records));
  assert.equal(to.B.exportText().count,file.count+1);
});

test('nested draft exceptions stay scoped and a bad entry prevents every import write',async()=>{
  const {F,B}=device(),L=require('../chentaiqiu-content.js'),to=device();
  const log=F.create(L.title,L.tasks);
  log.draft(0,L.sanitizeDraft({$seenAnnotations:['main-gu']}));
  F.create('四季入画',['春']).submit(0,'桃花',true);
  const data=JSON.parse(B.exportText().content);
  const snapshot={choice:'cold',evidence:['hua-hesitate'],hintLevel:0};
  for(const [index,patch] of [
    [0,{addressAnswers:{jun:'you'}}],
    [1,{addressAnswers:{other:'you'}}],
    [1,{addressAnswers:{jun:{x:1}}}],
    [1,{$transferFirst:{...snapshot,hintLevel:9}}],
    [1,{$transferLast:{...snapshot,evidence:[{}]}}],
    [1,{$transferLast:{...snapshot,passed:true}}],
    [1,{$transferFirst:JSON.parse('{"__proto__":{"polluted":true}}')}],
    [1,{unknown:{x:1}}],
    [1,{note:null}]
  ]){
    const altered=plain(data);
    Object.assign(altered.sessions[index].records[0].draft,patch);
    await assert.rejects(to.B.importText(JSON.stringify(altered)),/文件结构异常|记录不完整/);
    assert.equal(to.F.history().length,0);
  }
});

test('charts first pick is exportable before locking; legacy names resume, locked steps still require evidence',async()=>{
  const {F,B}=device(),[,title]=F.courses.find(([id])=>id==='charts');
  const log=F.create(title,Array(5).fill('读图判断'));
  const firstPanel=read('charts.html').match(/data-panel="([^"]+)"/)[1];
  const charts={
    panel:firstPanel,selectedFirst:0,firstLocked:false,questionIndex:1,seenStarts:[],axis:79,
    records:Array.from({length:5},()=>({first:null,attempts:0,hint:false,review:false,correct:false}))
  };
  for(const panel of [firstPanel,'judge']){
    log.point({charts:{...charts,panel}});
    const fresh=device();
    assert.equal((await fresh.B.importText(B.exportText().content)).added,1);
    assert.equal(fresh.F.history()[0].checkpoint.charts.selectedFirst,0);
  }
  for(const patch of [{panel:'unknown'},{panel:'lab'},{panel:'practice',firstLocked:true,seenStarts:[79]}]){
    log.point({charts:{...charts,...patch}});
    assert.throws(()=>B.exportText(),/未能完整读取/);
  }
  log.point({charts:{...charts,panel:'practice',firstLocked:true,seenStarts:[79,0]}});
  assert.equal(B.exportText().count,1);
});
