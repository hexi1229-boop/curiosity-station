/* All times in minutes from 19:00. Occupancy starts at start and ends just before end. */
(function(root){
  'use strict';
  const title='深空影像，赶得上首映吗？';
  const tasks=[
    {title:'读懂任务',context:'读出两道工序的起止时刻、用时和允许的重叠。'},
    {title:'调度两台设备',context:'安排接收与处理的次序，找出在等待的设备或影像包。'},
    {title:'说明最快的理由',context:'给出能实现的安排，并说明为什么没有更早的安排。'},
    {title:'独立试一试',context:'印刷、录音和修复任务任选，口述或纸算，参考按需查看。'}
  ];
  const packets={A:[6,2],B:[2,5],C:[4,5]};
  const orders=['ABC','ACB','BAC','BCA','CAB','CBA'];

  // For fixed queues, delaying an operation cannot advance any later start.
  function plan(receive,process){
    if(!orders.includes(receive)||!orders.includes(process))throw RangeError('Each queue needs A, B, C exactly once.');
    let t=0;
    const first=[...receive].map(id=>{
      const start=t;
      t+=packets[id][0];
      return {id,start,end:t};
    });
    t=0;
    const second=[...process].map(id=>{
      const ready=first.find(job=>job.id===id).end;
      const free=t;
      const start=Math.max(ready,free);
      t=start+packets[id][1];
      return {id,start,end:t,ready,free};
    });
    return {first,second,end:t};
  }
  function clock(t){return '19:'+String(t).padStart(2,'0');}
  function moment(p,t){
    const running=row=>row.find(j=>j.start<=t&&t<j.end)?.id;
    const next=p.second.find(j=>j.start>t);
    const wait=p.second.filter(j=>j.ready<=t&&t<j.start).map(j=>j.id);
    return {receiving:running(p.first),processing:running(p.second),next:next?.id,wait};
  }
  const panels=['compare','hint0','hint1','hint2','solve0','solve1','solve2','puzzle'];
  function sanitize(raw){
    const r=raw||{};
    const number=(x,max,d=0)=>Number.isInteger(x)&&x>=0&&x<=max?x:d;
    const order=x=>orders.includes(x)?x:'ABC';
    const receive=order(r.receive),process=order(r.process);
    const pin=Array.isArray(r.pin)&&r.pin.length===2&&orders.includes(r.pin[0])&&orders.includes(r.pin[1])?r.pin:null;
    return {page:number(r.page,3),receive,process,pin,minute:number(r.minute,plan(receive,process).end),example:number(r.example,2),
      open:panels.filter(k=>Array.isArray(r.open)&&r.open.includes(k))};
  }
  const api={title,tasks,packets,orders,plan,clock,moment,sanitize};
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.Downlink=api;
})(typeof window==='object'?window:globalThis);
