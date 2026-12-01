'use strict';
(function(root){
  const title='明明跑得更快，为什么还没追上？';
  const tasks=[
    {title:'不是各跑多远，而是差距缩小多快',context:'直线同向骑行，此刻B在A前方120米。从此刻计时，A恒为6米/秒，B恒为4米/秒，无停留。A第一次追上B需要多少秒？'},
    {title:'回到起点，就算追上了吗？',context:'400米环形跑道，同一位置同时出发并始终同向。A恒为5米/秒，B恒为3米/秒。排除出发时的重合，A第一次从后面再次追上B是出发后多少秒？'},
    {title:'一张停留记录，答案变了吗？',context:'直线同向补给车，计时开始B在A前方60米。A在0至20秒以5米/秒行进，20至38秒停留，38秒后恢复5米/秒；B全程3米/秒。忽略加减速，用时包含停留，A首次追上B在出发后第几秒？'}
  ];
  const hints=[
    ['再过1秒，两个人都向前走了。原来的120米差距会减少多少，而不是A单独走了多少？','A多走6−4＝2米，每秒差距少2米。把要补上的120米按每秒缩短2米来计算。'],
    ['同处跑道上的一个位置，不等于从出发起走的总路程相等。第一次从后面再次追上时，多跑了多少？','把跑道沿着行进方向展开。A比B多走一整圈400米才第一次再次同位；每秒多走5−3＝2米。'],
    ['先检查暂停开始前有没有追上。停留时B还在走，这段差距会怎样变化？','先求第20秒还差多少；再加上B在18秒停留期间走的路程。恢复后才重新按每秒缩小2米计算。总时间还要包含前两段。']
  ];
  const limits=[90,240,90],goals=[60,200,75];
  function time(t,max){if(!Number.isInteger(t)||t<0||t>max)throw new RangeError('integer seconds');}
  function straight(t){time(t,90);const a=6*t,b=120+4*t;return {t,a,b,gap:b-a};}
  function ring(t){time(t,400);const a=5*t,b=3*t,gain=a-b;return {t,a,b,aPosition:a%400,bPosition:b%400,gain,same:gain%400===0,first:t===200};}
  function stop(t){time(t,90);const a=5*Math.min(t,20)+5*Math.max(0,t-38),b=60+3*t;return {t,a,b,gap:b-a,phase:t<20?0:t<38?1:2};}
  function gapStatus(i,t){if(i!==0&&i!==2)throw new RangeError('linear stage');const d=(i===0?straight:stop)(t);if(d.gap<0)return 'A已追上并领先'+(-d.gap)+'米；此后领先距离每秒增加2米。';return (i===2?['A、B都在走，差距每秒缩小2米。','A停着，B继续走，差距每秒增加3米。','A重新出发，差距每秒缩小2米。'][d.phase]:'每秒A前进6米，B前进4米，差距每秒缩小2米。')+' '+(d.gap>0?'此刻A仍落后'+d.gap+'米。':d.gap===0?'两人第一次同位；差距恰好为0。':'A已追上并领先'+(-d.gap)+'米。');}
  function number(v){const s=String(v??'').trim().replace(/[０-９]/g,c=>String(c.charCodeAt(0)-65296)).replace(/．/g,'.');return /^\d{1,3}(?:\.\d{1,2})?$/.test(s)?Number(s):null;}
  function judge(i,v){if(![0,1,2].includes(i))return null;const n=number(v);return n===null?null:n===goals[i];}
  function sanitize(raw){const v=raw&&typeof raw==='object'?raw:{},txt=x=>typeof x==='string'?x.slice(0,600):'',list=(a,fn)=>Array.from({length:3},(_,i)=>fn(Array.isArray(a)?a[i]:undefined,i)),bound=(x,min,max,d)=>Number.isInteger(x)&&x>=min&&x<=max?x:d;return {page:bound(v.page,0,3,0),answers:list(v.answers,txt),reasons:list(v.reasons,txt),hints:list(v.hints,x=>bound(x,0,2,0)),seconds:list(v.seconds,(x,i)=>bound(x,0,limits[i],0))};}
  function revised(last,answer,reason){return !last||last.answer.replace(/^暂时不确定；/,'')!==answer.trim()||last.explanation!==reason.trim();}
  const L={id:'catchup',title,tasks,hints,limits,goals,straight,ring,stop,gapStatus,number,judge,sanitize,revised};root.CatchupLesson=L;if(typeof module!=='undefined'&&module.exports)module.exports=L;
})(typeof window!=='undefined'?window:globalThis);
