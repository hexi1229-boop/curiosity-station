'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {webcrypto}=require('node:crypto'),L=require('../stairs-content.js'),C=require('../catalog.js');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8'),plain=x=>JSON.parse(JSON.stringify(x));
function choose(n,k){let v=1;for(let i=1;i<=k;i++)v=v*(n-i+1)/i;return Math.round(v);}
function device(fail=false){const data=new Map(),localStorage={get length(){return data.size;},key:i=>[...data.keys()][i]??null,getItem:k=>data.get(k)??null,setItem:(k,v)=>{if(fail)throw Error('QuotaExceeded');data.set(k,String(v));}};const window={localStorage,crypto:webcrypto},context=vm.createContext({window,Blob,TextEncoder});for(const f of ['learning-feedback.js','learning-backup.js'])vm.runInContext(read(f),context);return {F:window.LearningFeedback,B:window.LearningBackup};}
test('recurrence and enumeration agree with independent combinations for every target from zero to twelve',()=>{
  for(let n=0;n<=12;n++){let expected=0;for(let twos=0;twos<=Math.floor(n/2);twos++)expected+=choose(n-twos,twos);const paths=L.routes(n);assert.equal(L.ways(n),expected);assert.equal(paths.length,expected);assert.equal(new Set(paths.map(p=>p.join(','))).size,expected);assert.ok(paths.every(p=>L.validPath(p,n,true)));}
  assert.deepEqual([0,1,2,3,4,5,6].map(n=>L.ways(n)),[1,1,2,3,5,8,13]);
});
test('last-jump groups are disjoint, exhaustive and bijective with their shorter prefixes',()=>{
  for(let n=2;n<=12;n++){const all=L.routes(n),groups=[1,2].map(last=>all.filter(p=>p.at(-1)===last));assert.equal(groups[0].length+groups[1].length,all.length);for(let k=1;k<=2;k++){assert.deepEqual(groups[k-1].map(p=>p.slice(0,-1)),L.routes(n-k));assert.ok(groups[k-1].every(p=>sum(p)===n));}}
});
const sum=p=>p.reduce((n,x)=>n+x,0);
test('forbidden landing changes the count; jumping over it remains legal',()=>{
  const safe=L.routes(5).filter(p=>{let at=0;return p.every(k=>(at+=k)!==3);});
  assert.deepEqual(safe,[[1,1,2,1],[2,2,1]]);assert.deepEqual(L.routes(5,3),safe);assert.equal(L.ways(5,3),2);
  for(let n=1;n<=10;n++)for(let blocked=1;blocked<=n;blocked++){const filtered=L.routes(n).filter(p=>{let at=0;return p.every(k=>(at+=k)!==blocked);});assert.equal(L.ways(n,blocked),filtered.length);assert.deepEqual(L.routes(n,blocked),filtered);}
});
test('jump controls reject overshoot and invalid steps; notebook deduplicates only identical ordered routes',()=>{
  assert.equal(L.append([2,1],2,4),null);assert.equal(L.append([],3,4),null);assert.deepEqual(L.append([2],2,4),[2,2]);assert.equal(L.validPath([2,2],4,true),true);
  let list=[];for(const p of [[1,1,2],[1,2,1],[2,1,1]]){const r=L.addRoute(list,p,4);assert.equal(r.added,true);list=r.paths;}
  assert.equal(L.addRoute(list,[1,2,1],4).added,false);assert.equal(list.length,3);assert.equal(L.addRoute(list,[1,2],4).added,false);
  assert.equal(L.integer('８'),8);assert.equal(L.integer('8.5'),null);assert.equal(L.integer(''),null);assert.equal(L.integer('-1'),null);
});
test('invalid imported state cannot create fake routes, move off the stairs or unlock completion',()=>{
  const s=L.sanitize({path:[3,1],paths:[[1,1,2],[1,1,2],[2,2],[2,2,2]],n:99,last:9,proofChoice:'<script>',tiles:[2,2,2],tileChoice:'__proto__',coldReason:'x'.repeat(900),completed:true});
  assert.deepEqual(s.path,[]);assert.deepEqual(s.paths,[[1,1,2],[2,2]]);assert.equal(s.n,5);assert.equal(s.last,1);assert.equal(s.proofChoice,'');assert.deepEqual(s.tiles,[]);assert.equal(s.tileChoice,'');assert.equal(s.coldReason.length,600);assert.equal('completed' in s,false);
});
test('first answer, jump notebook, help phases and in-progress bridge survive backup and resume',async()=>{
  const a=device(),old=a.F.create('9 个果子，只称 2 次？',[{title:'旧记录'}]);old.submit(0,'3 对 3',true);old.finish(0);const before=plain(a.F.history()[0]);
  const log=a.F.create(L.title,L.tasks);log.submit(0,'4 种',false,'按跳几次分');log.help(0,'首答后看路线');log.submit(0,'5 种',true,'按顺序区分');log.finish(0);log.help(1,'分类讲解');log.submit(1,'最后一跳分两类',true,'不重不漏');log.finish(1);
  const state=L.sanitize({path:[2,2],paths:[[2,2],[1,1,2]],guess:'5',n:6,last:2,tiles:[2,1],tileAnswer:'8',tileChoice:'end',tileReason:'每块砖对应一次跳跃'});log.point({stairs:state});log.draft(2,{tileReason:state.tileReason});
  assert.deepEqual(plain(a.F.history().find(s=>s.id===before.id)),before);const text=a.B.exportText().content,b=device();assert.equal((await b.B.importText(text)).added,2);assert.equal((await b.B.importText(text)).skipped,2);const resumed=b.F.create(L.title,L.tasks);assert.equal(resumed.index,2);assert.deepEqual(plain(resumed.checkpoint.stairs),state);assert.equal(resumed.records[0].first.answer,'4 种');assert.equal(resumed.records[0].first.helped,false);assert.equal(resumed.records[1].first.helped,true);assert.equal(resumed.records[0].attempts.length,2);
});
test('uncertain continue is not another attempt; storage failure does not prevent lesson progress',()=>{
  assert.equal(L.revised({answer:'暂时不确定；未选择',explanation:''},'未选择',' '),false);assert.equal(L.revised({answer:'暂时不确定；未选择',explanation:''},'5 种',''),true);
  const d=device(true),log=d.F.create(L.title,L.tasks);log.submit(0,'暂时不确定',null);log.finish(0);assert.equal(log.index,1);assert.equal(d.F.storageError,true);
});
test('new course is discoverable beside balance with stable records and no duplicate entry',()=>{
  assert.equal(C.items.filter(c=>c.id==='stairs').length,1);assert.equal(C.items.find(c=>c.id==='stairs').group,'school');const ids=C.select({subject:'数学',query:'数学思维'}).map(c=>c.id);assert.ok(ids.includes('stairs'));assert.ok(ids.includes('balance'));assert.equal(device().F.courses.find(c=>c[0]==='stairs')[2],'stairs.html');
  const html=read('stairs.html');for(const m of html.matchAll(/(?:src|href)="([^"?#]+)(?:[^\"]*)"/g)){if(!m[1].startsWith('http'))assert.ok(fs.existsSync(path.join(__dirname,'..',m[1])),m[1]);}
  assert.match(read('stairs.css'),/prefers-reduced-motion/);assert.match(read('stairs.js'),/暂时不确定/);assert.match(read('stairs.js'),/不重复计数/);
});
