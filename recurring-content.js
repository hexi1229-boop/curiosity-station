(function(root){
 'use strict';
 const id='recurring',title='小数档案室：写不完的数';
 const tasks=[
  {title:'辨认三份小数记录',context:'区别0.25、0.252525…（25循环）和0.25555…（5循环）；认识循环节、循环起点和有限显示的边界。'},
  {title:'第一位就开始循环',context:'用两行同一个x的倍数，解释0.252525…怎样化为分数；检验移位是否真的让整个小数部分相同。'},
  {title:'前面还有不循环的数字',context:'比较0.25555…和0.12030303…；自己选择两次移位，解释为什么小数部分相减为0，最后约分并回验。'},
  {title:'换一份记录自己处理',context:'新任务包含0.454545…、2.03333…、十分位0之后27循环及只有六位显示的记录。按需选做，先自行决定方法再打开各自参考。'}
 ];
 const models=[{whole:'0',prefix:'',repeat:'25',label:'25从第一位开始循环',shifts:[2,0]},
 {whole:'0',prefix:'2',repeat:'5',label:'2只出现一次，之后5循环',shifts:[2,1]},
 {whole:'0',prefix:'12',repeat:'03',label:'12只出现一次，之后03循环',shifts:[4,2]}];
 const transfers=[{whole:'0',prefix:'',repeat:'45'}, {whole:'2',prefix:'0',repeat:'3'}, {whole:'0',prefix:'0',repeat:'27'}];
 function valid(m){if(!m||!/^\d{1,3}$/.test(m.whole)||!/^\d{0,3}$/.test(m.prefix)||!/^\d{1,3}$/.test(m.repeat))throw RangeError('decimal model out of range');return m;}
 function gcd(a,b){while(b){[a,b]=[b,a%b];}return a;}
 function rational(m){valid(m);const p=10n**BigInt(m.prefix.length),r=10n**BigInt(m.repeat.length)-1n,den=p*r,num=BigInt(m.whole)*den+BigInt(m.prefix||'0')*r+BigInt(m.repeat),g=gcd(num,den);return {num,den,n:num/g,d:den/g};}
 function digits(m,count=20){valid(m);return m.prefix+m.repeat.repeat(Math.ceil(Math.max(0,count-m.prefix.length)/m.repeat.length));}
 function shifted(m,k){if(!Number.isInteger(k)||k<0||k>6)throw RangeError('shift out of range');const q=rational(m),power=10n**BigInt(k),total=q.n*power;return {power,integer:total/q.d,remainder:total%q.d,den:q.d};}
 function compare(m,a,b){const top=shifted(m,a),bottom=shifted(m,b),coefficient=top.power-bottom.power,aligned=top.remainder===bottom.remainder,informative=coefficient!==0n;return {top,bottom,coefficient,aligned,informative,integerDifference:top.integer-bottom.integer,usable:aligned&&informative};}
 function expansion(m,k=0,count=10){const row=shifted(m,k);let rem=row.remainder,tail='';for(let i=0;i<count;i++){rem*=10n;tail+=String(rem/row.den);rem%=row.den;}return {integer:String(row.integer),tail,text:`${row.integer}.${tail}…`};}
 function division(n,d,count=14){n=BigInt(n);d=BigInt(d);if(n<0n||d<=0n||!Number.isInteger(count)||count<1||count>40)throw RangeError('division out of range');let rem=n%d;const rows=[];for(let i=0;i<count;i++){const before=rem,scaled=rem*10n,digit=scaled/d;rem=scaled%d;rows.push({before:String(before),scaled:String(scaled),digit:String(digit),remainder:String(rem)});}return {whole:String(n/d),rows};}
 const panels=['basis','meaning','tail','recipe','zero','transfer-0','transfer-1','transfer-2','transfer-3'];
 function sanitize(raw){const r=raw&&typeof raw==='object'?raw:{},integer=(v,max,d=0)=>Number.isInteger(v)&&v>=0&&v<=max?v:d,mi=integer(r.mixed,1);const pairs=[0,1].map(i=>[integer(r.pairs?.[i]?.[0],4),integer(r.pairs?.[i]?.[1],4)]),cancel=[0,1].map(i=>r.cancel?.[i]===true&&compare(models[i?mi+1:0],...pairs[i]).usable);return {page:integer(r.page,3),mixed:mi,pairs,cancel,open:panels.filter(k=>Array.isArray(r.open)&&r.open.includes(k))};}
 const api={id,title,tasks,models,transfers,gcd,rational,digits,shifted,compare,expansion,division,sanitize};if(typeof module==='object'&&module.exports)module.exports=api;else root.Recurring=api;
})(typeof window==='object'?window:globalThis);
