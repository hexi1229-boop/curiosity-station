'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {at,open,visit,first,unseen}=require('./review-helpers');
const pair=require('../../olympiad-counting').reefloor;
const atCell=i=>'#board [data-cell="'+i+'"]';
const slabs=p=>p.locator('#board .slab').count();
async function fits(p){
  assert.ok(await p.evaluate(()=>{
    const board=document.getElementById('board');
    return document.documentElement.scrollWidth<=innerWidth&&
      [...document.querySelectorAll('#desk, #desk button, #desk section, #board')].filter(e=>e.offsetWidth)
      .every(e=>e.scrollWidth<=e.clientWidth+1)&&
      [...board.querySelectorAll('button')].every(b=>{
        const r=b.getBoundingClientRect();
        return r.width>=44&&r.height>=44;
      });
  }));
}
async function enter(p){
  await visit(p,'courses.html?group=school&subject=数学&q=奥数专项');
  await p.click('a[href="reefloor.html"]');
  await p.waitForSelector('#board [data-cell="35"]');
  assert.equal(await p.innerText('h1'),'深海站的 17 块地板');
}
test('catalog to construction: reject impossible placements, preserve the trial, explicitly pair all 18 feasible layouts',async t=>{
  const p=await open(t,1366,860);
  await enter(p);
  assert.equal(await first(p),undefined);
  assert.doesNotMatch(await p.innerText('main'),/染色|闭合|奇数步|18 个位置|两两配对/);
  await fits(p);
  assert.equal(await slabs(p),1);
  for(const i of [0,22,5,6])await p.click(atCell(i));
  assert.match(await p.innerText('#notice'),/共用一条边/);
  assert.equal(await slabs(p),1);
  await p.click(atCell(4));
  assert.equal(await slabs(p),2);
  await p.click('#undo');
  await p.click('#auto');
  assert.equal(await slabs(p),16);
  await p.fill('#guess','面积够，还需要别的条件吗？');
  await p.reload();
  assert.equal(await slabs(p),16);
  await p.click('#investigate');
  assert.equal(await p.innerText(atCell(15)),await p.innerText(atCell(21)));
  await p.reload();
  assert.equal(await p.getAttribute('#stripes','aria-pressed'),'true');
  await p.click('#advance');
  assert.notEqual(await p.innerText(atCell(15)),await p.innerText(atCell(21)));
  await p.click(atCell(35));
  assert.match(await p.innerText('#boardStatus'),/16 ●、18 ◆/);
  await p.click('#advance');
  assert.equal(await p.locator('.tour').count(),1);
  await p.click('#advance');
  assert.equal(await p.innerText('#boardStatus'),'16 格 ＋ 18 格');
  await p.click('#advance');
  assert.equal(await slabs(p),17);
  await p.click('#compare');
  assert.equal(await slabs(p),16);
  assert.match(await p.innerText('#legend'),/4，5/);
  await p.click('#compare');
  assert.equal(await slabs(p),17);
  await fits(p);
  const choices=await p.evaluate(()=>{
    const counts=[];
    for(let i=1;i<36;i++){
      document.querySelector('[data-cell="'+i+'"]').click();
      counts.push(document.querySelectorAll('#board .slab').length);
    }
    return counts;
  });
  assert.deepEqual(choices,[17,0,17,0,17, 17,0,17,0,17,0, 0,17,0,17,0,17, 17,0,17,0,17,0, 0,17,0,17,0,17, 17,0,17,0,17,0]);
  await p.click('[data-phase="2"]');
  await p.click(atCell(1));
  assert.match(await p.innerText('#boardStatus'),/^0 格 ＋ 34 格/);
  await p.click('[data-step="0"]');
  assert.equal(await slabs(p),16);
  await p.click('#resetFloor');
  assert.equal(await slabs(p),0);
  await p.click('#auto');
  assert.equal(await slabs(p),17);
  await p.click('#move');await p.click(atCell(2));
  assert.equal(await slabs(p),16);
  assert.match(await p.innerText('#legend'),/1，3/);
  assert.equal((await first(p)).records[0].first.answer,'面积够，还需要别的条件吗？');
});

