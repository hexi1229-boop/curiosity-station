'use strict';
(function(root){
  const title='悟空的整除暗号：各位相加，凭什么管用？';
  const tasks=[
    {title:'拆开的不是口诀，是十进制',context:'234个桃子，每9个装一包。悟空发现2＋3＋4＝9，猜它能装完。先判断234除以9的余数，再解释数字和为什么可能有用。',fields:[['234除以9，余数是多少？','个']]},
    {title:'换成6，这个暗号还管用吗？',context:'悟空猜：只要各位数字和是6的倍数，原数就一定是6的倍数。这对所有正整数都成立吗？若不同意，请给一个反例。反例须满足数字和是6的倍数，而原数不是。'},
    {title:'换个任务：补全两处模糊的编号',context:'库房规定：四位编号4□2△必须同时是9和4的倍数。□与△各可填0至9，可以相同。请找出全部编号。这是本题自定的编号规则，不是现实中的通用校验标准。',fields:[['写出全部符合要求的四位编号','']]}
  ];
  const hints=[
    ['先想：从100个里面取走99个、从10个里面取走9个，按每9个分，取走的部分会留下散桃吗？','234＝2×100＋3×10＋4。每份100和每份10分别留1个，先合拢这些散桃，再按9个分。'],
    ['要反驳“只要……就一定……”，找一个前半句成立、后半句不成立的数就够了。','试试15：它的数字和是多少？15除以6的余数又是多少？'],
    ['先看末两位2△能否被4整除，确定△的候选；然后再用9的条件确定□。','末两位可能是20、24、28。分别让4＋□＋2＋△成为9的倍数，每一类都检查到。']
  ];
  const normalize=v=>String(v??'').trim().replace(/[０-９]/g,c=>String(c.charCodeAt(0)-65296));
  function integer(v){const s=normalize(v);return /^\d{1,6}$/.test(s)?Number(s):null;}
  function sum(n){if(!Number.isInteger(n)||n<0||n>999999)throw new RangeError('digits');return String(n).split('').reduce((a,v)=>a+Number(v),0);}
  function split(n,d){if(!Number.isInteger(n)||n<100||n>999||![3,9].includes(d))throw new RangeError('split');const a=Math.floor(n/100),b=Math.floor(n/10)%10,c=n%10,s=a+b+c,removed=99*a+9*b;return {n,d,a,b,c,s,removed,shelf:removed/d,extra:Math.floor(s/d),r:s%d,q:Math.floor(n/d)};}
  function six(n){if(!Number.isInteger(n)||n<1||n>999999)throw new RangeError('six');const s=sum(n);return {n,s,sumPass:s%6===0,numberPass:n%6===0,counter:s%6===0&&n%6!==0,r:n%6,sr:s%6,even:n%2===0,third:s%3===0};}
  function code(x,y){if(!Number.isInteger(x)||!Number.isInteger(y)||x<0||x>9||y<0||y>9)throw new RangeError('code');const n=4020+100*x+y,s=6+x+y,tail=20+y;return {x,y,n,s,tail,nine:s%9===0,four:tail%4===0,valid:s%9===0&&tail%4===0};}
  function candidates(filter='both'){if(!['all','nine','four','both'].includes(filter))throw new RangeError('filter');const out=[];for(let x=0;x<10;x++)for(let y=0;y<10;y++){const c=code(x,y);if(filter==='all'||filter==='nine'&&c.nine||filter==='four'&&c.four||filter==='both'&&c.valid)out.push(c.n);}return out;}
  function list(value){const s=normalize(value);if(!/^\d{4}(?:[\s,，、;；]+\d{4})*$/.test(s))return null;return s.split(/[\s,，、;；]+/).map(Number).sort((a,b)=>a-b);}
  function judge(i,s){if(i===0){const n=integer(s.answers[0]);return n===null?null:n===0;}if(i===1){if(!s.claim)return null;if(s.claim==='yes')return false;const n=integer(s.answers[1]);return n===null||n<1?null:six(n).counter;}const a=list(s.answers[2]);return a===null?null:a.length===3&&a.every((n,j)=>n===[4320,4428,4824][j]);}
  function answer(i,s){if(i===0)return '234除以9的余数：'+(s.answers[0].trim()||'尚未判断');if(i===1)return '规则对所有正整数成立吗：'+({yes:'成立',no:'不成立'}[s.claim]||'尚未判断')+'；所举反例：'+(s.answers[1].trim()||'暂未填写');return '全部编号：'+(s.answers[2].trim()||'尚未判断');}
  function sanitize(raw){const s=raw&&typeof raw==='object'?raw:{},int=(v,a,b,d)=>Number.isInteger(v)&&v>=a&&v<=b?v:d,txt=(v,n)=>typeof v==='string'?v.slice(0,n):'';return {page:int(s.page,0,3,0),answers:[0,1,2].map(i=>txt(s.answers?.[i],150)),reasons:[0,1,2].map(i=>txt(s.reasons?.[i],700)),hints:[0,1,2].map(i=>int(s.hints?.[i],0,2,0)),claim:['yes','no'].includes(s.claim)?s.claim:'',examples:[s.examples?.[0]===true,false,s.examples?.[2]===true],n:int(s.n,100,999,234),d:[3,9].includes(s.d)?s.d:9,step:int(s.step,0,2,0),sixN:int(s.sixN,1,999999,15),filter:['all','nine','four','both'].includes(s.filter)?s.filter:'both',x:int(s.x,0,9,3),y:int(s.y,0,9,0)};}
  function observation(i,s){if(i===0){const p=split(s.n,s.d);if(s.step===0)return p.n+'个：'+p.a+'个百盒、'+p.b+'个十盒和'+p.c+'个散桃。先拆开，再检查各位数字为什么会出现。';if(s.step===1)return '完整的'+p.shelf+'包暂放旁边，散桃合计'+p.s+'个。这还不是最后余数：要再按每'+p.d+'个分。';return p.n+'除以'+p.d+'余'+p.r+'；数字和'+p.s+'除以'+p.d+'也余'+p.r+'。总包数为'+p.q+'，不是数字和分出的'+p.extra+'包。一次观察还不是一般证明。';}if(i===1){const c=six(s.sixN);return c.n+'的数字和是'+c.s+'；数字和'+(c.sumPass?'能':'不能')+'被6整除，原数'+(c.numberPass?'能':'不能')+'被6整除。'+(c.counter?'这就是反例：满足猜测的前半句，却不满足后半句。':!c.sumPass?'它没有满足猜测的前半句，因此不是所需的反例。':'这个数符合猜测，但一次符合不能证明所有正整数都符合。');}const c=code(s.x,s.y);return c.n+'：数字和'+c.s+(c.nine?'是':'不是')+'9的倍数，末两位'+c.tail+(c.four?'是':'不是')+'4的倍数。'+(c.valid?'它符合原题两条规则；题目还要求列全。':'它没有同时通过原题两条规则。')+(s.filter==='both'?'':'筛选开关只是观察一种条件，原题仍需两条都满足。');}
  function revised(last,a,r){return !last||last.answer.replace(/^暂时不确定；/,'')!==a||last.explanation!==r.trim();}
  const api={id:'digitsum',title,tasks,hints,normalize,integer,sum,split,six,code,candidates,list,judge,answer,sanitize,observation,revised};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.DigitSumLesson=api;
})(typeof window!=='undefined'?window:globalThis);
