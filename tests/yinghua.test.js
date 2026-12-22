'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const Q=require('../yinghua-content'), T=require('../yinghua'), C=require('../catalog');
const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>i+a);
const run={start:1600000000123,offset:0,split:false,flags:[],marks:Array(24).fill(0)};
const at=(ms,r=run)=>T.position(r,r.start+ms);

test('Each deadline has a single owner and only 120 minutes unlock the review',()=>{
  assert.ok(T.valid(run));
  assert.equal(T.duration,300000);
  for(let i=0;i<24;i++){
    assert.deepEqual(at(i*300000),{phase:'running',index:i,seconds:300});
    assert.deepEqual(at((i+1)*300000-1),{phase:'running',index:i,seconds:1});
  }
  for (const ms of [7200000,86400000]) assert.deepEqual(at(ms),{phase:'review',index:24});
});
test('Breaks survive long absences and partial records cannot skip ahead',()=>{
  for(const offset of [0,8,16]){
    const r={...run,split:true,offset};
    assert.ok(T.valid(r));
    assert.equal(at(0,r).index,offset);
    assert.equal(at(2399999,r).phase,'running');
    for (const ms of [2400000,86400000]) assert.deepEqual(at(ms,r),{phase:offset===16?'review':'break',index:offset+8});
  }
  for(const change of [{marks:[]},{offset:8},{split:true,offset:21},{flags:[24]},{start:NaN}]){
    assert.ok(!T.valid({...run,...change}));
  }
});
test('One timed entry with unique paper questions and independent transfer tasks',()=>{
  assert.equal(Q.length,24);
  assert.equal(new Set(Q.flatMap(q=>[q.text,q.variant])).size,48);
  const [entry]=C.items.filter(c=>c.id==='yinghua');
  assert.deepEqual([entry.name,entry.tasks,entry.format],[T.title,T.rounds.length,'timed']);
  assert.equal(Q.filter(q=>q.figure).length,7);
  for(const q of Q){
    for (const key of ['text','ask','topic','answer','variant','solution']) assert.ok(q[key].trim());
    assert.ok(q.steps.length>=3 && q.steps.every(s=>s.length>=15),q.topic);
    assert.doesNotMatch(q.text+q.ask,/提示|思路|解法|答案是|【|解题|考点/);
    if(q.link) assert.ok(C.items.some(c=>c.id===q.link),q.link);
  }
});

// Check the displayed results against computations independent of the written steps.
function verify(n,result,transfer){
  const q=Q[n-1];
  assert.equal(q.answer,result);
  for(const x of transfer) assert.ok(q.solution.includes(String(x)),`#${n} variant lacks ${x}`);
}
function orders(pool,n){
  if(!n)return [[]];
  return pool.flatMap(x=>orders(pool.filter(y=>x!==y),n-1).map(rest=>[x,...rest]));
}
test('01–04 allocations, paint, numbers, time and distance',()=>{
  const tickets=range(1,500).filter(n=>n%8===0 && n*5/8*3/5-12===78);
  assert.deepEqual(tickets,[240]);
  const morning=tickets[0]*3/8, evening=tickets[0]-morning-78;
  const water=range(1,2000).filter(n=>n*3/4*2/3+120===n*2/3);
  assert.equal(water.length,1);
  verify(1,`${tickets[0]} 张。上午多发 ${morning-evening} 张。`,water);
  const area=2*1.5*(7.5*4+4.5*4-3);
  verify(2,`${Math.ceil(area/8)} 桶`,['1∶'+Math.sqrt(600*10000/(6*4))]);
  const ids=range(5000,5999).filter(n=>Math.floor(n/10)%10===3 && n%36===0);
  const codes=orders([0,2,4,7],3).filter(a=>a[0] && Number(a.join(''))%6===0);
  verify(3,ids.join('、'),[codes.length+' 个']);
  let distance=0,gap=890,t=0;
  while(gap>0){
    if(t!==4){distance+=90;gap-=90;}
    if(t>=2)gap-=70;
    t++;
  }
  assert.equal(gap,0);
  let cups=0,m=0;
  while(cups<840){cups+=m>=20 && m<25?8:20;m++;}
  verify(4,`09:0${t}，距营地 ${distance} 米。`,[m+' 分钟']);
});
test('05–08 geometry, truth conditions, costs and forbidden routes',()=>{
  const det=(x,y,u,v)=>Math.abs(x*v-y*u)/2;
  verify(5,`${det(6,-10,14,-6)} 平方米`,['1/'+144/(2*det(6,6,6,-6)),'比例不变']);
  const boxes=range(1,4).map(n=>[n,[n<=2,n!==2,n===3,n===4].map((b,i)=>b?'甲乙丙丁'[i]:'').join('')]).filter(x=>x[1].length===1);
  assert.equal(boxes.length,1);
  const ranks=orders(['冬','夏','秋'],3).filter(a=>[a[0]==='冬',a[0]!=='冬',a[1]==='秋'].filter(Boolean).length===2);
  assert.deepEqual(ranks.map(a=>a.join('')).sort(),['冬秋夏','夏秋冬'].sort());
  verify(6,`${boxes[0][0]} 号箱，${boxes[0][1]}说了真话。`,['第一名不能确定']);
  const cost=[19800,198*85,20400-4000,204*85];
  assert.equal(cost.indexOf(Math.min(...cost)),2);
  verify(7,`北店买两件，付 ${cost[2]/100} 元，少付 ${((Math.min(...cost.slice(0,2))-cost[2])/100).toFixed(2)} 元。`,
    [range(1,20).find(x=>8*x>18+5*x)+' 件']);
  const paths=(x,y)=>x===4&&y===3?1:
    (x<4&&!(x===2&&y===1)?paths(x+1,y):0)+(y<3?paths(x,y+1):0);
  const dots=range(0,63).map(x=>x.toString(2).padStart(6,'0')).filter(s=>!s.startsWith('11')&&s.split('1').length===4);
  verify(8,paths(0,0)+' 条',[dots.length+' 种']);
});
test('09–12 work, clock hands, concentration and the two circular segments',()=>{
  const mins=range(0,720).find(m=>3*m+2*Math.min(240,m)>=36*60);
  assert.ok(mins>540);
  verify(9,`不能。${9+Math.floor(mins/60)} 时 ${mins%60} 分完成。`,[Math.round((1-4/10)/(1/6-1/10))+' 小时']);
  // In 1/11-minute ticks, measure angles in 1/22 of a degree.
  const ticks=range(0,660).find(k=>Math.abs(216*22+k-(72*22+12*k))===90*22);
  verify(10,`${ticks}/11 分钟，即 ${Math.floor(ticks/11)} 又 ${ticks%11}/11 分钟。`,[180/(8+4)+' 秒']);
  const sugar=600*0.25*(600-200)/600*(600-150)/600;
  verify(11,`${sugar} 克，${sugar/6}%。`,[range(0,120).find(n=>2*(48+n)===120+n)+' 人']);
  verify(12,`${2*12**2/4}π − ${2*(12**2/2)} 平方厘米`,[58+60+5-8*12+' 平方米']);
});

