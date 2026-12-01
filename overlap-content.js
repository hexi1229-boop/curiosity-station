'use strict';
(function(root){
  const title='路易吉的双光探照：为什么越数反而越多？';
  function board(shared=3){if(!Number.isInteger(shared)||shared<0||shared>5)throw new RangeError('overlap must be an integer 0..5');const green=[1,2,3,4,5],purple=[...green.slice(5-shared),...Array.from({length:6-shared},(_,i)=>i+6)];return {green,purple,both:green.filter(x=>purple.includes(x)),onlyGreen:green.filter(x=>!purple.includes(x)),onlyPurple:purple.filter(x=>!green.includes(x)),union:[...new Set([...green,...purple])].sort((a,b)=>a-b)};}
  function region(id,shared=3){const b=board(shared);return b.both.includes(id)?'both':b.onlyGreen.includes(id)?'green':b.onlyPurple.includes(id)?'purple':'outside';}
  function lit(id,mode,shared=3){const b=board(shared);return (mode!=='purple'&&b.green.includes(id))||(mode!=='green'&&b.purple.includes(id));}
  function intersection(total,a,b,neither){if(![total,a,b,neither].every(x=>Number.isInteger(x)&&x>=0)||a>total||b>total||neither>total)throw new RangeError('invalid counts');const union=total-neither,both=a+b-union;if(both<0||both>Math.min(a,b))throw new RangeError('inconsistent groups');return {union,both,onlyA:a-both,onlyB:b-both,neither};}
  const transfer={total:28,green:17,purple:14,neither:4};
  const tasks=[{title:'两张名册，实际照到几只？',context:'绿光照到01—05号，紫光照到03—08号。同一编号代表同一只幽灵，求至少被一束光照到的不同幽灵数。'},{title:'重复的那一只，该减几次？',context:'保持绿光5只、紫光6只，改变重合数量；说明重合者在相加时算了两次，减一次后恰好一次。'},{title:'换成社团统计，找出两项都报名的人',context:'28名同学，篮球17人、机器人14人、两项都没报名4人。每个社团内不重复记名，求两项都报名人数。'}];
  const choices=[{id:'once',text:'减一次：已经算了两次，减回到一次。'},{id:'twice',text:'减两次：重复出现的都不应该留下。'},{id:'none',text:'不减：出现在两束光里，就应该算两只。'}];
  function integer(value){const s=String(value??'').trim().replace(/[０-９]/g,c=>String(c.charCodeAt(0)-65296));return /^\d{1,3}$/.test(s)?Number(s):null;}
  function sanitize(raw){const v=raw&&typeof raw==='object'?raw:{},text=x=>typeof x==='string'?x.slice(0,600):'',bounded=(x,a,b,f)=>Number.isInteger(x)&&x>=a&&x<=b?x:f;return {guess:text(v.guess),coldReason:text(v.coldReason),mode:['green','purple','both'].includes(v.mode)?v.mode:'green',shared:bounded(v.shared,0,5,3),proofChoice:choices.some(c=>c.id===v.proofChoice)?v.proofChoice:'',proofReason:text(v.proofReason),transferAnswer:text(v.transferAnswer),transferReason:text(v.transferReason),hintOpen:!!v.hintOpen,page:bounded(v.page,0,3,0),bonusOpen:!!v.bonusOpen,bonusStep:bounded(v.bonusStep,0,2,0)};}
  function revised(last,answer,reason){return !last||last.answer.replace(/^暂时不确定；/,'')!==answer.trim()||last.explanation!==reason.trim();}
  const L={id:'overlap',title,board,region,lit,intersection,transfer,tasks,choices,integer,sanitize,revised};root.OverlapLesson=L;if(typeof module!=='undefined'&&module.exports)module.exports=L;
})(typeof window!=='undefined'?window:globalThis);
