'use strict';
(function(root){
  const title='深入浅出质数：质数是乘法里的原子吗？';
  function pairs(n){if(!Number.isInteger(n)||n<1||n>10000)throw new RangeError('positive integer up to 10000 required');const out=[];for(let a=1;a*a<=n;a++)if(n%a===0)out.push([a,n/a]);return out;}
  function factors(n){return [...new Set(pairs(n).flat())].sort((a,b)=>a-b);}
  function prime(n){return Number.isInteger(n)&&n>1&&factors(n).length===2;}
  function factorize(n){if(!Number.isInteger(n)||n<2||n>10000)throw new RangeError('integer 2..10000 required');const out=[];for(let d=2;d*d<=n;d++)while(n%d===0){out.push(d);n/=d;}if(n>1)out.push(n);return out;}
  function count(n){if(!Number.isInteger(n)||n<0||n>10000)throw new RangeError('count bound 0..10000 required');let total=0;for(let i=2;i<=n;i++)if(prime(i))total++;return total;}
  function squareMultiplier(n){const fs=factorize(n);let k=1;for(const p of new Set(fs))if(fs.filter(x=>x===p).length%2)k*=p;return k;}
  const kinds={prime:'质数',composite:'合数',neither:'都不是'},expected={1:'neither',2:'prime',7:'prime',12:'composite'};
  const tasks=[{title:'用方格分辨7、12、1、2',context:'旋转算同一种排法。只讨论正整数因数；先操作方格，留下分类与理由，再看定义。'},{title:'两棵因数树，终点一样吗？',context:'分别从12=2×6与12=3×4出发，继续分解到质数，比较种类与重复次数；例子不代替一般证明。'},{title:'18块一包，最少几包能拼成正方形？',context:'取正整数包，每块单位正方形积木都用上，不重叠无空隙，边沿方格线；先独答，再验证与对照质因数配对。'}];
  function integer(s){s=String(s??'').trim().replace(/[０-９]/g,c=>String(c.charCodeAt(0)-65296));return /^\d{1,3}$/.test(s)&&Number(s)>0?Number(s):null;}
  function sanitize(raw){const v=raw&&typeof raw==='object'?raw:{},txt=x=>typeof x==='string'?x.slice(0,600):'',num=(x,a,b,f)=>Number.isInteger(x)&&x>=a&&x<=b?x:f;const n=[7,12,1,2].includes(v.n)?v.n:7;return {n,cols:num(v.cols,1,n,1),classification:Object.fromEntries([7,12,1,2].map(n=>[n,Object.hasOwn(kinds,v.classification?.[n])?v.classification[n]:''])),classReason:txt(v.classReason),firstTree:v.firstTree===3?3:2,tree2:!!v.tree2,tree3:!!v.tree3,treeChoice:['same','different'].includes(v.treeChoice)?v.treeChoice:'',treeReason:txt(v.treeReason),packs:txt(v.packs),packReason:txt(v.packReason),tryPacks:num(v.tryPacks,1,6,1),hintOpen:!!v.hintOpen,tail:num(v.tail,0,3,0),x:num(v.x,0,100,13),waves:num(v.waves,0,48,0),back:!!v.back,page:num(v.page,0,4,0),tailSeen:Array.isArray(v.tailSeen)?[...new Set(v.tailSeen.filter(n=>Number.isInteger(n)&&n>=0&&n<4))]:[]};}
  function classificationDraft(state){return [7,12,1,2].map(n=>state.classification[n]);}
  function revised(last,answer,reason){return !last||last.answer.replace(/^暂时不确定；/,'')!==answer.trim()||last.explanation!==reason.trim();}
  const L={id:'primes',title,pairs,factors,prime,factorize,count,squareMultiplier,kinds,expected,tasks,integer,sanitize,classificationDraft,revised};root.PrimesLesson=L;if(typeof module!=='undefined'&&module.exports)module.exports=L;
})(typeof window!=='undefined'?window:globalThis);
