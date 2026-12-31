'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const cards=require('../olympiad-motion.js');
const range=n=>Array.from({length:n},(_,i)=>i);
const area=([ax,ay],[bx,by],[cx,cy])=>Math.abs((bx-ax)*(cy-ay)-(cx-ax)*(by-ay))/2;

test('ten courses each have a distinct first attempt and next-day situation',()=>{
  assert.deepEqual(Object.keys(cards).sort(),['arearatio','catchup','clockhands','courtyard','downlink','meetagain','porthole','shore','tunnel','yinghua']);
  for(const pair of Object.values(cards)){
    assert.equal(pair.length,2);
    assert.notEqual(pair[0].scene,pair[1].scene);
    for(const q of pair)for(const key of ['scene','hint','answer','why'])assert.ok(q[key].trim());
  }
});

test('flags and postcards: signed coordinates also work when the altitude misses the cut base',()=>{
  for(const x of [-12,2,14]){
    const A=[x,12],B=[0,0],C=[14,0];
    const d=range(15).find(k=>area(A,[k,0],C)-area(A,B,[k,0])===12);
    assert.equal(area(A,B,C),84);
    assert.equal((14-d)/d,4/3);
  }
  assert.match(cards.arearatio[0].answer,/DC.*4\/3/);
  for(const h of [2,9,19])for(const x of [0,7,15]){
    const cuts=range(16).filter(length=>3*area([x,h],[0,0],[length,0])===15*h);
    assert.deepEqual(cuts,[10]);
  }
  assert.match(cards.arearatio[1].answer,/10 厘米/);
});

test('at the gate and in subtitles, stop the correct moving object',()=>{
  let front=36,back=0;
  while(front<56){front+=2;back+=5;assert.ok(front>back);}
  assert.equal(cards.catchup[0].answer,`后车还差 ${56-back} 米到终点。`);
  let video=60,sub=36,t=0;
  while(sub<video&&t<60){if(t<30)video++;sub+=1.5;t++;}
  assert.equal(sub,video);
  assert.equal(cards.catchup[1].answer,`暂停 ${t-30} 秒。`);
});

test('track both positions through repeated meetings and the one-time turn',()=>{
  const meetings=range(241).filter(t=>t>0&&3*t%240===(240-t)%240);
  assert.deepEqual(meetings,[60,120,180,240]);
  assert.equal(cards.meetagain[0].answer,`第 ${meetings.findIndex(t=>t%240===0)+1} 次。`);
  let r=0,b=0,step=-3;
  const hits=[];
  for(let t=1;t<=130;t++){
    r=(r+5)%200;b=(b+step+200)%200;
    if(r===b){hits.push(t);step=3;}
  }
  assert.deepEqual(hits,[25,125]);
  assert.equal(cards.meetagain[1].answer,`第 ${hits[1]} 秒。`);
});

test('two diagonal area partitions and a rectangular counterexample use different constraints',()=>{
  const A=[-2,0],B=[0,-10],C=[3,0],O=[0,0];
  for(const offset of [-3,0,2]){
    const tilt=([x,y])=>[x+offset*y,y];
    const [a,b,c,d]=[A,B,C,[0,8]].map(tilt);
    assert.deepEqual([area(a,O,b),area(b,O,c),area(a,b,c)+area(a,c,d)],[10,15,45]);
    assert.equal(cards.courtyard[0].answer,`${area(a,b,d)} 平方米。`);
  }
  const listed=[9,13,18,20];
  assert.notEqual(listed[0]+listed[2],listed[1]+listed[3]);
  assert.equal(cards.courtyard[1].answer,'不可能。');
});

test('shortest paths attain the direct or reflected distance, including after both camps move',()=>{
  function crossing(width,a,b){
    const length=x=>Math.hypot(x,a)+Math.hypot(width-x,b);
    const lower=Math.hypot(width,a+b);
    const best=range(10*width+1).map(n=>n/10).filter(x=>Math.abs(length(x)-lower)<1e-9);
    assert.equal(best.length,1);
    return best[0];
  }
  assert.equal(cards.shore[0].answer,`${crossing(12,2,6)} 米。`);
  const before=crossing(15,2,4),after=crossing(15,4,6);
  assert.ok(after>before);
  assert.equal(cards.shore[1].answer,`不在原处，向第二营地的垂足移了 ${after-before} 米。`);
});

