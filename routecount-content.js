'use strict';
(function(root){
  const title='封住一个路口，少了多少条路线？';
  const tasks=[
    {title:'没有封路时',context:'从A到B，只沿网格向右或向上走，每次一段；需要向右4段、向上3段。共有多少条不同路线？'},
    {title:'封住的不是一条路线',context:'地图与走法不变，路口P在A向右2段、向上1段处。P不能经过；还有多少条从A到B的路线？'},
    {title:'换成研学安排',context:'上午5项、下午4项，各选1项；上午2项在室外、下午3项在室外。不能上下午都选室外。共有多少种全天安排？'}
  ];
  const hints=[['走到一个路口前，最后一段可能从哪里来？','来自左边和来自下边的路线不会是同一条；分别数完再相加。'],['先想：所有原路线中，哪些会被这次封路排除？','经过P的路线，都能在P拆成前、后两段；每种前段能接多少种后段？'],['先说清什么算一种全天安排，再找不符合规则的安排。','先暂不考虑限制，每个上午活动可配4个下午活动；再找出上午、下午都在室外的安排。']];
  function integer(v){const s=String(v??'').trim().replace(/[０-９]/g,c=>String(c.charCodeAt(0)-65296));return /^\d{1,3}$/.test(s)?Number(s):null;}
  function size(w,h){if(!Number.isInteger(w)||!Number.isInteger(h)||w<0||h<0||w>6||h>6)throw new RangeError('grid 0..6');}
  function routes(w,h){size(w,h);const out=[];function go(x,y,s){if(x===w&&y===h){out.push(s);return;}if(x<w)go(x+1,y,s+'R');if(y<h)go(x,y+1,s+'U');}go(0,0,'');return out;}
  function points(s){if(typeof s!=='string'||!/^[RU]{0,12}$/.test(s))throw new RangeError('route');const out=[[0,0]];let x=0,y=0;for(const c of s){if(c==='R')x++;else y++;out.push([x,y]);}return out;}
  function passes(s,p){return points(s).some(([x,y])=>x===p[0]&&y===p[1]);}
  function counts(w,h,blocked=null){size(w,h);if(blocked&&(!Array.isArray(blocked)||blocked.length!==2||!blocked.every(Number.isInteger)||blocked[0]<0||blocked[0]>w||blocked[1]<0||blocked[1]>h))throw new RangeError('blocked node');const a=Array.from({length:h+1},()=>Array(w+1).fill(0));for(let y=0;y<=h;y++)for(let x=0;x<=w;x++)a[y][x]=blocked&&blocked[0]===x&&blocked[1]===y?0:x===0&&y===0?1:(x?a[y][x-1]:0)+(y?a[y-1][x]:0);return a;}
  const morning=[{name:'植物观察',out:true},{name:'定向寻标',out:true},{name:'陶艺',out:false},{name:'机器人',out:false},{name:'版画',out:false}];
  const afternoon=[{name:'河岸调查',out:true},{name:'草坪运动',out:true},{name:'观鸟',out:true},{name:'天文馆',out:false}];
  function schedule(a,b){return Number.isInteger(a)&&a>=0&&a<5&&Number.isInteger(b)&&b>=0&&b<4?!(morning[a].out&&afternoon[b].out):null;}
  function judge(i,v){const n=integer(v);return !Number.isInteger(i)||i<0||i>2||n===null?null:n===[35,17,14][i];}
  function validTrail(s){return typeof s==='string'&&/^[RU]{0,7}$/.test(s)&&[...s].filter(c=>c==='R').length<=4&&[...s].filter(c=>c==='U').length<=3;}
  function sanitize(raw){const v=raw&&typeof raw==='object'?raw:{},text=x=>typeof x==='string'?x.slice(0,600):'',list=(x,fn)=>Array.from({length:3},(_,i)=>fn(Array.isArray(x)?x[i]:undefined)),n=(x,max,def=0)=>Number.isInteger(x)&&x>=0&&x<=max?x:def;
    return {page:n(v.page,3),answers:list(v.answers,text),reasons:list(v.reasons,text),hints:list(v.hints,x=>n(x,2)),layer:n(v.layer,7),trail:validTrail(v.trail)?v.trail:'',node:Array.isArray(v.node)&&v.node.length===2&&v.node.every(Number.isInteger)&&v.node[0]>=0&&v.node[0]<=4&&v.node[1]>=0&&v.node[1]<=3?v.node:[1,1],prefix:n(v.prefix,2),suffix:n(v.suffix,5),mode:['through','avoid'].includes(v.mode)?v.mode:'through',avoid:n(v.avoid,16),selected:Array.isArray(v.selected)&&v.selected.length===2&&schedule(v.selected[0],v.selected[1])!==null?v.selected:[0,0]};
  }
  function revised(last,answer,reason){return !last||last.answer.replace(/^暂时不确定；/,'')!==answer.trim()||last.explanation!==reason.trim();}
  const L={id:'routecount',title,tasks,hints,integer,routes,points,passes,counts,morning,afternoon,schedule,judge,validTrail,sanitize,revised};root.RoutecountLesson=L;if(typeof module!=='undefined'&&module.exports)module.exports=L;
})(typeof window!=='undefined'?window:globalThis);
