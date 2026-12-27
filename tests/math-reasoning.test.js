'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const cards=require('../math-reasoning');
const later=id=>cards[id][1];
const numbers=text=>text.match(/−?\d+(?:\.\d+)?/g).map(x=>Number(x.replace('−','-')));
const answer=id=>numbers(later(id).answer);
const scene=id=>numbers(later(id).scene);

test('reasoning: one optional, plain-text recall per lesson, keeping the existing class task',()=>{
  const ids=['liketerms','brackets','equation','negative','addition','subtract','multiply','quotient','power'];
  assert.deepEqual(Object.keys(cards).sort(),ids.sort());
  for(const id of ids){
    assert.equal(cards[id].length,2);
    assert.equal(cards[id][0],null);
    const task=later(id);
    for(const key of ['scene','hint','answer','why','bridge']){
      assert.ok(task[key]?.trim(),id+' '+key);
      assert.doesNotMatch(task[key],/[<>]/);
    }
    assert.ok(!task.scene.includes(task.answer)&&!task.scene.includes(task.hint),id);
  }
});

test('liketerms: count unit tiles for each shape, including the accidental equality and a counterexample',()=>{
  const [squares,strips,width,trial,proposal]=scene('liketerms');
  const [q,l]=answer('liketerms');
  assert.match(later('liketerms').answer,/3a²＋2a/);
  for(const a of [trial,2,3,5]){
    const area=Array(squares).fill(a*a).concat(Array(strips).fill(a*width)).reduce((s,x)=>s+x);
    assert.equal(area,q*a*a+l*a);
    assert.equal(area===proposal*a,a===trial);
  }
});

test('brackets: cutting each piece separately leaves the stated amount',()=>{
  const [length,saved]=scene('brackets'),[start,coefficient,refund]=answer('brackets');
  assert.match(later('brackets').answer,/50−2x＋6/);
  for(let x=saved+1;x<=length/2;x++){
    const remaining=length-(x-saved)-(x-saved);
    assert.equal(remaining,start+coefficient*x+refund);
    assert.notEqual(remaining,length-2*x+saved);
  }
});

test('equation: halving per-page rates and halving both totals have different break-even points',()=>{
  const [cover,a,b,before]=scene('equation');
  const pages=Array.from({length:20},(_,i)=>i+1);
  assert.deepEqual(pages.filter(n=>cover+a*n===b*n),[before]);
  assert.deepEqual(pages.filter(n=>(cover+a*n)/2===b*n/2),[before]);
  assert.deepEqual(pages.filter(n=>cover+a*n/2===b*n/2),answer('equation'));
});

test('negative: the observed distance permits both possible rightmost cars',()=>{
  const [origin,a,r]=scene('negative');
  const positions=[origin-r,origin+r];
  assert.deepEqual(positions.map(b=>b>a?'乙':'甲'),['甲','乙']);
  assert.match(later('negative').answer,/不能确定.*哪一侧/);
});

test('addition: all six orders have the same sum, only three respect the available books',()=>{
  const [start,...changes]=scene('addition'), [final,impossible]=answer('addition');
  const valid=[],invalid=[];
  for(const first of changes)for(const second of changes)if(first!==second){
    const last=changes.find(x=>x!==first&&x!==second);
    const balance=[start+first,start+first+second,start+first+second+last];
    assert.equal(balance.at(-1),final);
    (balance.every(b=>b>=0)?valid:invalid).push(first);
  }
  assert.deepEqual([valid.length,invalid.length],[3,3]);
  assert.deepEqual([...new Set(valid)].sort((a,b)=>a-b),[-2,6]);
  assert.ok(!valid.includes(-impossible)&&invalid.includes(-impossible));
});

test('subtract: the signed change reconstructs the destination, while the magnitude does not',()=>{
  const [,from,to]=scene('subtract'),[duration,change]=answer('subtract');
  assert.equal(from+change,to);
  assert.equal(duration,Math.abs(from)+Math.abs(to));
  assert.notEqual(from+duration,to);
});

test('multiply: a reflection followed by scaling has the given signed multiplier',()=>{
  const [,x]=scene('multiply'),[num,den,result]=answer('multiply');
  assert.equal(result,-x/2);
  assert.equal(x*num/den,result);
  assert.equal(-x*num/den,-result);
});

test('quotient: exactly one foul count, but many possible reminder counts',()=>{
  const [rate,total,zero,notes]=scene('quotient');
  const counts=Array.from({length:21},(_,i)=>i);
  assert.deepEqual(counts.filter(n=>n*rate===total),answer('quotient'));
  assert.deepEqual(counts.filter(n=>n*zero===notes),counts);
  assert.match(later('quotient').answer,/提醒卡.*无法确定/);
});

test('power: add actual ticket sales by round, independently of the given power',()=>{
  const [initial]=scene('power');
  assert.match(later('power').scene,/三轮.*80×\(1\/2\)³/);
  let left=initial,sold=0;
  for(let round=0;round<3;round++){
    assert.equal(left%2,0);
    const sale=left/2;
    sold+=sale;left-=sale;
  }
  assert.deepEqual(answer('power'),[left,sold]);
  assert.equal(left,initial*(1/2)**3);
});
