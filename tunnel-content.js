(function(root){
 'use strict';
 const id='tunnel',title='隧道口的两张计时单';
 const tasks=[
  {title:'先把计时说清楚',context:'区分车头到入口、车头到出口、车尾到出口；认识匀速、车长、路程和单位，给计时规定明确的起止事件。'},
  {title:'跟住同一个点',context:'用可暂停的侧视模型追踪车头，解释整列通过时为何走了隧道长加车长；改变长度与速度，检查起止位置。'},
  {title:'两份记录一起读',context:'同一列车以相同速度匀速通过两条隧道，从两份完整通过记录推导车速和车长，并代回两份记录。'},
  {title:'换一份现场记录',context:'站台日志、两列车相向通过和速度条件改变三种任务，按需独立处理；不预标方法，不自动判定掌握。'}
 ];
 const defaults={length:80,tunnel:120,speed:10};
 function valid(m){if(!m||![m.length,m.tunnel,m.speed].every(Number.isFinite)||m.length<=0||m.tunnel<0||m.speed<=0)throw RangeError('invalid train model');return m;}
 function landmarks(m){valid(m);return {entry:0,headExit:m.tunnel/m.speed,clear:(m.tunnel+m.length)/m.speed};}
 function position(m,time){valid(m);if(!Number.isFinite(time)||time<0)throw RangeError('invalid elapsed time');const head=m.speed*time,tail=head-m.length;return {head,tail,travel:head,remaining:Math.max(0,m.tunnel-tail),clear:tail>=m.tunnel-1e-9};}
 function solvePair(b1,t1,b2,t2){if(![b1,t1,b2,t2].every(Number.isFinite)||b1<0||b2<0||t1<=0||t2<=0||t1===t2)return null;const speed=(b2-b1)/(t2-t1),length=speed*t1-b1;return speed>0&&length>0?{speed,length}:null;}
 function kmh(value){if(!Number.isFinite(value)||value<0)throw RangeError('invalid speed');return value*5/18;}
 function meeting(a,b,va,vb){if(![a,b,va,vb].every(Number.isFinite)||a<=0||b<=0||va<=0||vb<=0)throw RangeError('invalid meeting');return (a+b)/(va+vb);}
 const panels=['units','proof1','hint2','compare','proof2','transfer-0','transfer-1','transfer-2'];
 function sanitize(raw){const r=raw&&typeof raw==='object'?raw:{},allowed=(v,lo,hi,step,d)=>Number.isInteger(v)&&v>=lo&&v<=hi&&(v-lo)%step===0?v:d;
 const length=allowed(r.length,40,200,20,80),tunnel=allowed(r.tunnel,80,400,40,120),speed=[5,10,20].includes(r.speed)?r.speed:10,max=(length+tunnel)/speed;
 return {page:allowed(r.page,0,3,1,0),length,tunnel,speed,time:Number.isFinite(r.time)?Math.max(0,Math.min(max,r.time)):0,aligned:r.aligned===true,open:panels.filter(k=>Array.isArray(r.open)&&r.open.includes(k))};}
 const api={id,title,tasks,defaults,valid,landmarks,position,solvePair,kmh,meeting,sanitize};if(typeof module==='object'&&module.exports)module.exports=api;else root.Tunnel=api;
})(typeof window==='object'?window:globalThis);
