(function(root){
  'use strict';
  const id='packingnotes',title='仓库里的两张分装单';
  const tasks=[
    {title:'核对同一袋零件',context:'A记录每6个装一盒余2个，B记录每9个装一盒余4个。两次都把同一袋零件尽量装满盒。'},
    {title:'换一项条件后找全',context:'新条件：每6个一盒余2，每9个一盒余5；总数20至60，含两端。证明符合条件的总数全部有哪些。'},
    {title:'从设备日志安排交接',context:'最初连续三次信号：A在2、10、18分钟，B在6、18、30分钟；各自固定间隔继续。交接窗口20至70分钟，含两端，需同一时刻发信号。'}
  ];
  function integer(n,min,max){if(!Number.isInteger(n)||n<min||n>max)throw new RangeError('integer outside lesson bounds');return n;}
  function pack(n,size){integer(n,0,10000);integer(size,1,1000);return {boxes:Math.floor(n/size),rest:n%size};}
  function fits(n,rest){integer(n,0,10000);integer(rest,0,8);return n>0&&n%6===2&&n%9===rest;}
  function pattern(rest){integer(rest,0,8);return Array.from({length:18},(_,i)=>i+1).filter(n=>fits(n,rest));}
  function band(index){integer(index,0,3);return Array.from({length:18},(_,i)=>{const n=index*18+i+1;return {n,a:n%6===2,b:n%9===5,both:fits(n,5),inWindow:n>=20&&n<=60};});}
  function schedule(offset){if(![5,6].includes(offset))throw new RangeError('unsupported log start');const a=[],b=[];for(let t=2;t<=72;t+=8)a.push(t);for(let t=offset;t<=72;t+=12)b.push(t);const joint=a.filter(t=>b.includes(t));return {a,b,joint,window:joint.filter(t=>t>=20&&t<=70)};}
  function event(time,offset){integer(time,0,72);const events=schedule(offset);return {a:events.a.includes(time),b:events.b.includes(time),inWindow:time>=20&&time<=70};}
  function sanitize(raw){const v=raw&&typeof raw==='object'?raw:{},num=(key,min,max,def)=>Number.isInteger(v[key])?Math.min(max,Math.max(min,v[key])):def;return {page:num('page',0,2,0),probe:num('probe',1,60,14),split:v.split===true,band:num('band',0,3,0),cell:num('cell',1,18,14),offset:v.offset===5?5:6,time:num('time',0,72,20),opened:[0,1,2].map(i=>v.opened?.[i]===true),hint:v.hint===true};}
  const api={id,title,tasks,pack,fits,pattern,band,schedule,event,sanitize};
  if(typeof module==='object'&&module.exports)module.exports=api;else root.PackingNotes=api;
})(typeof window==='object'?window:globalThis);
