'use strict';
(function(root){
  const title='路易吉的组队名册：换个顺序，算不算新队？';
  const people=[{id:'l',name:'路易吉',mark:'L',color:'#31834d'},{id:'m',name:'马里奥',mark:'M',color:'#b74638'},{id:'p',name:'碧姬公主',mark:'P',color:'#a74b7d'},{id:'t',name:'奇诺比奥',mark:'T',color:'#4b739e'}];
  const ids=people.map(p=>p.id),stations=['晨光','海湾','森林','山顶','港口'];
  function ordered(n){if(!Number.isInteger(n)||n<2||n>20)throw new RangeError('n must be an integer 2..20');const out=[];for(let a=0;a<n;a++)for(let b=0;b<n;b++)if(a!==b)out.push([a,b]);return out;}
  function teams(n){return ordered(n).filter(([a,b])=>a<b);}
  function pair(a,b){if(!ids.includes(a)||!ids.includes(b)||a===b)return null;return ids.indexOf(a)<ids.indexOf(b)?a+b:b+a;}
  function meaning(a,b,roles=false){return pair(a,b)?roles?a+b:pair(a,b):null;}
  function permutations(xs){return xs.length?xs.flatMap((x,i)=>permutations(xs.filter((_,j)=>i!==j)).map(rest=>[x,...rest])):[[]];}
  const tasks=[{title:'两人一队，名册换序算新队吗？',context:'路易吉、马里奥、碧姬公主、奇诺比奥，任选不同的两人组队，不分职务、不计先后。求不同队伍数。'},{title:'改成两个职务，为什么不能再除以2？',context:'同样4人，任一人都能当领航员或通讯员，一人不能兼任。求不同职务安排，交换职务算不同方案。'},{title:'基地连接：一条双向线路与一次定向任务',context:'5个基地；每两个不同基地之间共用1条双向直达线路。另统计选1个发送基地和1个不同接收基地的任务安排。分别求数量，不计中转。'}];
  const choices=[{id:'ordered',text:'保留12种：换了职务，就是不同安排。'},{id:'halve',text:'除以2得6种：只要是同两人，就算重复。'}];
  function integer(v){const s=String(v??'').trim().replace(/[０-９]/g,c=>String(c.charCodeAt(0)-65296));return /^\d{1,3}$/.test(s)?Number(s):null;}
  function sanitize(raw){const v=raw&&typeof raw==='object'?raw:{},text=x=>typeof x==='string'?x.slice(0,600):'',selection=x=>typeof x==='string'&&x.length===2&&pair(x[0],x[1])?x:'lm';return {page:Number.isInteger(v.page)&&v.page>=0&&v.page<=3?v.page:0,guess:text(v.guess),coldReason:text(v.coldReason),selected:selection(v.selected),found:[...new Set((Array.isArray(v.found)?v.found:[]).filter(x=>typeof x==='string'&&x.length===2&&pair(x[0],x[1])===x))].slice(0,6),showAll:!!v.showAll,rolePair:selection(v.rolePair),roleChoice:choices.some(c=>c.id===v.roleChoice)?v.roleChoice:'',roleReason:text(v.roleReason),links:text(v.links),missions:text(v.missions),transferReason:text(v.transferReason),hintOpen:!!v.hintOpen,mapMode:v.mapMode==='missions'?'missions':'links',bonusOpen:!!v.bonusOpen,bonusIndex:Number.isInteger(v.bonusIndex)&&v.bonusIndex>=0&&v.bonusIndex<6?v.bonusIndex:0};}
  function revised(last,answer,reason){return !last||last.answer.replace(/^暂时不确定；/,'')!==answer.trim()||last.explanation!==reason.trim();}
  const L={id:'pairing',title,people,stations,ordered,teams,pair,meaning,permutations,tasks,choices,integer,sanitize,revised};root.PairingLesson=L;if(typeof module!=='undefined'&&module.exports)module.exports=L;
})(typeof window!=='undefined'?window:globalThis);
