'use strict';
(function(root){
  const title='花果山分桃：再加一条线索，就能确定吗？';
  const tasks=[
    {title:'悟空的猜测 · 三条线索够了吗？',context:'同一批桃子多于20个、少于50个。每4个装一包，装满后余1个；重新取全部桃子，每6个装一包，也余1个。又知道桃子总数是奇数。请写出所有可能的总数。',fields:[['所有可能的桃子总数','个']],kind:'list'},
    {title:'换一张纸条 · 谁是奇数？',context:'仍是同一批桃子，多于20个、少于50个，每4个一包余1个，每6个一包也余1个。新增纸条说：每4个一包装好后，完整包数是奇数。现在总数是多少？',fields:[['现在桃子总数能确定为多少？','个']],kind:'number'},
    {title:'离开花果山 · 一份发车记录',context:'甲线08:02发第1班，此后每6分钟一班；乙线08:05发第1班，此后每9分钟一班，都按时。08:20之后、08:55之前，两线曾同时发车，且那是甲线的第偶数班。求时刻，两端不计入。',fields:[['这次同时发车的时刻','']],kind:'time'}
  ];
  const hints=[
    ['先找同时满足两种分装结果的总数，再检查“总数是奇数”能划掉谁。','两次都余1，先拿走1个，剩下的同时是4和6的倍数。多于20、少于50，两端都不算。'],
    ['“桃子有多少个”与“每4个装好后有多少个完整包”是两个量。把上一张任务里的可能总数逐个试装。','三个可能总数对应的完整包数分别是6、9、12；新纸条要求的是这些包数中谁为奇数。'],
    ['先按各自首班时刻列发车表，找范围内同时发车的时刻，再数甲线的班次。','甲线08:02是第1班，不是第0班。相邻共同发车间隔需同时是6和9的倍数，但共同起点不能直接取08:00。']
  ];
  function pack(n,size){if(!Number.isInteger(n)||n<1||n>100||![4,6].includes(size))throw new RangeError('packing');return {n,size,q:Math.floor(n/size),r:n%size};}
  function candidates(totalOdd=false,packageParity='any'){if(!['any','odd','even'].includes(packageParity))throw new RangeError('parity');const out=[];for(let n=21;n<50;n++)if(n%4===1&&n%6===1&&(!totalOdd||n%2===1)&&(packageParity==='any'||Math.floor(n/4)%2===(packageParity==='odd'?1:0)))out.push(n);return out;}
  function departure(minute,line){if(!Number.isInteger(minute)||minute<0||minute>59||!['a','b'].includes(line))throw new RangeError('departure');const start=line==='a'?2:5,step=line==='a'?6:9;return minute>=start&&(minute-start)%step===0?(minute-start)/step+1:null;}
  function checkMinute(minute){const a=departure(minute,'a'),b=departure(minute,'b');return {a,b,together:a!==null&&b!==null,inRange:minute>20&&minute<55,even:a!==null&&a%2===0,valid:a!==null&&b!==null&&minute>20&&minute<55&&a%2===0};}
  const clock=m=>'08:'+String(m).padStart(2,'0');
  const normalize=v=>String(v??'').trim().replace(/[０-９]/g,c=>String(c.charCodeAt(0)-65296)).replace(/：/g,':');
  function parsed(i,value){const s=normalize(value);if(i===0){if(!/^\d{1,3}(?:[\s,，、;；]+\d{1,3})*$/.test(s))return null;return s.split(/[\s,，、;；]+/).map(Number).sort((a,b)=>a-b);}if(i===1)return /^\d{1,3}$/.test(s)?Number(s):null;if(i===2){const m=/^0?8:(\d{2})$/.exec(s);return m&&Number(m[1])<=59?Number(m[1]):null;}return null;}
  function judge(i,s){const value=parsed(i,s.answers[i][0]);if(value===null)return null;return i===0?value.length===3&&value.every((n,j)=>n===[25,37,49][j]):i===1?value===37:value===32;}
  function answer(i,s){return tasks[i].fields[0][0]+'：'+(s.answers[i][0].trim()?s.answers[i][0].trim()+(i===2?'':' 个'):'尚未判断');}
  function sanitize(raw){const s=raw&&typeof raw==='object'?raw:{},int=(v,a,b,d)=>Number.isInteger(v)&&v>=a&&v<=b?v:d,txt=(v,n)=>typeof v==='string'?v.slice(0,n):'';return {page:int(s.page,0,3,0),answers:tasks.map((_,i)=>[txt(s.answers?.[i]?.[0],60)]),reasons:tasks.map((_,i)=>txt(s.reasons?.[i],600)),hints:tasks.map((_,i)=>int(s.hints?.[i],0,2,0)),example:s.example===true,n:[int(s.n?.[0],21,49,25),int(s.n?.[1],21,49,25)],totalOdd:s.totalOdd!==false,packageParity:['any','odd','even'].includes(s.packageParity)?s.packageParity:'odd',minute:int(s.minute,0,59,20)};}
  // Only shown after a first judgement: every line describes the current workbench.
  function observation(i,s,event='inspect'){
    if(i===0&&event==='total')return (s.totalOdd?'加上':'拿掉')+'“总数是奇数”，仍留下25、37、49。它没有排除新的候选。想想哪条旧线索已经保证了奇数。';
    if(i===1&&event==='parity'){const kept=candidates(false,s.packageParity);return '这次试的是'+({odd:'完整包数为奇数',even:'完整包数为偶数',any:'不限制完整包数的奇偶'}[s.packageParity])+'，留下'+kept.join('、')+'，共'+kept.length+'种。留意：“奇数”说的是包数，不是桃子总数。';}
    if(i<2){const n=s.n[i],a=pack(n,4),b=pack(n,6),kept=candidates(i===0&&s.totalOdd,i===1?s.packageParity:'any');return (i===1&&s.packageParity!=='odd'?'当前试验'+(s.packageParity==='even'?'改为偶数包':'不限包数奇偶')+'（原题仍要求奇数包）。':'')+n+'个桃子：按4个分，'+a.q+'包余'+a.r+'；按6个分，'+b.q+'包余'+b.r+'。'+(i===1?'4个一包的完整包数'+a.q+'是'+(a.q%2?'奇数':'偶数')+'。':'')+(kept.includes(n)?(i===0?'这个数是可行候选；题目还要求找全所有可能。':'通过当前全部条件。'):'还没有通过当前全部条件。');}
    const d=checkMinute(s.minute),miss=[];if(!d.together)miss.push('两线没有同时发车');if(!d.inRange)miss.push('不在08:20之后、08:55之前');if(d.a!==null&&!d.even)miss.push('甲线不是偶数班');return clock(s.minute)+'：甲线'+(d.a===null?'此刻不发车':'第'+d.a+'班')+'，乙线'+(d.b===null?'此刻不发车':'第'+d.b+'班')+'。'+(d.valid?'三项条件同时通过。时刻与班次，要从各自首班验起。':miss.join('；')+'。再逐项对照。');
  }
  function revised(last,a,r){return !last||last.answer.replace(/^暂时不确定；/,'')!==a||last.explanation!==r.trim();}
  const api={id:'peaches',title,tasks,hints,pack,candidates,departure,checkMinute,clock,parsed,judge,answer,sanitize,revised,observation};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.PeachesLesson=api;
})(typeof window!=='undefined'?window:globalThis);
