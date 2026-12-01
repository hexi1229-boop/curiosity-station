'use strict';
(function(root){
  const title='开馆前的三张任务单：这次先找什么关系？';
  const tasks=[
    {title:'任务单 A · 一张联票',context:'先看一场穹幕电影，再参加一次实验室活动。电影09:00、09:20、09:40开场，每场20分钟；散场后步行5分钟到实验室。实验室09:15、09:35、09:55、10:15开始，恰好到达也可参加，可等候，不可迟到。每种方案只由所选电影场次与实验室场次决定。共有多少种方案？',fields:[['可选的联票方案有多少种？','种',6]]},
    {title:'任务单 B · 墙面用料',context:'三角形墙面ABC，D在BC上，BD:DC＝2:3；E是AD的中点。试涂三角形ABE恰用4升颜料。三角形CDE用同种颜料，涂相同厚度，用量与面积成正比，忽略损耗，需要多少升？',fields:[['涂满三角形 CDE 需要多少颜料？','升',6]]},
    {title:'任务单 C · 两条巡逻记录',context:'封闭环道的圈长未知，A、B从不同位置同时启动，均顺时针匀速，不停留、不转向，追上时可以相互通过。A每10秒走50米，B每10秒走30米。A第一次追上B在启动后45秒，第二次在165秒，中间无漏记。求圈长及出发时从A沿顺时针到B的路段长。',fields:[['环道一圈长多少米？','米',240],['出发时，从 A 沿顺时针到 B 多远？','米',90]]}
  ];
  const hints=[
    ['把一张联票写成“电影场次＋实验室场次”。先固定一场电影，看哪些活动赶得上。','电影结束还要走5分钟。按三场电影分别数可选活动；不同电影对应的联票不会重复。'],
    ['把线段AD两侧各看成一个大三角形，再看E把它们怎样分开。','E是AD中点。同在AD这条直线上的等长底，配同一个顶点，面积相等；再比较ABD与ACD的底和垂直高。'],
    ['两车同向，一秒后相隔的那段路缩短了多少？45与165都是从启动计时的时刻。','A每秒比B多走2米。第一次补上初始顺时针差距；相邻两次追上之间，A要比B多走一整圈。']
  ];
  const films=[0,20,40],labs=[15,35,55,75];
  const clock=n=>String(9+Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
  function plan(a,b){if(!Number.isInteger(a)||!Number.isInteger(b)||a<0||a>2||b<0||b>3)return null;const arrival=films[a]+25;return {arrival,start:labs[b],margin:labs[b]-arrival,valid:arrival<=labs[b]};}
  function area(p,q,r){return Math.abs((q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]))/2;}
  function wall(x=180){if(!Number.isInteger(x)||x<100||x>420)throw new RangeError('wall apex');const A=[x,45],B=[60,300],C=[460,300],D=[220,300],E=[(x+220)/2,172.5];return {A,B,C,D,E,sample:area(A,B,E),target:area(C,D,E),left:area(A,B,D),right:area(A,C,D)};}
  function motion(t,length=240,gap=90){if(!Number.isInteger(t)||t<0||t>180||!Number.isInteger(length)||length<120||length>480||!Number.isInteger(gap)||gap<=0||gap>=length)throw new RangeError('motion model');const gain=2*t,met=gain>=gap&&(gain-gap)%length===0;return {t,length,gap,a:5*t,b:3*t,gain,aPos:5*t%length,bPos:(gap+3*t)%length,met,first:gap/2,interval:length/2};}
  function number(v){const s=String(v??'').trim().replace(/[０-９]/g,c=>String(c.charCodeAt(0)-65296)).replace(/．/g,'.');return /^\d{1,5}(?:\.\d{1,2})?$/.test(s)?Number(s):null;}
  function judge(i,s){const q=tasks[i];if(!q)return null;const values=q.fields.map((_,j)=>number(s.answers[i][j]));return values.some(v=>v===null)?null:values.every((v,j)=>v===q.fields[j][2]);}
  function answer(i,s){return tasks[i].fields.map(([label,unit],j)=>label+' '+(s.answers[i][j].trim()?s.answers[i][j].trim()+unit:'尚未判断')).join('\n');}
  function sanitize(raw){const s=raw&&typeof raw==='object'?raw:{},int=(n,a,b,d)=>Number.isInteger(n)&&n>=a&&n<=b?n:d,txt=(v,n)=>typeof v==='string'?v.slice(0,n):'';return {page:int(s.page,0,3,0),answers:tasks.map((q,i)=>q.fields.map((_,j)=>txt(s.answers?.[i]?.[j],8))),reasons:tasks.map((_,i)=>txt(s.reasons?.[i],600)),hints:tasks.map((_,i)=>int(s.hints?.[i],0,2,0)),film:int(s.film,0,2,0),lab:int(s.lab,0,3,0),all:s.all===true,apex:int(s.apex,100,420,180),guides:s.guides===true,hypothesis:s.hypothesis===true,seconds:int(s.seconds,0,180,0),length:int(s.length,120,480,240),gap:90};}
  function revised(last,a,r){return !last||last.answer.replace(/^暂时不确定；/,'')!==a||last.explanation!==r.trim();}
  const api={id:'opening',title,tasks,hints,films,labs,clock,plan,area,wall,motion,number,judge,answer,sanitize,revised};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.OpeningLesson=api;
})(typeof window!=='undefined'?window:globalThis);