test('touch: independent route, first answer and correction survive offline reload, backup and the optional next day',async t=>{
  const p=await open(t,820,1180,true);
  await visit(p,'reefloor.html');
  await p.waitForFunction(()=>document.querySelector('#offline-status')?.textContent.includes('已保存'),null,{timeout:60000});
  await p.context().setOffline(true);await p.reload();
  await fits(p);
  await p.tap('#investigate');
  await fits(p);
  for(let k=0;k<4;k++)await p.tap('#advance');
  assert.equal(await slabs(p),17);
  await fits(p);
  await p.tap('#advance');
  await fits(p);
  assert.doesNotMatch(await p.innerText('main'),/菱形|奇数|交错|24 间|23 步|蛇形|标记|路线示范/);
  assert.equal(await p.locator('#board .diamond,#board small').count(),0);
  await p.tap(atCell(7));
  assert.match(await p.innerText('#notice'),/共用一条边/);
  await p.tap(atCell(2));await p.tap(atCell(3));await p.tap(atCell(1));
  assert.match(await p.innerText('#notice'),/已经过/);
  await p.tap('#back');
  assert.match(await p.innerText('#boardStatus'),/2 间/);
  await p.tap('#clear');
  await p.fill('#answer','24步');
  await p.tap('#attempt [type=submit]');
  assert.equal((await first(p)).records[2].first,null);
  await p.fill('#answer','25');await p.fill('#idea','每间一次');
  await p.tap('#attempt [type=submit]');
  assert.equal(await p.isVisible('#solution'),false);
  await p.tap('#hint');
  for(const i of [2,3,4,9,8,7,6,5])await p.tap(atCell(i));
  await p.reload();
  assert.equal(await p.inputValue('#answer'),'25');
  assert.match(await p.innerText('#boardStatus'),/9 间/);
  for(const i of [10,11,12,13,14,19,18,17,16,15,20,21,22,23,24])await p.tap(atCell(i));
  assert.equal(await p.innerText('#boardStatus'),'经过 24 间 · 走了 23 步');
  await p.tap('#back');
  await p.fill('#answer','２４ 间');await p.fill('#idea','如果全走要走偶数步');
  await p.tap('#attempt [type=submit]');
  assert.ok(await p.isVisible('#solution'));
  await p.tap('#toggle');
  assert.match(await p.innerText('#boardStatus'),/23 间/);
  await p.tap('#trace');
  assert.match(await p.innerText('#boardStatus'),/24 间/);
  const session=await first(p),r=session.records[2];
  assert.ok(session.completedAt);
  assert.equal(r.first.explanation,'每间一次');
  assert.deepEqual(r.attempts.map(a=>[a.answer,a.correct,a.helped]),[['25',false,false],['２４ 间',true,true]]);
  await fits(p);
  await visit(p,'records.html');
  const file=await p.evaluate(()=>LearningBackup.exportText().content);
  const copy=await open(t,1024,768);
  await visit(copy,'records.html');
  assert.equal((await copy.evaluate(text=>LearningBackup.importText(text),file)).added,1);
  await visit(copy,'reefloor.html');
  assert.deepEqual((await first(copy)).records[2],r);
  await copy.tap('#toggle');
  assert.match(await copy.innerText('#boardStatus'),/23 间/);
  await fits(copy);
  await p.clock.setFixedTime(at(26));await visit(p);
  await unseen(p,pair[1]);
});
test('skipping straight to the patrol keeps an oral check ungraded and does not complete the other stages',async t=>{
  const p=await open(t,768,1024);
  await visit(p,'reefloor.html');
  await fits(p);
  await p.tap('[data-step="2"]');
  await p.tap('#show');await p.reload();
  const s=await first(p);
  assert.equal(s.records[2].first,null);
  assert.deepEqual(s.records.map(r=>r.done),[false,false,true]);
  assert.ok(await p.isVisible('#solution'));
  await fits(p);
});
