'use strict';
(function(root){
  const id='wordtrail',title='哪吒的英语任务卡：同一个词，怎么换了意思？';
  const tasks=[
    {title:'一张便笺，两处light',context:'完整阅读Mia的便笺，判断A/B处light的意思，并点选原句作为证据。只自动核对词义选择，不自动评定证据与理由。'},
    {title:'Take the light one：现在能确定吗？',context:'只有这一句新消息，A箱深蓝色0.6kg，B箱浅蓝色1.4kg。先判断能否选定，再自己追问；答后比较两种不同补充回复。'},
    {title:'换一份通知：charge还是原来的意思吗？',context:'独立阅读手柄检查通知，分别判断付费范围和出发前动作。引用通知，给队友一个提醒；开放英语不自动评分。'}
  ];
  const note=[
    'Bring something light. Ⓐ',
    'We have to carry the sign upstairs.',
    'The large metal sign is too heavy, so please bring the small plastic sign instead.',
    'Bring a light, too. Ⓑ',
    'The hall will be dark.',
    'A battery-powered lamp is fine.'
  ];
  const notice=[
    'Checking your controller is free of charge.',
    'If it needs a new part, you pay only for that part.',
    'Please charge the battery before you come.',
    'Bring your own charging cable.'
  ];
  const meaningOptions=[['weight','重量轻的'],['lamp','照明灯具'],['colour','颜色浅的'],['burn','点燃']];
  const planOptions=[['free','检查和新零件都免费'],['parts','检查免费；需要新零件时为零件付费'],['check','只为检查付费，零件免费']];
  const actionOptions=[['pay','到现场先交充电费'],['charge','来之前给电池充电'],['empty','特意把电池电量用完再来']];
  const replies={weight:{text:'I mean the weight. We have to carry it upstairs.',audio:'wordtrail-weight.m4a',answer:'a'},colour:{text:'I mean the colour. The dark case will be hard to see against the black wall.',audio:'wordtrail-colour.m4a',answer:'b'}};
  const boxes={a:{label:'Case A',colour:'深蓝色',weight:.6},b:{label:'Case B',colour:'浅蓝色',weight:1.4}};
  const hints=[
    ['A附近谈搬运与heavy，B附近谈dark与lamp。先看周围在解决什么问题。','把候选意思放回句子：是描述物品，还是要带一件物品？再让后文核对它。'],
    ['两个箱子中，更轻的那个与颜色更浅的那个，是同一个吗？','可以问：Do you mean the weight or the colour? 先明确对方比较的是什么。'],
    ['第一处charge和free of连在一起，另一处charge后面接battery。用下一句检查“免费”的范围。','free of charge说的是费用；charge the battery说的是电池。再读new part和pay，别把检查免费扩大成全部免费。']
  ];
  const glossary=[
    [['sign','指示牌'],['upstairs','楼上；这里是把牌子搬到楼上'],['metal / plastic','金属 / 塑料'],['hall','大厅'],['battery-powered','用电池供电的']],
    [['case','箱子'],['weight','重量'],['colour','颜色；本文采用英式拼写'],['against the black wall','以黑色墙面为背景、衬在黑墙前']],
    [['controller','游戏手柄'],['part','这里指零件'],['charging cable','充电线；整个词块的意思可以作为语境线索']]
  ];
  const scripts={note:'Hi Nezha. '+note.map(x=>x.replace(/ Ⓐ| Ⓑ/g,'')).join(' ')+' See you at six! Mia.',weight:replies.weight.text,colour:replies.colour.text,notice:'Game Night: Controller Check. '+notice.join(' ')};
  const choices=[{a:meaningOptions,b:meaningOptions},{which:[['a','选A箱'],['b','选B箱'],['ask','还不能确定，要先问清']]},{fee:planOptions,action:actionOptions}];
  const txt=(v,n=700)=>typeof v==='string'?v.slice(0,n):'';
  function sanitize(raw){const s=raw&&typeof raw==='object'?raw:{},int=(v,a,b,d)=>Number.isInteger(v)&&v>=a&&v<=b?v:d,clean=(v,arr)=>arr.some(x=>x[0]===v)?v:'';return {page:int(s.page,0,3,0),answers:choices.map((obj,i)=>Object.fromEntries(Object.entries(obj).map(([k,arr])=>[k,clean(s.answers?.[i]?.[k],arr)]))),reasons:tasks.map((_,i)=>txt(s.reasons?.[i])),lines:tasks.map((_,i)=>txt(s.lines?.[i])),hints:tasks.map((_,i)=>int(s.hints?.[i],0,2,0)),evidence:tasks.map((_,i)=>Array.isArray(s.evidence?.[i])?[...new Set(s.evidence[i].filter(x=>Number.isInteger(x)&&x>=0&&x<(i===0?note.length:i===2?notice.length:0)))]:[]),reply:['weight','colour'].includes(s.reply)?s.reply:'',box:['a','b'].includes(s.box)?s.box:'',compare:clean(s.compare,[['weight'],['lamp']])||'weight',transfer:clean(s.transfer,[['fee'],['action']])||'fee'};}
  function judge(i,s){const a=s.answers[i];if(Object.values(a).some(v=>!v))return null;return i===0?a.a==='weight'&&a.b==='lamp':i===1?a.which==='ask':a.fee==='parts'&&a.action==='charge';}
  function label(i,key,value){return choices[i][key].find(x=>x[0]===value)?.[1]||'尚未判断';}
  function answer(i,s){const source=i===0?note:i===2?notice:[];return Object.entries(s.answers[i]).map(([k,v])=>(i===0?k.toUpperCase()+'处：':i===2?(k==='fee'?'费用：':'行动：'):'判断：')+label(i,k,v)).join('；')+'\n原句证据：'+(s.evidence[i].map(x=>source[x]).join(' / ')||'未标记')+(s.lines[i].trim()?'\n自己的英语：'+s.lines[i].trim():'');}
  function caseFeedback(s){if(!s.reply)return '哪吒：A更轻，B颜色更浅。我还不知道对方在比较哪一项，先读一条补充回复。';const by=s.reply==='weight'?'重量':'颜色';if(!s.box)return '哪吒：现在对方明确说的是'+by+'。选一个箱子，再用这条回复核对。';const fit=replies[s.reply].answer===s.box;return '哪吒：你选了'+boxes[s.box].label+'。'+(fit?'符合这条回复。':'还不符合这条回复。')+(s.reply==='weight'?'A是0.6kg，比1.4kg的B轻。':'B为浅蓝色，A为深蓝色；这次比颜色，不比重量。');}
  function revised(last,a,r){return !last||last.answer.replace(/^暂时不确定；/,'')!==a||last.explanation!==r.trim();}
  const api={id,title,tasks,note,notice,meaningOptions,planOptions,actionOptions,replies,boxes,hints,glossary,scripts,choices,sanitize,judge,label,answer,caseFeedback,revised};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.WordTrailLesson=api;
})(typeof window!=='undefined'?window:globalThis);
