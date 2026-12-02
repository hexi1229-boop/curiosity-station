'use strict';
(function(root){
  const title='酷霸的五盏灯：这次能全部点亮吗？';
  const sum=bits=>bits.reduce((n,x)=>n+x,0);
  const validBits=bits=>Array.isArray(bits)&&bits.length>=2&&bits.length<=8&&bits.every(x=>x===0||x===1);
  function flip(bits,indices,amount=2){if(!validBits(bits)||!Number.isInteger(amount)||amount<1||amount>bits.length||!Array.isArray(indices)||indices.length!==amount||new Set(indices).size!==amount||!indices.every(i=>Number.isInteger(i)&&i>=0&&i<bits.length))return null;return bits.map((x,i)=>indices.includes(i)?1-x:x);}
  const parity=n=>n%2===0?'偶数':'奇数';
  const initial=start=>[start,0,0,0,0];
  function board(start,raw={}){const v=raw&&typeof raw==='object'?raw:{},bits=validBits(v.bits)&&v.bits.length===5&&sum(v.bits)%2===start?[...v.bits]:initial(start),selected=Array.isArray(v.selected)&&v.selected.length<=2&&new Set(v.selected).size===v.selected.length&&v.selected.every(i=>Number.isInteger(i)&&i>=0&&i<5)?[...v.selected]:[],trail=Array.isArray(v.trail)&&v.trail.length>0&&v.trail.length<=32&&v.trail.every((n,i,a)=>Number.isInteger(n)&&n>=0&&n<=5&&n%2===start&&(!i||Math.abs(n-a[i-1])<=2))&&v.trail.at(-1)===sum(bits)?[...v.trail]:[sum(bits)];return {bits,selected,trail};}
  function apply(board){const next=flip(board.bits,board.selected);if(!next)return null;return {bits:next,selected:[],trail:[...board.trail,sum(next)].slice(-32)};}
  function jump(at,delta){return Number.isInteger(at)&&at>=0&&at<=12&&[-2,2].includes(delta)&&at+delta>=0&&at+delta<=12?at+delta:null;}
  const cases=[{name:'两盏都灭',bits:[0,0],delta:2},{name:'一亮一灭',bits:[1,0],delta:0},{name:'两盏都亮',bits:[1,1],delta:-2}];
  const coldChoices=[{id:'possible',text:'能全部点亮。'},{id:'impossible',text:'不能全部点亮。'}];
  const proofChoices=[{id:'count',text:'亮灯的数量始终不变。'},{id:'parity',text:'亮灯数的奇偶性始终不变，数量可以改变。'},{id:'increase',text:'每次亮灯数一定增加 2。'}];
  const startChoices=[{id:'one',text:'全灭起步到不了5盏；先亮1盏起步可以。'},{id:'both',text:'两种起点都能到5盏。'},{id:'neither',text:'两种起点都到不了5盏。'}];
  const transferChoices=[{id:'eleven',text:'能到11号出口，不能到10号出口。'},{id:'ten',text:'能到10号出口，不能到11号出口。'},{id:'both',text:'两个出口都能到。'},{id:'neither',text:'两个出口都不能到。'}];
  const bonusChoices=[{id:'possible',text:'可以，但要找出一条确实可行的操作路线。'},{id:'impossible',text:'不可以，翻灯总会保持亮灯数的奇偶性。'}];
  const bonusMoves=[[0,1,2],[0,1,3],[0,2,3],[1,2,3]];
  function bonusState(step){if(!Number.isInteger(step)||step<0||step>4)throw new RangeError('step must be 0 to 4');let bits=[0,0,0,0];for(let i=0;i<step;i++)bits=flip(bits,bonusMoves[i],3);return bits;}
  const tasks=[{title:'酷霸的五灯机关',context:'5盏灯全灭；每次必须翻转2盏不同的灯，亮变灭、灭变亮。预测能否全部点亮，再尝试。'},{title:'幽灵王改变了起点',context:'穷尽一次翻转的3种亮灯数变化；分清数量与奇偶性。比较0盏亮和1盏亮起步到5盏的可达性。'},{title:'换成传送轨道',context:'0至12号轨道，从3出发，每次向左或右恰跳2格、不越界，判断10号与11号出口，并解释或构造路线。'}];
  function sanitize(raw){const v=raw&&typeof raw==='object'?raw:{},text=x=>typeof x==='string'?x.slice(0,600):'',choice=(x,list)=>list.some(c=>c.id===x)?x:'',start=v.start===1?1:0,position=Number.isInteger(v.position)&&v.position>=0&&v.position<=12&&v.position%2===1?v.position:3,route=Array.isArray(v.route)&&v.route.length>0&&v.route.length<=32&&v.route.at(-1)===position&&v.route.every((x,i,a)=>Number.isInteger(x)&&x>=0&&x<=12&&x%2===1&&(!i||Math.abs(x-a[i-1])===2))?[...v.route]:[position];return {coldChoice:choice(v.coldChoice,coldChoices),coldReason:text(v.coldReason),cold:board(0,v.cold),start,lab:board(start,v.lab),caseIndex:[0,1,2].includes(v.caseIndex)?v.caseIndex:0,caseFlipped:v.caseFlipped===true,proofChoice:choice(v.proofChoice,proofChoices),startChoice:choice(v.startChoice,startChoices),proofReason:text(v.proofReason),position,route,transferChoice:choice(v.transferChoice,transferChoices),transferReason:text(v.transferReason),bonusChoice:choice(v.bonusChoice,bonusChoices),bonusFirst:v.bonusFirst&&bonusChoices.some(c=>c.id===v.bonusFirst.choice)?{choice:v.bonusFirst.choice}:null,bonusStep:Number.isInteger(v.bonusStep)&&v.bonusStep>=0&&v.bonusStep<=4?v.bonusStep:0};}
  function revised(last,answer,explanation){const legacy={'能做到，继续找操作顺序就行。':'能全部点亮。','做不到，可能有一个始终不变的限制。':'不能全部点亮。'},previous=last?.answer.replace(/^暂时不确定；/,'');return !last||(legacy[previous]||previous)!==answer.trim()||last.explanation!==explanation.trim();}
  const L={id:'parity',title,sum,validBits,flip,parity,initial,board,apply,jump,cases,coldChoices,proofChoices,startChoices,transferChoices,bonusChoices,bonusMoves,bonusState,tasks,sanitize,revised};root.ParityLesson=L;if(typeof module!=='undefined'&&module.exports)module.exports=L;
})(typeof window!=='undefined'?window:globalThis);