test('13–16 role permutations, travel, exact integer products, displaced volume',()=>{
  const roles=orders(range(1,5),3);
  const teams=roles.filter(r=>r.includes(1)!==r.includes(2)&&r[0]!==3);
  const books=new Set(roles.filter(r=>r.includes(1)===r.includes(2)).map(r=>r.slice().sort().join('')));
  verify(13,teams.length+' 种',[books.size+' 种']);
  const hours=(165-15)/60;
  const km=range(1,50).find(k=>k/8+k/12===hours);
  verify(14,`单程 ${km} 千米，平均每小时 ${2*km/hours} 千米。`,[(8*45+12*45)/90+' 千米/时']);
  const cards=range(1,60).filter(n=>![15,20,30].includes(n));
  const product=a=>a.reduce((p,x)=>p*BigInt(x),1n);
  const zeros=n=>String(n).match(/0*$/)[0].length;
  const p=product(cards),z=zeros(p);
  const choices=cards.filter(x=>zeros(p/BigInt(x))===z-2);
  assert.ok(range(1,25).every(n=>zeros(product(range(1,n)))!==5));
  verify(15,`${z} 个。再抽 ${choices.join(' 或 ')}。`,['直接变为 6 个','做不到']);
  const depth=h=>range(12,40).find(y=>y*600-Math.min(y,h)*150===7200);
  verify(16,`上升 ${depth(25)-12} 厘米，露出 ${25-depth(25)} 厘米。`,[depth(8)-12+' 厘米']);
});
test('17–20 ratios, remainders, changing rates and angle sums',()=>{
  const k=range(4,100).find(n=>(4*n-12)*3===(5*n+6)*2);
  const books=range(1,100).find(x=>x*5-12===x*3+12);
  verify(17,`周五共 ${9*k} 千米。周六相差 ${5*k+6-(4*k-12)} 千米。`,[8*books+' 本']);
  const badges=range(90,180).filter(n=>n%5===3 && n%7===5 && n%3===0);
  assert.equal(badges.length,1);
  // All three periods repeat after 120 minutes.
  const times=range(1,120).filter(m=>m%6===0 && m%8===0);
  assert.ok(times.every(m=>m%60!==58));
  verify(18,badges[0]+' 枚',[times[0]+' 分钟','不会']);
  const pump=range(1,50).find(v=>24+4*(v-6)===84);
  const fill=range(0,50).find(t=>60+t*pump===144);
  verify(19,`每分钟进水 ${pump} 升。第 ${8+fill} 分钟末达到 144 升。`,
    [range(1,10).find(s=>48+10*(15/5-s)===28)+' 人']);
  const angles=new Set(range(1,115).map(b=>180-b/2-(116-b)/2));
  assert.equal(angles.size,1);
  const u=range(1,19).find(x=>180-9*x/2===126);
  verify(20,[...angles][0]+'°',[180-9*u+'°',4*u+'°',5*u+'°']);
});
test('21–22 Train crossings and all 729 possible tournament results',()=>{
  const fast=range(1,1000).find(l=>(l+270)*36===(l+630)*20);
  const freight=10*((fast+270)/20+63/3.6)-fast;
  verify(21,`快车长 ${fast} 米，货车长 ${freight} 米。`,[20-150/10+' 米']);
  const matches=[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]],solutions=[];
  for(let n=0;n<3**6;n++){
    const result=n.toString(3).padStart(6,'0'),score=[0,0,0,0];
    matches.forEach(([a,b],i)=>{
      if(result[i]==='0'){score[a]++;score[b]++;}
      else score[result[i]==='1'?a:b]+=3;
    });
    if(score.join(',')==='7,4,3,2')solutions.push(result);
  }
  assert.deepEqual(solutions,['110101']);
  const draws=(5*4/2)*3-27;
  assert.ok(draws*2<5*2);
  verify(22,'山队与云队、海队与云队打平。风队战胜云队。',[draws+' 场平局','矛盾']);
});
test('23–24 Triangle areas and tight upper/lower bounds for two guarantees',()=>{
  // Scale the drawing to BC=20, A=(12,12), E one quarter of the way from D to A.
  const area=(x,y,u,v)=>Math.abs(x*v-u*y)/2;
  assert.equal(area(12,12,9,3),36);
  assert.equal(area(-12,0,-11,3),18);
  for(let i=1;i<100;i++){
    const x=800+4*i,y=12*i;
    assert.equal(3*area(1200,1200,x,y),2*area(-800,1200,x-2000,y));
  }
  verify(23,`绿色部分 ${area(-8,12,-11,3)} 平方分米，整块 ${area(12,12,20,0)} 平方分米。`,['2∶3']);
  function bound(n,key,success,example){
    const all=range(1,n);
    for(const a of all)for(const b of all)if(a<b && key(a)===key(b))assert.ok(success(a,b));
    const count=new Set(all.map(key)).size;
    assert.equal(example.length,count);
    assert.ok(example.every(a=>example.every(b=>a>=b||!success(a,b))));
    return count+1;
  }
  const main=bound(30,x=>{while(x%2===0)x/=2;return x;},(a,b)=>b%a===0,range(16,30));
  const variant=bound(24,x=>x%6,(a,b)=>(b-a)%6===0,range(1,6));
  verify(24,main+' 张',['最少 '+variant+' 个']);
});

