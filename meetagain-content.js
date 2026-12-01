'use strict';
(function(root){
  const title='再次相遇，为什么不一定在起点？';
  const tasks=[
    {title:'合走一圈，不是各跑一圈',context:'一圈400米的环道，A、B从O点同时出发，始终反向匀速。A顺时针3米/秒，B逆时针2米/秒；相遇后不转向、不停留。忽略体积，不数出发时的重合，第一次相遇在出发后第几秒？',fields:[['第一次相遇：出发后第几秒？','秒',80]]},
    {title:'起点错开，第一次与以后一样吗？',context:'仍是一圈400米，A从O顺时针以3米/秒行进；B从距O沿顺时针150米处出发，逆时针以2米/秒行进。两人同时出发，始终匀速，相遇后保持各自方向。求第一次与第二次相遇各在出发后第几秒。',fields:[['第一次相遇：出发后第几秒？','秒',30],['第二次相遇：出发后第几秒？','秒',110]]},
    {title:'没有环道图，只有两条记录',context:'封闭测试环道长未知。A、B从不同位置同时出发，A顺时针4米/秒、B逆时针2米/秒，始终匀速且相遇后不转向、不停留。第一次相遇在出发后40秒，第二次在出发后100秒，两次之间没有漏记相遇。求环道一圈长度，以及出发时从A沿顺时针到B的路段长（不一定是两点间较短的一段）。',fields:[['环道一圈长多少米？','米',360],['出发时，从A沿顺时针到B有多远？','米',240]]}
  ];
  const hints=[
    ['先看一个共同的时间段：A走的那段与B走的那段，第一次接上时合起来是什么？','两人每秒合走3＋2＝5米；第一次合走完整一圈。不是要求A、B各自绕回O点。'],
    ['先用手指沿A的顺时针方向，从O走到B的出发点。这一段有多长？第一次先走完哪一段？','第一次两人合走150米。相遇后继续反向走，下一次之间才合走400米。题目问的是从出发计时的时刻，不只是两次之间的间隔。'],
    ['40秒与100秒都是从出发起算的时刻。先看相邻两次之间经过了多久，这一段时间合走多远？','两次相遇之间合走一整圈；第一次相遇前合走的是起初迎面那段。把两段时间分别乘速度和，再检查较短弧是不是题目指定方向。']
  ];
  const models=[{length:400,gap:0,aSpeed:3,bSpeed:2,max:240},{length:400,gap:150,aSpeed:3,bSpeed:2,max:190},{length:360,gap:240,aSpeed:4,bSpeed:2,max:100}];
  const mod=(n,m)=>(n%m+m)%m;
  function at(i,t){const m=models[i];if(!m||!Number.isInteger(t)||t<0||t>m.max)throw new RangeError('stage and integer time');const rate=m.aSpeed+m.bSpeed,first=(m.gap||m.length)/rate,period=m.length/rate,a=m.aSpeed*t,b=m.bSpeed*t,total=a+b,count=t<first?0:Math.floor((t-first)/period)+1,last=count?first+(count-1)*period:0,next=count?last+period:first,segmentStart=t>=first&&(t-first)%period===0?(count>1?last-period:0):last;return {segmentStart,segmentA:m.aSpeed*(t-segmentStart),segmentB:m.bSpeed*(t-segmentStart),t,a,b,total,first,period,count,last,next,aPos:mod(a,m.length),bPos:mod(m.gap-b,m.length),meeting:t>=first&&(t-first)%period===0,initialSame:t===0&&m.gap===0,remaining:rate*(next-t),sinceLast:count?rate*(t-last):total};}
  function status(i,t){const d=at(i,t);if(d.initialSame)return '此刻在O点共同出发，不计作题目中的第一次相遇。';if(d.meeting)return '第'+d.count+'次相遇：两人都在距O沿顺时针'+d.aPos+'米处。相遇后继续原方向，不折返。';if(!d.count)return '尚未第一次相遇；迎面这段还需合走'+d.remaining+'米。';return '第'+d.count+'次相遇已过去；从上次相遇起合走'+d.sinceLast+'米，再合走'+d.remaining+'米才下一次相遇。';}
  function number(v){const s=String(v??'').trim().replace(/[０-９]/g,c=>String(c.charCodeAt(0)-65296)).replace(/．/g,'.');return /^\d{1,5}(?:\.\d{1,2})?$/.test(s)?Number(s):null;}
  function judge(i,s){if(!tasks[i])return null;const v=tasks[i].fields.map((_,j)=>number(s.answers[i][j]));return v.some(x=>x===null)?null:v.every((x,j)=>x===tasks[i].fields[j][2]);}
  function answer(i,s){return tasks[i].fields.map(([label,unit],j)=>label+' '+(s.answers[i][j].trim()?s.answers[i][j].trim()+unit:'尚未判断')).join('\n');}
  function sanitize(raw){const s=raw&&typeof raw==='object'?raw:{},bound=(v,a,b,d)=>Number.isInteger(v)&&v>=a&&v<=b?v:d,txt=(v,n)=>typeof v==='string'?v.slice(0,n):'';return {page:bound(s.page,0,3,0),answers:tasks.map((q,i)=>q.fields.map((_,j)=>txt(s.answers?.[i]?.[j],8))),reasons:tasks.map((_,i)=>txt(s.reasons?.[i],600)),hints:tasks.map((_,i)=>bound(s.hints?.[i],0,2,0)),seconds:models.map((m,i)=>bound(s.seconds?.[i],0,m.max,0))};}
  function revised(last,answer,reason){return !last||last.answer.replace(/^暂时不确定；/,'')!==answer||last.explanation!==reason.trim();}
  const api={id:'meetagain',title,tasks,hints,models,at,status,number,judge,answer,sanitize,revised};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.MeetagainLesson=api;
})(typeof window!=='undefined'?window:globalThis);
