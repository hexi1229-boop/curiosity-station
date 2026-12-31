'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const M=require('../porthole-content'),C=require('../catalog');

test('a single math entry follows downlink and has a matching task count',()=>{
  const item=C.items.find(c=>c.id==='porthole');
  assert.equal(item.name,M.title);
  assert.equal(C.items[C.items.indexOf(item)-1].id,'downlink');
  assert.equal(item.tasks,M.tasks.length);
  assert.equal(item.tags[0],'奥数专项');
});

test('count illuminated millimetre strips at every slider position, including both equalities',()=>{
  for(const [w,end,peak,first,last,duration] of [[4,6,16,2,4,3],[8,8,32,4,4,5],[12,10,32,4,6,7]]){
    const readings=[],maxima=[];
    for(let tick=0;tick<=20*end;tick++){
      const f=M.frame(w,tick/20);
      const strips=Array.from({length:w*10},(_,i)=>tick-1-i).filter(i=>i>=0&&i<80);
      const area=4*strips.length/10;
      assert.ok(Math.abs(f.area-area)<1e-10);
      assert.equal(f.on,area>=12);
      assert.ok(Math.abs(f.front-f.back-w)<1e-10);
      assert.deepEqual([f.end,f.peak,f.rise,f.fall],[end,peak,first,last]);
      if(f.on)readings.push(f.t);
      if(area===peak)maxima.push(f.t);
    }
    assert.deepEqual([maxima[0],maxima.at(-1)],[first,last]);
    assert.equal(maxima.length,20*(last-first)+1);
    const f=M.frame(w,0);
    assert.deepEqual([readings[0],readings.at(-1)],[f.start,f.last]);
    assert.equal(readings.at(-1)-readings[0],duration);
    assert.equal((readings.length-1)/20,duration);
    assert.equal(M.frame(w,f.last+0.001).on,false);
    assert.equal(M.frame(w,f.start-0.001).on,false);
  }
});

test('parade duration counts intervals, not the inclusive number of observations',()=>{
  const photos=[];
  for(let t=0;t<=15;t++){
    const head=(12+18)*t/15,tail=head-18;
    if(tail<=0&&head>=12)photos.push(t);
  }
  assert.deepEqual(photos,[6,7,8,9]);
  assert.ok(M.judge(String(photos.at(-1)-photos[0])));
  for(const s of ['03','3.0秒','３ 秒','3 s','３．００ｓ'])assert.equal(M.judge(s),true,s);
  for(const s of ['4','15秒','2.5','3.000000000000000001'])assert.equal(M.judge(s),false,s);
  for(const s of ['','三秒','3分','3m','3米','3秒s','3s秒','3+0','3 0','3e0','３平方厘米'])assert.equal(M.judge(s),null,s);
});

test('the archive admits both widths, with identical records even at intermediate times',()=>{
  const histories=[];
  for(let w=0.5;w<20;w+=0.5){
    const span=20-w;
    const areas=Array.from({length:41},(_,n)=>{
      const x=n/2;
      return 3*(Math.min(x,span)-Math.max(x-w,0));
    });
    if(Math.max(...areas)===18)histories.push({span,areas});
  }
  assert.deepEqual(histories.map(h=>h.span),[14,6]);
  assert.deepEqual(histories[0].areas,histories[1].areas);
});

test('invalid checkpoint values cannot supply arbitrary graphics or routes',()=>{
  assert.deepEqual(M.restore({w:'12',step:'2',t:NaN}),{w:4,step:0,t:0});
  assert.deepEqual(M.restore({w:12,step:1,t:20}),{w:12,step:1,t:10});
  assert.deepEqual(M.restore({w:8,step:2,t:-9}),{w:8,step:2,t:0});
});
