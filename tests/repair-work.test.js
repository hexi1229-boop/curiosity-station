'use strict';
const test=require('node:test'), assert=require('node:assert/strict');
const L=require('../repair-content.js'), catalog=require('../catalog.js');
const round=L.rounds.find(r=>r.id==='repair-work-01');

test('两仓库只挂在工程问题的对应练习，首答与原练习分开',()=>{
 assert.ok(round);
 assert.equal(round.questions.length,1);
 const [q]=round.questions;
 assert.deepEqual(q.sources,['work']);
 assert.notEqual(round.kind,'exam');
 assert.equal(round.route,'repair.html?round='+round.key+'&practice='+q.id);
 assert.equal(L.rounds.flatMap(r=>r.questions).filter(x=>x.id===q.id).length,1);
 assert.ok(catalog.items.find(c=>c.id==='repair').sessionIds.includes(round.id));
 assert.doesNotMatch(q.title+q.context+q.task+q.hint,/[268]\s*天|36\s*份|72\s*份/);
});

test('两仓库各自完成，交换两段天数或只给总工期都不能通过',()=>{
 const [q]=round.questions;
 const [a,b,c]=[...q.context.matchAll(/1\/(\d+)/g)].map(m=>Number(m[1]));
 assert.deepEqual([a,b,c],[9,12,18]);
 // 清除分母后计算，逐仓核对工作量，避免小数舍入。
 const days=2*a*b*c/(a*b+a*c+b*c),first=(a-days)*c/a,second=days-first;
 assert.deepEqual([first,second,days],[2,6,8]);
 assert.equal(days*c+first*a,a*c);
 assert.equal(days*c+second*b,b*c);
 assert.ok(first/a+first/c<1);
 assert.equal(L.grade(q,[String(first),String(second)]),true);
 for(const wrong of [['6','2'],['4','4'],['8'],['','6'],['2','6','8'],'2,6'])assert.equal(L.grade(q,wrong),false);
 assert.match([q.reference,...q.checks].join(''),/帮甲\s*2\s*天，帮乙\s*6\s*天/);
});

test('排班只改变丙的去向，总量不动，平分会一边多排一边少排',()=>{
 const solutions=[];
 for(let days=0;days<=8;days++){
  const [a,b]=L.warehousePlan(days);
  assert.deepEqual([a.own,b.own],[32,24]);
  assert.equal(a.extra+b.extra,16);
  assert.equal(a.total+b.total,72);
  assert.equal(a.balance+b.balance,0);
  if(a.balance===0&&b.balance===0)solutions.push([days,8-days]);
 }
 assert.deepEqual(solutions,[round.questions[0].expected]);
 assert.deepEqual(L.warehousePlan(4).map(x=>x.balance),[4,-4]);
 for(const bad of [-1,9,1.5,NaN])assert.throws(()=>L.warehousePlan(bad));
});

test('水箱变式先独立作答，计时从固定管打开算起，旧题记录不扩容',()=>{
 const transfer=L.rounds.find(r=>r.id==='repair-work-02');
 const [q]=transfer.questions;
 assert.equal(transfer.route,'repair.html?round='+transfer.key+'&practice='+q.id);
 assert.equal(round.questions[0].nextPractice,q.id);
 assert.deepEqual(q.sources,['work']);
 assert.ok(catalog.items.find(c=>c.id==='repair').sessionIds.includes(transfer.id));
 assert.doesNotMatch([q.title,q.context,q.task,q.hint].join(''),/分段|合起来|缺口|6 分钟|8 分钟|12 升|84 升/);
 const matches=[];
 for(let move=3;move<=12;move++)for(let end=move;end<=12;end++){
  if(3*end+4*(move-3)===36 && 5*end+4*(end-move)===48)matches.push([move,end-move]);
 }
 assert.deepEqual(matches,[[6,2]]);
 assert.deepEqual(q.expected,matches[0]);
 assert.equal(L.grade(q,['6','2']),true);
 for(const wrong of [['3','2'],['2','6'],['6','8']])assert.equal(L.grade(q,wrong),false);
});
