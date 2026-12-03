(function(root){
 'use strict';
 const id='clockhands',title='钟楼里的两根指针';
 const tasks=[
  {title:'10点25分的钟面',context:'正常匀速走动的12小时制钟表，10点25分，求时针与分针的较小夹角（0°至180°）。可先估计，再解释依据。'},
  {title:'拨动时刻，解释夹角',context:'观察两根指针联动，从一周360°推导各自速度，再从共同起点比较位置；区分两种角和近似读数。'},
  {title:'等下一次重合',context:'从10点25分起，多久后两针第一次重合？讲解另用12点10分比较顺时针追赶角与较小夹角。'},
  {title:'灯塔的两束光',context:'同一中心两束理想光线顺时针匀速旋转。初始从正北顺时针量，A在30°，每秒3°；B在150°，每秒1°。从这一刻起，第一次指向完全相反方向需要多少秒？不计光束宽度。'}
 ];
 const starts=[{label:'10:25',seconds:37500,max:2400},{label:'12:10',seconds:600,max:3600}];
 function number(n,min=0,max=86400){if(!Number.isFinite(n)||n<min||n>max)throw RangeError('finite value in model range required');return n;}
 const mod=n=>((n%360)+360)%360;
 function clock(seconds){number(seconds);const hour=mod(seconds/120),minute=mod(seconds/10),difference=Math.abs(hour-minute);return {hour,minute,difference,small:Math.min(difference,360-difference),large:Math.max(difference,360-difference)};}
 function catchTime(start){const a=clock(start),gap=mod(a.hour-a.minute);return (gap===0?360:gap)*120/11;}
 function chase(start,elapsed){number(elapsed,0,7200);const a=clock(start),gap=mod(a.hour-a.minute)||360,gain=elapsed*11/120;return {initialGap:gap,gain,remaining:gap-gain,next:catchTime(start),...clock(start+elapsed)};}
 function beams(seconds){number(seconds,0,180);const a=mod(30+3*seconds),b=mod(150+seconds),difference=Math.abs(a-b);return {a,b,small:Math.min(difference,360-difference),gain:2*seconds,firstOpposite:150};}
 function increments(minutes){number(minutes,0,10);return {minutes,minute:6*minutes,hour:.5*minutes,gain:(6-.5)*minutes};}
 function stamp(seconds,precise=false){number(seconds);const rounded=precise?Math.round(seconds*10)/10:Math.floor(seconds+1e-8),day=rounded%43200,h=Math.floor(day/3600)||12,m=Math.floor(day%3600/60),s=day%60;return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}${s?':'+(precise?s.toFixed(1).padStart(4,'0'):String(Math.floor(s)).padStart(2,'0')):''}`;}
 function sanitize(raw){const r=raw&&typeof raw==='object'?raw:{},integer=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max?n:0,limit=(n,max,d)=>Number.isFinite(n)?Math.max(0,Math.min(max,n)):d,scenario=integer(r.scenario,1);return {page:integer(r.page,3),time:limit(r.time,43200,37500),layer:integer(r.layer,2),scenario,elapsed:limit(r.elapsed,starts[scenario].max,0),beam:limit(r.beam,180,0),delta:Number.isInteger(r.delta)&&r.delta>=1&&r.delta<=10?r.delta:1,open:['hint','chase','extension','beam-lab','beam-proof','method','mixed','mixed-a','mixed-b'].filter(k=>Array.isArray(r.open)&&r.open.includes(k))};}
 const api={id,title,tasks,starts,mod,clock,catchTime,chase,beams,increments,stamp,sanitize};if(typeof module==='object'&&module.exports)module.exports=api;else root.Clockhands=api;
})(typeof window==='object'?window:globalThis);