test('clock positions agree at only one minute; track the next perpendicular light pair in tenths',()=>{
  const minutes=range(60).filter(m=>150+m/2===165);
  assert.deepEqual(minutes,[30]);
  assert.equal(cards.clockhands[0].answer,`不会。时针在正中间时，分针应指着 ${minutes[0]/5}。`);
  const dt=range(100).find(i=>{const tick=200+i;return (7*tick-(-5*tick))%1800===900;});
  assert.equal(cards.clockhands[1].answer,`还要等 ${dt/10} 秒。`);
});

test('count intervals when the whole box fits or both detectors are covered',()=>{
  const inZone=range(120).filter(i=>{const front=20*(i+0.5)/10;return front-90>=0&&front<=150;});
  assert.equal(cards.tunnel[0].answer,`${inZone.length/10} 秒。`);
  const overlap=range(60).filter(i=>{const front=4*(i+0.5)/10;return front>=8&&front-12<=0;});
  assert.equal(cards.tunnel[1].answer,`会，同时亮 ${overlap.length/10} 秒。`);
});

test('porthole: scan the sensor in both orientations and track both trains independently',()=>{
  const [swipe,photo]=cards.porthole;
  // All edge crossings lie on integer steps. Between them the overlap changes linearly.
  const peaks=[[6,4],[4,6]].map(([length,width])=>{
    const across=Math.min(1.5,width/2)-Math.max(-1.5,-width/2);
    const areas=range(8+length+1).map(front=>
      across*(Math.min(8,front)-Math.max(0,front-length)));
    return Math.max(...areas);
  });
  assert.deepEqual(peaks,[18,12]);
  const eligible=[6,4].filter((_,i)=>peaks[i]>=15);
  assert.deepEqual(eligible,[6]);
  assert.equal(swipe.answer,`让 ${eligible[0]} 厘米的边平行于移动方向。`);
  // Train noses meet at x=0. Between consecutive endpoint crossings the overlap is linear.
  const overlap=t=>Math.min(2*t,20-3*t)-Math.max(2*t-30,-3*t);
  const shots=range(11).filter(t=>overlap(t)===10);
  assert.deepEqual(shots,[2,8]);
  assert.equal(photo.answer,`相隔 ${shots[1]-shots[0]} 秒。`);
});

test('exhaust schedules including interleaved pours and removals or either mixing order',()=>{
  function finish(time,left,ready){
    if(!left&&!ready.length)return time;
    const ends=[];
    if(left)ends.push(finish(time+2,left-1,[...ready,time+7]));
    if(ready.length)ends.push(finish(Math.max(time,ready[0])+1,left,ready.slice(1)));
    return Math.min(...ends);
  }
  assert.equal(cards.downlink[0].answer,`${finish(0,3,[])} 分钟。`);
  const fits=[];
  for(const first of ['片头','片尾']){
    const ready={片头:first==='片头'?4:6,片尾:first==='片尾'?2:6};
    if(Math.max(ready.片头+3,ready.片尾)+5<=10||Math.max(ready.片尾+5,ready.片头)+3<=10)fits.push(first);
  }
  assert.deepEqual(fits,['片尾']);
  assert.equal(cards.downlink[1].answer,`必须先录${fits[0]}。`);
});

test('mixed review: enumerate loads; compare every matching pair of scores through 20 shots',()=>{
  const weights=[11,11,11,11,8,8];
  const possible=n=>range(n**weights.length).some(code=>{
    const loads=Array(n).fill(0);
    return weights.every(w=>{const slot=code%n;code=Math.floor(code/n);return (loads[slot]+=w)<=20;});
  });
  assert.equal(cards.yinghua[0].answer,`最少 ${[1,2,3,4].find(possible)} 趟。`);
  const gaps=new Set();
  for(let red=3;red<=20;red++)for(let r3=0;r3<=red;r3++)for(let b3=0;b3<=red-3;b3++){
    if(2*(red-3-b3)+3*b3===2*(red-r3)+3*r3+1)gaps.add(b3-r3);
  }
  assert.deepEqual([...gaps],[7]);
  assert.equal(cards.yinghua[1].answer,`多 ${[...gaps][0]} 个。`);
});
