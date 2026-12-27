'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const cards=require('../math-quantities.js');
const asset=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');

test('four existing practices add only a later card; discount has a pair and preserves other subjects',()=>{
  const existing={stairs:['old']},window={OlympiadCards:existing};
  vm.runInNewContext(asset('math-quantities.js'),{window});
  assert.equal(window.OlympiadCards,existing);
  assert.deepEqual(JSON.parse(JSON.stringify(existing)),{stairs:['old'],...cards});
  assert.deepEqual(Object.keys(cards).sort(),['discount','repair-math-01','repair-math-transfer-01','repair-work-01','repair-work-02']);
  const files=new Set();
  for(const [id,pair] of Object.entries(cards)){
    assert.equal(pair.length,2);
    if(id==='discount')assert.ok(pair[0]);
    else assert.equal(pair[0],null);
    assert.ok(pair[1]);
    for(const card of pair.filter(Boolean)){
      for(const key of ['scene','hint','answer','why','bridge'])assert.ok(card[key].trim(),id+' '+key);
      const file=card.sketch||card.figure;
      assert.ok(card.sketch?card.alt.trim():card.caption.trim());
      assert.match(file,/^assets\/mq-[a-z]+\.svg$/);
      assert.match(asset(file),/<title>.+<\/title>/);
      assert.doesNotMatch(asset(file),/<script|href="(?!#)/);
      files.add(file);
    }
  }
  assert.equal(files.size,6);
});

test('film: simulate cuts in seconds, measuring each cut against the footage still there',()=>{
  const q=cards['repair-math-01'][1];
  const matches=[];
  for(let length=1;length<=3600;length++){
    let clip=length;
    clip-=clip/4;
    clip-=clip/3;
    if(clip+120===17*60)matches.push(length);
  }
  assert.deepEqual(matches,[1800]);
  assert.equal(parseInt(q.answer.match(/\d+/)[0],10)*60,matches[0]);
  assert.match(asset(q.figure),/留下 15 分钟/);
});

test('print logs: only one pair of whole-sheet rates fits both orders; 160 needs longer than five minutes',()=>{
  const q=cards['repair-math-transfer-01'][1];
  const rates=[];
  for(let a=1;a<=180;a++)for(let b=1;b<=400;b++){
    if(3*a*3===180&&4*(a+b)*2===400)rates.push([a,b]);
  }
  assert.deepEqual(rates,[[20,30]]);
  const printed=5*rates[0][1];
  assert.ok(printed<160);
  assert.equal(q.answer,`不够。乙机能印 ${printed} 张，还差 ${160-printed} 张。`);
  for(const item of ['180 张','3 分钟','1/3','400 张','4 分钟','1/2']){
    assert.ok(asset(q.sketch).includes(item)&&q.alt.includes(item));
  }
  assert.doesNotMatch(asset(q.sketch)+q.alt,/150 张|每分钟|不够/);
});

test('packing: even the earliest finish on B comes after the latest possible finish on A',()=>{
  const q=cards['repair-work-01'][1];
  const latestA=24/5,earliestB=36/(3+2);
  assert.ok(earliestB>latestA); // Holds even if a switch takes no time and partial minutes are allowed.
  assert.equal(6*5-24,6);
  assert.equal(36-6*(3+2),6);
  assert.match(q.answer,/^不能/);
  const svg=asset(q.figure);
  assert.match(svg,/多 6/);
  assert.match(svg,/缺 6/);
});

test('stage: solve each side independently, then replay the complete schedule second by second',()=>{
  const q=cards['repair-work-02'][1];
  const onA=(42-10*3)/2,onB=(46-10*4)/2;
  assert.deepEqual([onA,onB],[6,3]);
  let a=0,b=0;
  const delay=10-onA-onB;
  for(let s=0;s<600;s++){
    // Units of one sixtieth of a metre keep the simulation exact.
    a+=3+(s>=delay*60&&s<420?2:0);
    b+=4+(s>=420?2:0);
    if(s<599)assert.ok(a<42*60&&b<46*60);
  }
  assert.deepEqual([a/60,b/60],[42,46]);
  assert.equal(q.answer,`丙晚开工 ${delay} 分钟。`);
  const svg=asset(q.figure);
  assert.match(svg,/帮甲铺 12 米/);
  assert.match(svg,/帮乙铺 6 米/);
});

test('offers: compare savings at the threshold; incorrectly discounting shipping flips the decision',()=>{
  const q=cards.discount[0];
  const savingA=180/5-15,savingB=180>=180?22:0;
  assert.ok(savingB>savingA);
  assert.equal(q.answer,`选乙店，少付 ${savingB-savingA} 元。`);
  assert.ok((180+15)*4/5<180-savingB);
  for(const item of ['八折','15 元','满 180 元减 22 元','包邮']){
    assert.ok(asset(q.sketch).includes(item)&&q.alt.includes(item));
  }
  assert.doesNotMatch(asset(q.sketch)+q.alt,/158|159|省钱/);
});

test('projection: exactly invert two successive relative changes on any positive width',()=>{
  const q=cards.discount[1];
  assert.equal((100+25)*(100-20),100*100);
  for(const w of [4,7,80,123,1536]){
    const enlarged=w+w/4;
    assert.equal(enlarged-enlarged/5,w);
    assert.notEqual(enlarged-w/5,w);
  }
  assert.match(q.answer,/恢复原宽/);
  assert.match(asset(q.figure),/4 格 → 5 格 → 4 格/);
});
