'use strict';
(function(root){
  const title='耀西的倒带营救：从终点找回起点';
  const ops={triple:{text:'×3',run:n=>n*3},addSix:{text:'＋6',run:n=>n+6},halve:{text:'÷2',run:n=>n/2}};
  const reverseOrder=['triple','addSix','halve'];
  function validOrder(order){return Array.isArray(order)&&order.length<=3&&new Set(order).size===order.length&&order.every(id=>Object.hasOwn(ops,id));}
  function rewind(order){if(!validOrder(order))throw new TypeError('invalid operation order');return order.reduce((values,id)=>[...values,ops[id].run(values.at(-1))],[8]);}
  function forward(n){if(!Number.isFinite(n))throw new TypeError('finite starting value required');return [n,n*2,n*2-6,(n*2-6)/3];}
  function correctOrder(order){return validOrder(order)&&order.length===3&&order.every((id,i)=>id===reverseOrder[i]);}
  function integer(value){const s=String(value??'').trim().replace(/[０-９]/g,c=>String(c.charCodeAt(0)-65296));return /^\d{1,4}$/.test(s)?Number(s):null;}
  function time(value){const s=String(value??'').trim().replace(/[０-９]/g,c=>String(c.charCodeAt(0)-65296)).replace('：',':');if(!/^\d{1,2}:\d{2}$/.test(s))return null;const [h,m]=s.split(':').map(Number);return h<24&&m<60?h*60+m:null;}
  function clock(minutes){if(!Number.isInteger(minutes)||minutes<0||minutes>=1440)throw new RangeError('time outside one day');return String(Math.floor(minutes/60)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0');}
  const deadline=19*60+30,durations=[15,25,10];
  function itinerary(start){if(!Number.isInteger(start)||start<0||start+50>=1440)throw new RangeError('same-day itinerary required');return durations.reduce((a,d)=>[...a,a.at(-1)+d],[start]);}
  const tasks=[{title:'倒带前先预测',context:'耀西把能量数先乘2，再加4，终点是18。先独立判断起点，再逐步撤销操作。'},{title:'倒带卡片顺序',context:'原路依次×2、−6、÷3，终点为8。安排逆向操作，再把结果正向代回检查。'},{title:'没有机关的时间安排',context:'19:30演出开始，步行15分钟、公交25分钟、入座准备10分钟按次序进行；不计等待，求同一天最晚出发时间。'}];
  const bonusChoices=[{id:'unique',text:'只能是23，因为23去掉个位后是20。'},{id:'many',text:'不能唯一确定；20到29都可能。'}];
  function sanitize(raw){const v=raw&&typeof raw==='object'?raw:{},text=x=>typeof x==='string'?x.slice(0,600):'',step=(x,max)=>Number.isInteger(x)&&x>=0&&x<=max?x:0;return {coldAnswer:text(v.coldAnswer),coldReason:text(v.coldReason),demoStep:step(v.demoStep,2),labOrder:validOrder(v.labOrder)?[...v.labOrder]:[],labReason:text(v.labReason),transferTime:text(v.transferTime),transferReason:text(v.transferReason),timelineStep:step(v.timelineStep,3),bonusChoice:bonusChoices.some(c=>c.id===v.bonusChoice)?v.bonusChoice:'',bonusFirst:v.bonusFirst&&bonusChoices.some(c=>c.id===v.bonusFirst.choice)?{choice:v.bonusFirst.choice}:null};}
  function revised(last,answer,reason){return !last||last.answer.replace(/^暂时不确定；/,'')!==answer.trim()||last.explanation!==reason.trim();}
  const L={id:'rewind',title,ops,reverseOrder,validOrder,rewind,forward,correctOrder,integer,time,clock,deadline,durations,itinerary,tasks,bonusChoices,sanitize,revised};root.RewindLesson=L;if(typeof module!=='undefined'&&module.exports)module.exports=L;
})(typeof window!=='undefined'?window:globalThis);
