'use strict';
(function(root){
  const title='路易吉的独立行动：这回先想哪一步？';
  const tasks=[
    {title:'仓库调拨',context:'甲、乙、丙仓库分别有3、4、5箱。每车从一个仓库取恰好2箱，送到另一个仓库；不拆箱、不增减库存。能否经过若干车后让每仓恰有4箱？'},
    {title:'联络时刻',context:'频道按A、B、C、D、E、A循环，每5分钟切换一次。08:00刚切到C；09:25这次切换完成后，停在哪个频道？'},
    {title:'出发名单',context:'编号A至F的6名伙伴任选3人组成一队，不分职务、不计顺序。A和B不能同队，其他搭配都允许。共有多少种不同队伍？'}
  ];
  const hints=[['一次运输后，三个仓库各改变了多少箱？只看总数够不够？','每个仓库一次只会增加2、减少2或不变。想想奇数与偶数。'],['先算经过了几次切换。08:00这一刻还没有发生后续切换。','5次切换会回到原频道；从C开始，处理完整循环后剩下的步数。'],['一队只看成员。你可以按是否包含A或B整理名单。','把队伍分成：有A无B、有B无A、A和B都没有。三类是否重叠？是否漏掉合法队伍？']];
  function integer(v){const s=String(v??'').trim().replace(/[０-９]/g,c=>String(c.charCodeAt(0)-65296));return /^\d{1,3}$/.test(s)?Number(s):null;}
  function validStock(xs){return Array.isArray(xs)&&xs.length===3&&xs.every(n=>Number.isInteger(n)&&n>=0)&&xs.reduce((a,b)=>a+b,0)===12;}
  function move(xs,a,b){if(!validStock(xs)||![0,1,2].includes(a)||![0,1,2].includes(b)||a===b||xs[a]<2)return null;const out=[...xs];out[a]-=2;out[b]+=2;return out;}
  function channel(step){if(!Number.isInteger(step)||step<0||step>17)throw new RangeError('step 0..17');return 'ABCDE'[(2+step)%5];}
  function clock(step){channel(step);const m=8*60+step*5;return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');}
  function teamKey(ids){if(!Array.isArray(ids)||ids.length!==3||new Set(ids).size!==3||!ids.every(x=>'ABCDEF'.includes(x)&&x.length===1))return null;return [...ids].sort().join('');}
  function allowed(ids){const key=teamKey(ids);return !!key&&!(key.includes('A')&&key.includes('B'));}
  function teams(){const out=[];for(let a=0;a<6;a++)for(let b=a+1;b<6;b++)for(let c=b+1;c<6;c++)out.push('ABCDEF'[a]+'ABCDEF'[b]+'ABCDEF'[c]);return out;}
  function judge(i,v){return i===0?(['yes','no'].includes(v)?v==='no':null):i===1?('ABCDE'.includes(v)&&v.length===1?v==='E':null):integer(v)===null?null:integer(v)===16;}
  function revised(last,answer,reason){return !last||last.answer.replace(/^暂时不确定；/,'')!==answer.trim()||last.explanation!==reason.trim();}
  function sanitize(raw){const v=raw&&typeof raw==='object'?raw:{},text=x=>typeof x==='string'?x.slice(0,600):'',list=(x,f)=>Array.from({length:3},(_,i)=>f(Array.isArray(x)?x[i]:undefined));return {page:Number.isInteger(v.page)&&v.page>=0&&v.page<=3?v.page:0,answers:list(v.answers,text),reasons:list(v.reasons,text),hints:list(v.hints,x=>[0,1,2].includes(x)?x:0),stock:validStock(v.stock)&&v.stock.every((n,i)=>n%2===[1,0,1][i])?[...v.stock]:[3,4,5],step:Number.isInteger(v.step)&&v.step>=0&&v.step<=17?v.step:0,selected:[...new Set((Array.isArray(v.selected)?v.selected:[]).filter(x=>typeof x==='string'&&x.length===1&&'ABCDEF'.includes(x)))].slice(0,3),found:[...new Set((Array.isArray(v.found)?v.found:[]).filter(x=>typeof x==='string'&&teamKey([...x])===x&&allowed([...x])))],all:v.all===true};}
  const L={id:'fieldwork',title,tasks,hints,integer,move,validStock,channel,clock,teamKey,allowed,teams,judge,revised,sanitize};root.FieldworkLesson=L;if(typeof module!=='undefined'&&module.exports)module.exports=L;
})(typeof window!=='undefined'?window:globalThis);
