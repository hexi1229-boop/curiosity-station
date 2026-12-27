'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const cards=require('../olympiad-numbers');
const through=n=>Array.from({length:n},(_,i)=>i+1);
const numbers=text=>(text.match(/\d+/g)||[]).map(Number);
const shown=(id,i)=>numbers(cards[id][i].answer);

test('primes: enumerate divisors and unordered triples under the strict cap',()=>{
  const divisors=n=>through(n).filter(x=>n%x===0);
  assert.deepEqual([27,39,49,51].filter(n=>divisors(n).length===3),shown('primes',0));
  const primes=through(42).filter(n=>divisors(n).length===2),triples=[];
  for(const a of primes)for(const b of primes)for(const c of primes)
    if(a<b&&b<c&&a*b*c<42)triples.push([a,b,c]);
  assert.deepEqual(triples,[shown('primes',1)]);
  assert.deepEqual(triples,[[2,3,5]]);
});

test('remainders: photograph only sampled flags and find the first valid supplement',()=>{
  const row=through(40).map((_,i)=>'红黄蓝绿'[i%4]);
  const red=through(8).map(j=>j*5).filter(i=>row[i-1]==='红');
  assert.deepEqual(red,shown('remainders',0));
  const sheet=n=>n%5===0&&n%7===0;
  const starts=through(200).filter(n=>n%5===3&&n%7===3);
  assert.ok(starts.length>4);
  for(const n of starts)assert.deepEqual([through(35).find(k=>sheet(n+k))],shown('remainders',1));
});

test('peaches: distinguish a redundant condition from a useful yes/no question and check date parity',()=>{
  const options=through(65).filter(n=>n>=41&&n%9===4);
  assert.deepEqual(options.filter(n=>n%3===1),options);
  assert.deepEqual(options,shown('peaches',0));
  assert.deepEqual(options.map(n=>n%2),[1,0]);
  assert.deepEqual(options.map(n=>n>50),[false,true]);
  const dates=through(19).filter(n=>n%5===2);
  assert.deepEqual(dates,[2,7,12,17]);
  assert.equal(dates.some((d,i)=>!(d%2)&&!((i+1)%2)),false);
  assert.equal(cards.peaches[1].answer,'不可能。');
});

test('digitsum: swap two digits in every eligible five-digit ID; try each missing card',()=>{
  for(let id=10008;id<100000;id+=9){
    const code=String(id);
    for(let i=0;i<4;i++)for(let j=i+1;j<5;j++){
      if(code[i]===code[j]||(!i&&code[j]==='0'))continue;
      const di=10**(4-i),dj=10**(4-j);
      const swapped=id+(Number(code[j])-Number(code[i]))*(di-dj);
      assert.equal(swapped%9,0);
    }
  }
  assert.equal(cards.digitsum[0].answer,'发现不了。');
  assert.equal(12348%9+12384%9,0);
  const all=through(9);
  for(const order of [all,[...all].reverse()]){
    const missing=all.filter(n=>Number(order.filter(k=>n!==k).join(''))%9===4);
    assert.deepEqual(missing,shown('digitsum',1));
  }
});

test('shared factors: try actual tilings, then the first joint restart and each music loop',()=>{
  const sides=[];
  for(const cols of through(3))for(const rows of through(5))
    if(10*cols===6*rows)sides.push(10*cols);
  assert.deepEqual(sides,shown('sharedfactors',0));
  const restart=through(216).find(t=>t%12===0&&t%18===0);
  assert.equal(restart,36);
  assert.deepEqual([8,9,15].filter(t=>restart%t===0),shown('sharedfactors',1));
});

test('packing notes: feasible line endings, then both shifts with and without the boundary',()=>{
  const options=[2,4,6,9].filter(r=>through(8*12).some(n=>n%8===5&&n%12===r));
  assert.deepEqual(options,shown('packingnotes',0));
  assert.deepEqual([21%8,21%12],[5,9]);
  const match=(limit,delta)=>through(limit).filter(x=>x%8===4&&(x-delta)%6===3);
  assert.deepEqual(match(18,-1),[]);
  assert.deepEqual(match(20,-1),[20]);
  assert.deepEqual(match(18,1),[4]);
  assert.match(cards.packingnotes[1].answer,/加 1.*第 4 格/);
});

test('terminal: a unique reconstruction with a menu of two rules; opposing predictions without it',()=>{
  const results=[];
  for(const x of [2,3,4,5]){
    if(x*(x+1)===18)results.push('甲'+x);
    if(6*(x-1)===18)results.push('乙'+x);
  }
  assert.deepEqual(results,['乙4']);
  assert.match(cards.terminal[0].answer,/乙.*4/);
  const rules=[(a,b)=>a*b,a=>a*(a+1)];
  for(const f of rules)assert.deepEqual([f(1,2),f(2,3),f(3,4)],[2,6,12]);
  assert.deepEqual(rules.map(f=>f(3,2)),[6,12]);
  assert.match(cards.terminal[1].answer,/不能确定/);
});

test('recurring: independent long division repeats the remainder, including the leading non-cycle digit',()=>{
  function period(n,d){
    const seen=new Map();let digits='';
    while(!seen.has(n)){
      seen.set(n,digits.length);n*=10;digits+=Math.floor(n/d);n%=d;
    }
    return [digits.slice(0,seen.get(n)),digits.slice(seen.get(n))];
  }
  assert.deepEqual(period(7,shown('recurring',0)[0]),['1','6']);
  assert.deepEqual(period(9,11),['','81']);
  assert.deepEqual(period(18,22),['','81']);
  assert.deepEqual(shown('recurring',1),[Math.abs(18-22*9/11)]);
});

test('product tail: inspect actual digits after erasure and try each multiplier up to the first hit',()=>{
  const zeroes=x=>String(x).match(/0*$/)[0].length;
  assert.deepEqual([zeroes(8*25*125),zeroes(8*125)],[3,3]);
  assert.match(cards.producttail[0].answer,/一个也没少.*3 个/);
  assert.deepEqual([through(100).find(k=>zeroes(72*35*k)===3)],shown('producttail',1));
  assert.equal(72*35*25,63000);
});

test('opening: count membership regions, then reconstruct two light patches with separated bases',()=>{
  const both=through(15).filter(x=>x<=9&&2+x+(11-x)+(9-x)===15);
  assert.deepEqual(both,[7]);
  assert.deepEqual(shown('opening',0),[both[0],8-both[0]]);
  const [sum]=shown('opening',1),long=(sum+2)/2,short=sum-long;
  assert.equal(cards.opening[1].answer,'10 米。');
  assert.equal(long-short,2);
  // The two light patches need not share a base endpoint. Move the apex along y=6.
  for(const x of [-7,0,3,15]){
    const twiceArea=(left,right)=>Math.abs((left-x)*(-6)-(right-x)*(-6));
    assert.deepEqual([twiceArea(0,long),twiceArea(9,9+short)],[36,24]);
  }
});
