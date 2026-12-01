'use strict';
(function(root){
  const title='分装侦探：余数怎样帮你锁定总数？';
  const tasks=[
    {title:'两种装法，都余2件',context:'同一批零件，每盒6件余2件；每盒8件也余2件。总数大于30、小于60，且零件不可拆。总数是多少？'},
    {title:'余数变了，线索还在吗',context:'另一批零件，每盒6件余4件；每盒8件余6件。总数大于30、小于60。总数是多少？'},
    {title:'接驳站的时间窗',context:'甲线08:03首班，此后每9分钟一班；乙线08:06首班，此后每12分钟一班。严格在08:40之后、09:10之前，两线何时同时发车？'}
  ];
  const hints=[
    ['想把“有余数”变成“恰好分完”，同一批零件可以统一怎样处理？','两种装法都余2件。暂时拿走2件后，剩下的数应同时是6和8的倍数；最后别忘了还原总数。'],
    ['两种装法的余数不同，分别还差几件才能装满最后一盒？','每盒6件余4件，差2件；每盒8件余6件，也差2件。先统一补2件，再找同时能整装的数。'],
    ['把时刻换成从08:00起经过的分钟数。两条线的发车分钟数各有什么规律？','甲线发车时，经过分钟数除以9余3；乙线除以12余6。统一补上多少分钟，两边就都变成整倍数？']
  ];
  function integer(v){const s=String(v??'').trim().replace(/[０-９]/g,c=>String(c.charCodeAt(0)-65296));return /^\d{1,3}$/.test(s)?Number(s):null;}
  function pack(n,capacity){if(!Number.isInteger(n)||n<0||n>100||![4,6,8,9,12].includes(capacity))throw new RangeError('pack bounds');return {full:Math.floor(n/capacity),remainder:n%capacity};}
  function matches(i,n){if(![0,1].includes(i)||!Number.isInteger(n))return false;const r=i===0?[2,2]:[4,6];return n>30&&n<60&&n%6===r[0]&&n%8===r[1];}
  function transform(i,n,mode){if(![0,1].includes(i)||!Number.isInteger(n)||n<31||n>59||!(i===0?['raw','take']:['raw','take','add']).includes(mode))throw new RangeError('experiment');const delta=mode==='raw'?0:mode==='add'?2:i===0?-2:-4;return {original:n,delta,total:n+delta,ghosts:Math.max(delta,0)};}
  function clock(t){if(!Number.isInteger(t)||t<0||t>80)throw new RangeError('minute 0..80');const m=480+t;return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');}
  function departure(t){clock(t);return {a:t>=3&&(t-3)%9===0,b:t>=6&&(t-6)%12===0,inWindow:t>40&&t<70};}
  function clockValue(v){const s=String(v??'').trim().replace(/[０-９]/g,c=>String(c.charCodeAt(0)-65296)).replace(/：/g,':');const m=/^(\d{1,2}):(\d{1,2})$/.exec(s);if(!m||Number(m[1])>23||Number(m[2])>59)return null;return Number(m[1])*60+Number(m[2]);}
  function judge(i,v){if(i===2){const n=clockValue(v);return n===null?null:n===546;}if(![0,1].includes(i))return null;const n=integer(v);return n===null?null:matches(i,n);}
  function sanitize(raw){const v=raw&&typeof raw==='object'?raw:{},text=x=>typeof x==='string'?x.slice(0,600):'',list=(x,fn)=>Array.from({length:3},(_,i)=>fn(Array.isArray(x)?x[i]:undefined)),bounded=(x,min,max,d)=>Number.isInteger(x)&&x>=min&&x<=max?x:d;return {page:bounded(v.page,0,3,0),answers:list(v.answers,text),reasons:list(v.reasons,text),hints:list(v.hints,x=>bounded(x,0,2,0)),trial:[bounded(v.trial?.[0],31,59,38),bounded(v.trial?.[1],31,59,40)],mode:[['raw','take'].includes(v.mode?.[0])?v.mode[0]:'raw',['raw','take','add'].includes(v.mode?.[1])?v.mode[1]:'raw'],minute:bounded(v.minute,0,80,0)};}
  function revised(last,answer,reason){return !last||last.answer.replace(/^暂时不确定；/,'')!==answer.trim()||last.explanation!==reason.trim();}
  const L={id:'remainders',title,tasks,hints,integer,pack,matches,transform,clock,departure,clockValue,judge,sanitize,revised};root.RemaindersLesson=L;if(typeof module!=='undefined'&&module.exports)module.exports=L;
})(typeof window!=='undefined'?window:globalThis);
