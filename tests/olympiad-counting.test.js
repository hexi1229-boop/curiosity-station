'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const cards=require('../olympiad-counting.js');
const range=n=>Array.from({length:n},(_,i)=>i+1);
const picks=(a,n)=>n===0?[[]]:a.flatMap((x,i)=>picks(a.slice(i+1),n-1).map(rest=>[x,...rest]));
const count=(id,i,n)=>assert.equal(Number.parseInt(cards[id][i].answer,10),n,id+' '+i);

test('stairs: enumerate all rhythms and labelled rings, including the wraparound edge',()=>{
  const beats=(sum=0)=>sum===7?1:sum>7?0:beats(sum+1)+beats(sum+3);
  count('stairs',0,beats());
  const legal=Array.from({length:16},(_,i)=>i).filter(n=>!(n&n<<1)&&!((n&1)&&(n&8)));
  count('stairs',1,legal.length);
});

test('balance: check all continuous first scans and both predetermined weighings',()=>{
  const valid=[];
  for(let a=1;a<=9;a++)for(let b=a;b<=9;b++){
    const groups=[[],[],[]];
    for(const k of range(9))groups[k<a?0:k>b?2:1].push(k);
    if(groups.every(g=>g.length<=3))valid.push([a,b]);
  }
  assert.deepEqual(valid,[[4,6]]);
  assert.match(cards.balance[0].answer,/4 到 6/);
  const outcome=(k,left,right)=>left.includes(k)?'L':right.includes(k)?'R':'=';
  const traces=range(6).map(k=>outcome(k,[1,2,3],[4,5,6])+outcome(k,[1,4],[2,5]));
  assert.equal(new Set(traces).size,6);
  assert.match(cards.balance[1].answer,/1、2、3 号对 4、5、6 号，再称 1、4 号对 2、5 号/);
});

test('pairing: canonicalize the cup and unordered boat manifests',()=>{
  const cups=new Set(range(5).flatMap(a=>range(5).map(b=>[a,b].sort().join(''))));
  count('pairing',0,cups.size);
  const six=range(6),partitions=picks(six,3).map(t=>[t.join(''),six.filter(x=>!t.includes(x)).join('')].sort().join('/'));
  count('pairing',1,new Set(partitions).size);
});

test('overlap: exactly one sticker, then the least possible intersection',()=>{
  count('overlap',0,range(24).filter(n=>(n%3===0)!==(n%4===0)).length);
  const possible=[];
  for(let both=0;both<=11;both++){
    const neither=20-(14-both)-(11-both)-both;
    if(neither>=0)possible.push(both);
  }
  assert.equal(Math.min(...possible),5);
  assert.match(cards.overlap[1].answer,/至少 5 人/);
});

test('pigeonhole: exhaust every draw count and all 32768 handshake graphs',()=>{
  const avoided=[];
  for(let r=0;r<=2;r++)for(let b=0;b<=6;b++)for(let g=0;g<=8;g++)
    if(Math.max(r,b,g)<4)avoided.push(r+b+g);
  count('pigeonhole',0,Math.max(...avoided)+1);
  const edges=picks(range(6),2);
  let most=0;
  for(let mask=0;mask<2**edges.length;mask++){
    const degrees=new Array(6).fill(0);
    edges.forEach(([a,b],i)=>{if(mask&(1<<i)){degrees[a-1]++;degrees[b-1]++;}});
    most=Math.max(most,new Set(degrees).size);
  }
  assert.equal(most,5);
  assert.match(cards.pigeonhole[1].answer,/不可能/);
});

test('parity: enumerate attainable scores and try all actual domino tilings',()=>{
  const attainable=(shots,left)=>shots===0?left===0:attainable(shots-1,left-1)||attainable(shots-1,left-3);
  assert.deepEqual([6,7].map(n=>attainable(n,13)),[false,true]);
  assert.match(cards.parity[0].answer,/甲队.*错.*乙队.*成立/);
  const tile=free=>{
    if(!free.length)return true;
    const a=free[0];
    return [a+4,...(a%4===3?[]:[a+1])].some(b=>free.includes(b)&&tile(free.filter(x=>x!==a&&x!==b)));
  };
  assert.ok(tile(range(16).map(n=>n-1)));
  assert.ok(!tile(range(14))); // positions 0 and 15 removed
  assert.match(cards.parity[1].answer,/不能/);
});

