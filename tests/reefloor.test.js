'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const R=require('../reefloor-content'),catalog=require('../catalog');
const cells=Array.from({length:36},(_,i)=>i);
const touch=(u,v,n)=>Math.abs(u%n-v%n)+Math.abs(Math.floor(u/n)-Math.floor(v/n))===1;
test('one reefloor route follows the porthole and includes three tasks',()=>{
  const list=catalog.items;
  const i=list.findIndex(c=>c.id==='reefloor');
  assert.equal(list[i-1].id,'porthole');
  assert.deepEqual([list[i].name,list[i].tasks],[R.title,R.tasks.length]);
  assert.equal(list.filter(c=>c.id==='reefloor').length,1);
});

test('labels alternate on every shared edge, and the closing edge is real',()=>{
  for(const a of cells)for(const b of cells){
    assert.equal(R.adjacent(a,b),touch(a,b,6));
    if(touch(a,b,6))assert.notEqual(R.color(a),R.color(b));
  }
  assert.deepEqual([...R.loop].sort((a,b)=>a-b),cells);
  for(let i=0;i<36;i++)assert.ok(touch(R.loop[i],R.loop[(i+1)%36],6));
});

// Audit by recursively placing a board on the first uncovered cell, without using
// the two markers or the tour.  The bit mask records remaining squares.
function canCover(vent){
  const bits=cells.map(i=>1n<<BigInt(i)),dead=new Set();
  function visit(mask){
    if(!mask)return true;
    if(dead.has(mask))return false;
    const i=bits.findIndex(bit=>bit&mask);
    for(const j of [i+1,i+6]){
      if(j<36&&touch(i,j,6)&&(mask&bits[j])&&visit(mask^bits[i]^bits[j]))return true;
    }
    dead.add(mask);
    return false;
  }
  return visit(((1n<<36n)-1n)^bits[0]^bits[vent]);
}

test('all 35 choices independently solved, checking every slab and both zero-length cases',()=>{
  let yes=0;
  for(let i=1;i<36;i++){
    const possible=canCover(i);
    const {arms,pairs}=R.plan(i);
    assert.equal(possible,!!R.color(i));
    assert.deepEqual(arms.flat(),R.loop.filter(k=>k!==0&&k!==i));
    assert.ok(arms.every(a=>a.length%2===Number(!possible)));
    assert.equal(pairs.length,possible?17:0);
    if(!possible)continue;
    yes++;
    assert.deepEqual(pairs.flat().sort((a,b)=>a-b),cells.filter(k=>k!==0&&k!==i));
    for(const [u,v] of pairs)assert.ok(touch(u,v,6));
  }
  assert.equal(yes,18);
  assert.deepEqual(R.plan(1).arms.map(a=>a.length),[0,34]);
  assert.deepEqual(R.plan(6).arms.map(a=>a.length),[34,0]);
  assert.throws(()=>R.plan(0));
});

test('a trial that stops short can coexist with a valid complete tiling',()=>{
  const {vent,tiles}=R.restore();
  assert.equal(vent,22);
  assert.ok(canCover(vent));
  const initial=R.trial(tiles,vent);
  assert.deepEqual(cells.filter(i=>i!==0&&i!==vent&&!initial.flat().includes(i)),[5,35]);
  assert.equal(R.plan(vent).pairs.length,17);
  assert.equal(R.trial([],vent).length,17);
  assert.equal(R.trial([],35).length,16);
  assert.deepEqual(R.trial([[1,2]],35)[0],[1,2]);
});
test('independent route search counts the rooms, including both endpoints',()=>{
  let best=0;
  const neighbors=Array.from({length:25},(_,i)=>Array.from({length:25},(_,j)=>j).filter(j=>touch(i,j,5)));
  function walk(i,seen,count){
    if(i===24){best=Math.max(count,best);return;}
    for(const j of neighbors[i])if(!(seen&(1<<j)))walk(j,seen|(1<<j),count+1);
  }
  walk(1,2,1);
  assert.equal(best,24);
  assert.equal(R.tour.length,best);
  assert.equal(new Set(R.tour).size,best);
  assert.deepEqual([R.tour[0],R.tour.at(-1)],[1,24]);
  const path=[1];
  for(const j of R.tour.slice(1)){
    assert.ok(neighbors[path.at(-1)].includes(j)&&R.canVisit(path,j));
    path.push(j);
  }
  assert.equal(R.canVisit([1,2,3,4,9,14,19,24],23),false);
  for(const val of ['24 间','２４','24.0'])assert.ok(R.judge(val));
  for(const val of ['房间','-24','24次','24步','24.4','24+1',''])assert.equal(R.judge(val),null);
  for(const val of ['25','23间'])assert.equal(R.judge(val),false);
});
test('inconsistent imported layouts, jumps, overlaps and repeated visits are not replayed',()=>{
  const state=R.restore({step:'2',phase:14,probe:-1,vent:0,tiles:[[0,1],[1,2],[2,3],[5,6],[34,35],[8,14],['9',10]],route:[1,2,3,2,5]});
  assert.deepEqual(state,{step:0,phase:-1,probe:35,vent:35,tiles:[[1,2],[8,14]],route:[1,2,3]});
  assert.deepEqual(R.restore({route:[1,3]}).route,[1]);
  assert.deepEqual(R.restore({route:[2,3]}).route,[1]);
});