test('A review does not masquerade as work, including an expired closed tab',()=>{
  const exam = {checkpoint:{timed:run},records:T.rounds.map(()=>({done:false}))};
  assert.match(T.progress(exam,run.start+7200000),/计时结束.*已核对 0.*独立做对 0/);
  assert.match(T.progress(exam,run.start+601000),/第 3 题/);
  assert.match(T.progress({checkpoint:{timed:{...run,split:true}}},run.start+7200000),/休息/);
});
test('All 24 diagrams have two different views. Transfer tasks stand alone.',()=>{
  const guide=require('../yinghua-guides');
  const prompts=new Set();
  for(let i=0;i<24;i++){
    const a=guide.frame(i,0), b=guide.frame(i,1);
    assert.notEqual(a.svg,b.svg);
    assert.ok(a.prompt.endsWith('？') && a.note && b.note);
    prompts.add(a.prompt);
    const variant=guide.variant(i,Q[i]);
    assert.doesNotMatch(variant.text,/仍从原来|沿用|同样底面|另一张图|条件相同|仍是三角形/);
    if(i===22)assert.ok(variant.svg && !/36|54|>12<|>18</.test(variant.svg.replace(/<[^>]*>/g,'')));
  }
  assert.equal(prompts.size,24);
});
test('Shuffled practice is a full restorable permutation. Old flags and marks still work.',()=>{
  for(let j=0;j<30;j++){
    const study=T.studyFor({...run,flags:[8,9]});
    assert.ok(T.deckValid(study));
    assert.equal(study.q,8);
    assert.ok(study.order.every((n,i)=>n!==i));
    assert.deepEqual(T.studyFor({...run,study}),study);
    assert.equal(T.deckValid({...study,order:Array(24).fill(2)}),false);
    assert.equal(T.deckValid({...study,cursor:24}),false);
    assert.equal(T.deckValid({...study,results:Array(24).fill('invalid')}),false);
  }
});