test('cycle: step through each day and each numbered light',()=>{
  const date=new Date('2024-01-02T00:00:00Z');
  assert.equal(date.getUTCDay(),2);
  date.setUTCDate(date.getUTCDate()+25*10);
  assert.equal(cards.cycle[0].answer,'星期'+'日一二三四五六'[date.getUTCDay()]+'。');
  count('cycle',1,range(50).filter(n=>'红蓝绿蓝黄'[(n-1)%5]==='蓝')[16]);
});

test('rewind: forward simulation checks the claimed unique starts and order',()=>{
  const starts=[0,...range(34)];
  const bus=starts.filter(n=>n>=4&&n%2===0&&(n-4)+(n-4)/2-3===15);
  assert.equal(bus.length,1);
  count('rewind',0,bus[0]);
  assert.deepEqual(starts.filter(n=>2*n+3===34),[]);
  assert.deepEqual(starts.filter(n=>(n+3)*2===34),[14]);
  assert.match(cards.rewind[1].answer,/先加 3 分，再翻倍.*14 分/);
});

test('fieldwork: verify the photo construction and optimize over legal car paths',()=>{
  const people=[...'甲乙丙丁戊'],photos=picks(people,2).filter(p=>!['甲乙','丙丁'].includes(p.join('')));
  assert.equal(photos.length,8);
  assert.ok(people.every(p=>photos.filter(pair=>pair.includes(p)).length>=3));
  assert.match(cards.fieldwork[0].answer,/去掉甲乙、丙丁/);
  const visit=n=>n>27?0:Number(n%3===0)+Math.max(visit(n+2),visit(n+4));
  count('fieldwork',1,visit(1));
});

test('reefloor: enumerate admissible pairings and verify the displayed wiring',()=>{
  const connects=(a,b)=>[3,9].includes(Math.abs(a-b));
  const pairable=([a,...rest])=>a===undefined||
    rest.some(b=>connects(a,b)&&pairable(rest.filter(n=>n!==b)));
  const active=off=>range(12).filter(n=>n!==1&&n!==off);
  const valid=[6,7,10].filter(n=>pairable(active(n)));
  assert.deepEqual(valid,[10]);
  const card=cards.reefloor[0];
  assert.equal(card.answer,'再停用 '+valid[0]+' 号。');
  const pairs=Array.from(card.why.matchAll(/(\d+)－(\d+)/g),m=>[+m[1],+m[2]]);
  assert.ok(pairs.every(([a,b])=>connects(a,b)));
  assert.deepEqual(pairs.flat().sort((a,b)=>a-b),active(valid[0]));
});

test('reefloor: search every reachable sign pattern including overlapping flips',()=>{
  const states=new Set([0]);
  for(const state of states)
    for(let left=0;left<=6;left++)states.add(state^(0b1111<<left));
  assert.ok(states.has((1<<1)|(1<<5))); // 2 and 6 are attainable.
  assert.ok(!states.has((1<<1)|(1<<6)));
  assert.equal(cards.reefloor[1].answer,'不能。');
});

test('routecount: close each road independently, then count traversals of a directed edge',()=>{
  const paths=['东','西'].flatMap((t,i)=>range([3,2][i]).flatMap(a=>range([2,4][i]).map(b=>[t+'下'+a,t+'上'+b])));
  const closed=[...new Set(paths.flat())].filter(r=>paths.filter(p=>!p.includes(r)).length===11);
  assert.deepEqual(closed,['东上1','东上2']);
  assert.match(cards.routecount[0].answer,/东亭通往山顶/);
  const shots=(x,y,seen)=>x>3||y>2?0:x===3&&y===2?Number(seen):
    shots(x+1,y,seen||(x===1&&y===1))+shots(x,y+1,seen);
  count('routecount',1,shots(0,0,false));
});
