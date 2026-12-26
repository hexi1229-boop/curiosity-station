'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const L = require('../downlink-content.js');
const orders = ['ABC','ACB','BAC','BCA','CAB','CBA'];
const packets = {A:[6,2], B:[2,5], C:[4,5]};

// Independent minute-by-minute simulation. Choose both jobs before doing either minute of work.
function simulate(jobs, receive, process) {
  const left = Object.fromEntries(Object.entries(jobs).map(([k,t]) => [k,[...t]]));
  const frames = [];
  while (true) {
    const receiving = [...receive].find(id => left[id][0]);
    const queue = [...process].filter(id => left[id][1]);
    const processing = queue.length && !left[queue[0]][0] ? queue[0] : undefined;
    const next = queue[processing ? 1 : 0];
    const wait = queue.filter(id => !left[id][0] && id !== processing);
    frames.push({receiving,processing,next,wait});
    if (!queue.length) return frames;
    if (processing) left[processing][1]--;
    if (receiving) left[receiving][0]--;
  }
}

function best(jobs) {
  return Math.min(...orders.flatMap(r => orders.map(p => simulate(jobs,r,p).length - 1)));
}

test('both queues are independent: all 36 schedules agree with the minute simulation', () => {
  assert.deepEqual(L.packets, packets);
  assert.deepEqual([...L.orders].sort(), orders);
  for (const r of orders) for (const p of orders) {
    const frames = simulate(packets,r,p);
    const plan = L.plan(r,p);
    assert.equal(plan.end,frames.length-1);
    frames.forEach((frame,t) => assert.deepEqual(L.moment(plan,t),frame,r+'/'+p+' at '+t));
    assert.equal(plan.first.map(job => job.id).join(''),r);
    assert.equal(plan.second.map(job => job.id).join(''),p);
    for (const [i,job] of plan.second.entries()) {
      assert.equal(job.ready,frames.findLastIndex(f => f.receiving === job.id)+1);
      assert.equal(job.free,i ? plan.second[i-1].end : 0);
      assert.equal(job.end-job.start,packets[job.id][1]);
    }
  }
});

test('a handoff consumes no minute; idle devices and waiting packets are distinct', () => {
  const s = L.plan('BCA','BCA');
  assert.deepEqual(L.moment(s,0),{receiving:'B',processing:undefined,next:'B',wait:[]});
  assert.deepEqual(L.moment(s,2),{receiving:'C',processing:'B',next:'C',wait:[]});
  assert.deepEqual(L.moment(s,6),{receiving:'A',processing:'B',next:'C',wait:['C']});
  assert.deepEqual(L.moment(s,12),{receiving:undefined,processing:'A',next:undefined,wait:[]});
  assert.deepEqual(L.moment(s,14),{receiving:undefined,processing:undefined,next:undefined,wait:[]});
  assert.deepEqual(L.moment(L.plan('BCA','BAC'),7),{receiving:'A',processing:undefined,next:'A',wait:['C']});
  assert.equal(L.clock(2),'19:02');
  assert.equal(L.clock(14),'19:14');
});

test('the shortest time reaches both bounds, including when queue orders can differ', () => {
  const a = Object.values(packets).map(pair => pair[0]);
  const b = Object.values(packets).map(pair => pair[1]);
  const sum = ns => ns.reduce((x,y) => x+y,0);
  const optimum = best(packets);
  assert.equal(optimum,Math.min(...a)+sum(b));
  assert.equal(optimum,sum(a)+Math.min(...b));
  assert.equal(L.plan('BCA','BCA').end,optimum);
  assert.deepEqual(orders.map(o => L.plan(o,o).end),[18,20,17,14,17,16]);
});

test('bad input cannot invent a queue or reopen arbitrary checkpoint panels', () => {
  for (const bad of ['ABA','AB','ABCD','abc',null,['A','B','C']]) {
    assert.throws(() => L.plan('ABC',bad),RangeError);
    assert.throws(() => L.plan(bad,'ABC'),RangeError);
  }
  const initial = {page:0,receive:'ABC',process:'ABC',pin:null,minute:0,example:0,open:[]};
  assert.deepEqual(L.sanitize(null),initial);
  assert.deepEqual(L.sanitize({page:4,receive:'',process:[],pin:['ABC','ABB'],minute:-1,example:1.5,open:'solve0'}),initial);
  const valid = {page:3,receive:'BCA',process:'BCA',pin:['ACB','ABC'],minute:14,example:2,open:['hint0']};
  assert.deepEqual(L.sanitize(valid),valid);
  assert.deepEqual(L.sanitize({...valid,minute:15,open:['hint0','hint0','other']}),{...valid,minute:0});
});

test('transfers: workshop deadline, equal workloads with different outcomes, and restoration', () => {
  const print = best({A:[3,3],B:[5,1],C:[4,2]});
  assert.equal(9*60+48+print,10*60+1);
  assert.equal(best({A:[4,4],B:[4,4],C:[4,4]}),16);
  assert.equal(best({A:[2,6],B:[4,4],C:[6,2]}),14);
  assert.equal(best({A:[1,1],B:[7,7],C:[2,2]}),17);
});
