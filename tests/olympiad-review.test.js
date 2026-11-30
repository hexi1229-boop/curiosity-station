'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const stairs=require('../stairs-content.js'),pigeon=require('../pigeonhole-content.js'),parity=require('../parity-content.js'),cycle=require('../cycle-content.js');
test('balance: independently weigh actual masses for all nine possible heavy fruits through the complete strategy',async()=>{
 const L=await import('../balance-logic.mjs');for(let heavy=1;heavy<=9;heavy++){const weight=ids=>ids.reduce((s,n)=>s+(n===heavy?1.2:1),0),result=(a,b)=>Math.abs(weight(a)-weight(b))<1e-9?'level':weight(a)>weight(b)?'left':'right';const all=Array.from({length:9},(_,i)=>i+1),left=[1,2,3],right=[4,5,6],r=result(left,right);assert.equal(L.resultFor(left,right,heavy),r);const group=L.keepCandidates(all,left,right,r);assert.equal(group.length,3);const second=result([group[0]],[group[1]]);assert.deepEqual(L.keepCandidates(group,[group[0]],[group[1]],second),[heavy]);}
});
test('balance: all equal-size first weighings leave a multi-candidate branch, while 3 vs 3 bounds every branch by three',async()=>{
 const L=await import('../balance-logic.mjs'),all=Array.from({length:9},(_,i)=>i+1);for(let k=1;k<=4;k++){const left=all.slice(0,k),right=all.slice(k,k*2),groups=['left','right','level'].map(r=>L.keepCandidates(all,left,right,r));assert.deepEqual(groups.map(g=>g.length),[k,k,9-2*k]);assert.ok(groups.some(g=>g.length>1));assert.equal(groups.every(g=>g.length<=3),k===3);}
});
test('balance: twelve-fruit transfer has a valid three-weighing construction for every possible heavy fruit',async()=>{
 const L=await import('../balance-logic.mjs'),all=Array.from({length:12},(_,i)=>i+1);
 for(let heavy=1;heavy<=12;heavy++){
  const mass=ids=>ids.reduce((n,id)=>n+(id===heavy?2:1),0),weigh=(a,b)=>mass(a)===mass(b)?'level':mass(a)>mass(b)?'left':'right';
  const left=all.slice(0,4),right=all.slice(4,8),first=weigh(left,right),four=L.keepCandidates(all,left,right,first);assert.equal(four.length,4);
  const a=four.slice(0,2),b=four.slice(2),second=weigh(a,b),two=L.keepCandidates(four,a,b,second);assert.equal(two.length,2);
  const third=weigh([two[0]],[two[1]]);assert.deepEqual(L.keepCandidates(two,[two[0]],[two[1]],third),[heavy]);
 }assert.ok(3**2<12);assert.ok(3**3>=12);
});
test('stairs: enumerate cuts of a unit strip independently of the recurrence, including a forbidden landing',()=>{
 for(let n=1;n<=10;n++){let total=0,blocked=0;for(let mask=0;mask<2**(n-1);mask++){const ends=[];for(let i=1;i<n;i++)if(mask&(1<<(i-1)))ends.push(i);ends.push(n);const lengths=ends.map((x,i)=>x-(ends[i-1]||0));if(lengths.every(x=>x<=2)){total++;if(!ends.includes(3))blocked++;}}assert.equal(stairs.ways(n),total);assert.equal(stairs.ways(n,3),blocked);}assert.equal(stairs.ways(4),5);assert.equal(stairs.ways(5),8);assert.equal(stairs.ways(5,3),2);
});
test('pigeonhole: examine all three-chest partitions, distinguishing some chest, exact quantity, and a specified chest',()=>{
 for(const n of [6,7]){const allocations=[];for(let a=0;a<=n;a++)for(let b=0;b<=n-a;b++)allocations.push([a,b,n-a-b]);assert.equal(allocations.every(v=>Math.max(...v)>=3),n===7);assert.equal(allocations.every(v=>v.includes(3)),false);assert.ok(allocations.some(v=>v[0]===0));}assert.equal(pigeon.threshold(3,3),7);assert.equal(pigeon.threshold(5,3),11);
});
test('parity and cycles: changing rules or the starting index invalidates a copied conclusion',()=>{
 let bits=[0,0,0,0];for(const move of [[0,1,2],[0,1,3],[0,2,3],[1,2,3]])bits=parity.flip(bits,move,3);assert.deepEqual(bits,[1,1,1,1]);assert.equal(cycle.locate(2028).slot,4);assert.equal(cycle.platform(2028),1);assert.equal(cycle.locate(1).item,cycle.locate(3).item);assert.notEqual(cycle.locate(2).item,cycle.locate(4).item);
});
