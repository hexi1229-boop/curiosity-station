'use strict';
const assert=require('node:assert/strict'),test=require('node:test'),fs=require('node:fs'),path=require('node:path');
const {day,pick,attempt}=require('../olympiad');
const L=require('../stairs-content'),T=require('../yinghua-time'),catalog=require('../catalog');
const banks=['counting','numbers','motion'],cards=Object.assign({},...banks.map(k=>require('../olympiad-'+k)));
const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
const date=(d,h=12)=>new Date(2026,11,d,h).valueOf(),now=date(32);
function record(courseId,completedAt=date(31),om={}){
  return {courseId,completedAt,updatedAt:completedAt,checkpoint:{olympiad:om},records:[{done:!!completedAt,first:{correct:true}}]};
}
const due=(...history)=>pick(history,cards,now,0,T);

test('each olympiad course loads the right pair of distinct, independently checkable prompts',()=>{
  const ids=catalog.items.filter(c=>c.tags.includes('奥数专项')||c.tags.includes('奥数启蒙')).map(c=>c.id);
  assert.deepEqual(Object.keys(cards).sort(),ids.sort());
  const unique=new Set(),home=read('index.html');
  for(const group of banks){
    const file='olympiad-'+group+'.js';
    assert.ok(home.includes(file)&&home.indexOf(file)<home.indexOf('olympiad.js'));
    for(const [id,pair]of Object.entries(require('../olympiad-'+group))){
      const html=read(id+'.html');
      assert.equal(pair.length,2,id);
      assert.ok(html.includes('olympiad.css')&&html.includes(file)&&html.indexOf(file)<html.indexOf('olympiad.js'),id);
      for(const card of pair){
        for(const key of ['scene','hint','answer','why','bridge'])assert.ok(card[key]?.trim(),id+' '+key);
        assert.doesNotMatch(card.scene,/原课|用.{1,5}公式|提示|解法|本题考/);
        assert.ok(!card.scene.includes(card.answer)&&!card.scene.includes(card.hint),id);
        // A change of only the numbers does not make an independent prompt.
        unique.add(card.scene.replace(/[\d\s]/g,''));
      }
    }
  }
  assert.equal(unique.size,2*ids.length);
});
test('a five-cell bridge has six joint-safe layouts; historical unbroken layouts still have eight',()=>{
  const all=[];
  for(let mask=0;mask<16;mask++){
    const cuts=[0,...[1,2,3,4].filter(x=>mask&(1<<(x-1))),5];
    const bricks=cuts.slice(1).map((n,i)=>n-cuts[i]);
    if(bricks.every(n=>n<=2))all.push({bricks,legal:cuts.includes(2)});
  }
  for(const joint of [false,true]){
    const expected=all.filter(x=>!joint||x.legal).map(x=>x.bricks.join('')).sort();
    assert.equal(expected.length,joint?6:8);
    assert.deepEqual(L.bridgeRoutes(joint).map(x=>x.join('')).sort(),expected);
  }
  assert.equal(L.crossesJoint([1,2]),true);
  assert.equal(L.crossesJoint([2,2]),false);
});
test('a local date change works across New Year; no same-day reminders, idle-page scheduling or backlogs',()=>{
  const s=record('stairs',date(31,23));
  assert.equal(pick([s],cards,date(31,23)+60000,0,T),null);
  assert.equal(pick([s],cards,date(32,0),0,T),s);
  assert.equal(pick([s],cards,now,day(now),T),null);
  assert.equal(due(record('stairs',0,{now:{hint:true,text:'草稿'}})),null);
  assert.equal(due(record('stairs',date(28))),null);
  assert.equal(due(record('stairs',date(33))),null);
  assert.equal(due(record('circle')),null);
  const independent=record('stairs',0,{now:{shown:date(31)}});
  assert.equal(due(independent),independent);
  assert.equal(due(record('stairs',date(29),{now:{shown:now}})),null);
});
test('only the current session competes; one review for the day even with multiple completed courses',()=>{
  const a=record('stairs'),b=record('cycle',date(30)),retry=record('stairs',0);
  retry.updatedAt=now;
  assert.equal(due(b,a),a);assert.equal(due(a,b,retry),b);
  for(const reason of [{hint:true},{self:'unsure'},{route:'read'}]){
    b.checkpoint.olympiad.now=reason;
    assert.equal(due(b,a),b);
  }
  b.checkpoint.olympiad.now={};
  b.records[0].first.correct=false;
  assert.equal(due(a,b),b);
  b.checkpoint.olympiad.later={shown:date(32,3)};
  assert.equal(due(b,a),null);
  assert.equal(pick([b,a],cards,date(33),0,T),a);
  assert.equal(pick([b],cards,date(33),0,T),null);
});
test('timed rehearsal stays sealed through every break and abandoned run',()=>{
  const entry=record('yinghua');
  assert.equal(due(entry),null);
  const run={start:date(31,8),split:true,offset:0,flags:[],marks:Array(24).fill(0)};
  entry.checkpoint.timed=run;
  assert.equal(due(entry),null);
  run.offset=8;assert.equal(due(entry),null);
  run.offset=16;assert.equal(due(entry),entry);
  run.stopped=date(31,9);assert.equal(due(entry),null);
  delete run.stopped;run.start=now-100;assert.equal(due(entry),null);
});
test('ignore foreign optional fields from backups, never infer a grade or a self-rating',()=>{
  const s=record('balance',0,{now:{shown:'today',text:{},self:'pass',route:'parse',hint:1}});
  assert.deepEqual(attempt(s,'now'),{shown:0,scene:'',beforeHint:'',text:'',hint:false,self:'',route:''});
  assert.equal(due(s),null);
});
