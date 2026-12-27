'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {pick,day}=require('../olympiad'),L=require('../repair-content');
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
const old=require('../olympiad-counting');
const yesterday=new Date(2026,11,28,15).valueOf(),now=new Date(2026,11,29,10).valueOf();
const cards={...old,repair:[null,{}],'repair-direction-01':[null,{}],equation:[null,{}]};
function session(id){return {courseId:id,updatedAt:yesterday,completedAt:yesterday,records:[{done:true,first:{correct:true}}],checkpoint:{}};}
test('one slot across math and olympiad, including individual math practices in the mixed hub',()=>{
  const mixed=session('repair'),stairs=session('stairs'),direction=session('repair-direction-01');
  mixed.records.push({done:false});delete mixed.completedAt;
  mixed.records[0].first.correct=false;
  assert.equal(pick([mixed],cards,now),null);
  mixed.checkpoint.mathVisit={at:yesterday,index:0};
  assert.equal(pick([mixed,stairs],cards,now),mixed);
  assert.equal(pick([mixed,stairs],cards,now,day(now)),null);
  stairs.checkpoint.olympiad={later:{shown:now}};
  assert.equal(pick([mixed,stairs],cards,now),null);
  mixed.checkpoint.mathVisit.index=1;
  assert.equal(pick([mixed],cards,now),null);
  direction.records.push({done:false});delete direction.completedAt;
  direction.checkpoint.mathVisit={at:yesterday,index:0};
  assert.equal(pick([direction],cards,now),direction);
  const algebra=session('equation');
  algebra.checkpoint.mathVisit={at:yesterday,index:0};algebra.records.push({done:false});
  assert.equal(pick([algebra],cards,now),null);
});
test('every minute of the greenhouse route conserves water, including both changes',()=>{
  for(let t=0;t<=8;t++){
    const m=L.tankSnapshot(t);
    let a=0,b=0;
    for(let i=0;i<t;i++){a+=3+(i>=3&&i<6?4:0);b+=5+(i>=6?4:0);}
    assert.deepEqual([m.a,m.b],[a,b]);assert.ok(a<=36&&b<=48);
    assert.equal(a+b,8*t+4*Math.max(0,t-3));
    assert.equal(m.flow,t===8?0:t<3?8:12);
  }
  for(const bad of [-1,2.5,9,'5'])assert.throws(()=>L.tankSnapshot(bad));
});
test('changing the comparison base, not the amount originally charged, accounts for the four-unit difference',()=>{
  for(const [base,used,left,ratio]of [[30,12,18,'9/20'],[40,16,14,'7/20']]){
    const m=L.batterySnapshot(base);
    assert.deepEqual([m.used,m.left,m.ratio],[used,left,ratio]);
    assert.equal(m.left+10+m.used,40);
    const [a,b]=m.ratio.split('/').map(Number);assert.equal(b*m.left,40*a);
  }
  assert.throws(()=>L.batterySnapshot(20));
});

const collections=['records','geometry','quantities','reasoning'].map(b=>['math-'+b,require('../math-'+b)]);
const all=Object.assign({},...collections.map(([,bank])=>bank));
test('every ordinary math path has one review, no extra lesson, and working offline references',()=>{
  const catalog=require('../catalog').items,urls=new Map(require('../learning-feedback').courses.map(([id,,url])=>[id,url]));
  const scope=catalog.filter(c=>c.subject==='数学'&&!c.tags.some(tag=>tag.includes('奥数'))).map(c=>c.id);
  const rounds=L.rounds.filter(r=>r.id!=='repair-words').map(r=>r.id);
  assert.deepEqual(Object.keys(all).sort(),[...scope,...rounds].sort());
  assert.equal(Object.values(all).filter(([q])=>q).length,7);
  const home=read('index.html'),sw=read('sw.js'),scenes=new Set();
  function ordered(page,bank){
    const f=page.indexOf('src="learning-feedback.js"'),b=page.indexOf('src="'+bank+'.js"');
    assert.ok(f>=0&&f<b&&b<page.indexOf('src="olympiad.js"')&&page.includes('href="olympiad.css"'),bank);
  }
  for(const [bank,data]of collections){
    ordered(home,bank);assert.ok(sw.includes("'"+bank+".js'"));
    for(const [id,pair]of Object.entries(data)){
      ordered(read(urls.get(id).split('?')[0]),bank);
      assert.equal(pair.length,2);assert.ok(pair[1]);
      for(const q of pair.filter(Boolean)){
        for(const key of ['scene','answer','why','bridge','hint'])assert.ok(q[key].trim(),id+' '+key);
        assert.ok(!scenes.has(q.scene));scenes.add(q.scene);
        if(q.sketch)assert.deepEqual(q.size,read(q.sketch).match(/viewBox="0 0 (\d+) (\d+)"/).slice(1).map(Number));
        for(const [src,alt]of [[q.sketch,q.alt],[q.figure,q.caption]])if(src){
          assert.ok(alt&&sw.includes("'"+src+"'"),id);assert.match(read(src),/<svg/);
        }
      }
    }
  }
});
test('distance records impose only a lower bound; other readings distinguish totals, ratios and bases',()=>{
  const records=all.journey;
  const distances=[[100,300,100],[100,400,300,100]].map(xs=>xs.slice(1).reduce((sum,x,i)=>sum+Math.abs(x-xs[i]),0));
  assert.deepEqual(distances,[400,600]);
  assert.ok(records[0].answer.includes('至少走了 '+distances[0])&&records[0].why.includes(String(distances[1])));
  assert.ok(records[1].answer.includes(String(1200-850)));
  assert.notEqual(850-1200/2,1200-850);
  for(const d of [3,6,12,48])assert.ok(all.weighted[1].answer.includes(String(2*d/(d/12+d/6))));
  for(const ratio of [4/20,8/50])assert.ok(all.charts[1].answer.includes(ratio*100+'%'));
  assert.ok(all.repair[1].answer.includes(String(45*5/3-60)));
});
test('carry over equivalent wording only, never reinterpret a changed scenario',()=>{
  let n=0;
  for(const r of L.rounds){
    const records=r.questions.map(q=>{const v=q.previous||q;if(q.previous)n++;return {title:v.title,context:[q.context,q.source,v.task].filter(Boolean).join(' '),done:true};});
    assert.deepEqual(L.carryRecords(records,r.questions),records);
    records[0].context+=' 新条件';
    assert.equal(L.carryRecords(records,r.questions)[0],null);
  }
  assert.equal(n,4);
});
