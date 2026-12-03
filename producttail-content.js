(function(root){
 'use strict';
 const id='producttail',title='乘积末尾的线索';
 const tasks=[{title:'读清乘积的记录',context:'辨清末尾连续的0与中间的0，认识因数、质因数、幂与阶乘的规范记法；本课限正整数连乘。'},{title:'拆开再组合',context:'保留每个质因数的来源与重复次数，把2和5逐对配成10；解释已配出的数量与全部配完的区别。'},{title:'一长串乘积',context:'分层清点1至25连乘中5的来源，解释25为什么贡献两份；检查2是否充足并证明连续整数连乘中的一般关系。'},{title:'处理新的记录',context:'独立处理任意因数乘积、连乘的商与逆向存在性任务；参考按需展开，不把完成操作当作掌握。'}];
 const examples=[[12,25],[24,125],[4,125]];
 function integer(n,max=1000){if(!Number.isInteger(n)||n<1||n>max)throw RangeError('positive integer outside model bounds');return n;}
 function factors(n){integer(n);const out=[];for(let p=2;p*p<=n;p++)while(n%p===0){out.push(p);n/=p;}if(n>1)out.push(n);return out;}
 function product(values){if(!Array.isArray(values)||!values.length||values.length>150)throw RangeError('invalid factors');return values.reduce((a,n)=>a*BigInt(integer(n)),1n);}
 function valuation(n,p){integer(n);if(p!==2&&p!==5)throw RangeError('only primes 2 and 5 are used');let count=0;while(n%p===0){count++;n/=p;}return count;}
 function inventory(values){const rows=values.map(n=>({n,primes:factors(n)})),two=rows.reduce((a,r)=>a+r.primes.filter(x=>x===2).length,0),five=rows.reduce((a,r)=>a+r.primes.filter(x=>x===5).length,0);return {rows,two,five,pairs:Math.min(two,five),value:product(values)};}
 function factorial(n){integer(n,150);let value=1n;for(let k=2;k<=n;k++)value*=BigInt(k);return value;}
 function levels(n,p=5){integer(n,150);if(p!==2&&p!==5)throw RangeError('only primes 2 and 5 are used');const out=[];for(let power=p;power<=n;power*=p){const multiples=[];for(let x=power;x<=n;x+=power)multiples.push(x);out.push({power,count:multiples.length,multiples});}return out;}
 function factorialCounts(n){return {two:levels(n,2).reduce((a,x)=>a+x.count,0),five:levels(n,5).reduce((a,x)=>a+x.count,0)};}
 function trailing(value){if(typeof value!=='bigint'||value<=0n)throw RangeError('positive BigInt required');let count=0;while(value%10n===0n){count++;value/=10n;}return count;}
 const panels=['factor-help','proof1','hint2','layers','proof2','transfer-0','transfer-1','transfer-2'];
 function sanitize(raw){const r=raw&&typeof raw==='object'?raw:{},bounded=(v,a,b,d)=>Number.isInteger(v)&&v>=a&&v<=b?v:d,example=bounded(r.example,0,2,0),n=bounded(r.n,1,150,25),split=r.split===true;
 return {page:bounded(r.page,0,3,0),example,split,paired:split?bounded(r.paired,0,inventory(examples[example]).pairs,0):0,n,layer:bounded(r.layer,0,Math.max(1,levels(n).length),0),open:panels.filter(k=>Array.isArray(r.open)&&r.open.includes(k))};}
 const api={id,title,tasks,examples,integer,factors,product,valuation,inventory,factorial,levels,factorialCounts,trailing,sanitize};if(typeof module==='object'&&module.exports)module.exports=api;else root.TailProduct=api;
})(typeof window==='object'?window:globalThis);
