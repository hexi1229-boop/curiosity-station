'use strict';
(function(root){
  const title='冬奇刚的木桶机关：第2026桶里是什么？',MAX=999999;
  const pattern=['banana','star','banana','shield'],names={banana:'香蕉',star:'星星',shield:'盾牌'};
  function integer(value){const s=String(value??'').trim().replace(/[０-９]/g,c=>String(c.charCodeAt(0)-65296));return /^\d{1,6}$/.test(s)?Number(s):null;}
  const valid=(n,min=1)=>Number.isInteger(n)&&n>=min&&n<=MAX;
  function locate(n){if(!valid(n))throw new RangeError('barrel number must be 1 to 999999');const q=Math.floor(n/4),r=n%4,slot=r||4;return {n,q,r,slot,group:Math.ceil(n/4),item:pattern[slot-1]};}
  function platform(jumps){if(!valid(jumps,0))throw new RangeError('jump count must be 0 to 999999');return (2*jumps)%6+1;}
  function periodWitness(p){if(!Number.isInteger(p)||p<1||p>4)throw new RangeError('period must be 1 to 4');for(let i=0;i<4;i++)if(pattern[i]!==pattern[(i+p)%4])return {left:i+1,right:i+p+1,a:pattern[i],b:pattern[(i+p)%4]};return null;}
  const itemChoices=['banana','star','shield'].map(id=>({id,text:names[id]}));
  const transferChoices=[1,3,5,4].map(n=>({id:String(n),text:n+'号平台'}));
  const bonusChoices=[{id:'two',text:'2桶：香蕉隔一桶又出现了。'},{id:'four',text:'4桶：要让整段顺序一起重复。'}];
  const tasks=[{title:'先预测第18桶',context:'规则给定：从第1桶起，按香蕉、星星、香蕉、盾牌不断循环。预测第18桶，再投桶观察。'},{title:'第2026桶与余数为0',context:'按完整的4桶一组拆开编号，解释商和余数，判断第2028桶；余数0表示当前完整组的末尾。'},{title:'六个平台，几跳才一轮',context:'6个平台顺时针编号；第0次跳跃站1号，每次顺时针跳2格。判断跳2026次后的落点，并说明实际循环与起点。'}];
  function sanitize(raw){const v=raw&&typeof raw==='object'?raw:{},text=x=>typeof x==='string'?x.slice(0,600):'',choice=(x,list)=>list.some(c=>c.id===x)?x:'';return {coldChoice:choice(v.coldChoice,itemChoices),coldReason:text(v.coldReason),throws:valid(v.throws,0)?v.throws:0,labN:valid(v.labN)?v.labN:18,labInput:typeof v.labInput==='string'?v.labInput.slice(0,6):'18',zeroChoice:choice(v.zeroChoice,itemChoices),labReason:text(v.labReason),jumps:valid(v.jumps,0)?v.jumps:0,transferChoice:choice(v.transferChoice,transferChoices),transferReason:text(v.transferReason),bonusChoice:choice(v.bonusChoice,bonusChoices),bonusFirst:v.bonusFirst&&bonusChoices.some(c=>c.id===v.bonusFirst.choice)?{choice:v.bonusFirst.choice}:null};}
  function revised(last,answer,explanation){return !last||last.answer.replace(/^暂时不确定；/,'')!==answer.trim()||last.explanation!==explanation.trim();}
  const L={id:'cycle',title,MAX,pattern,names,integer,valid,locate,platform,periodWitness,itemChoices,transferChoices,bonusChoices,tasks,sanitize,revised};root.CycleLesson=L;if(typeof module!=='undefined'&&module.exports)module.exports=L;
})(typeof window!=='undefined'?window:globalThis);
