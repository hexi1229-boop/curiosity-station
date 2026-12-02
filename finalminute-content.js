(function(root){
  'use strict';
  const id='finalminute',title='终场前的那一分钟';
  const story=[
    'With one minute left, our team was one goal behind.',
    'I was looking at the goal when Ben called my name.',
    'He was standing near the far post.',
    'I passed the ball, but a defender blocked it.',
    'The ball rolled out of play.',
    'While we were waiting for the throw-in, our coach pointed at the empty space on the left.',
    'Ben nodded.',
    'A moment later, I threw the ball to him.',
    'He passed it back, and I sent a low cross towards the goal.',
    'Maya scored.',
    'At the final whistle, the score was two-all.',
    'It was a draw, but it felt like a small victory.'
  ];
  const words=[
    ['one minute left','还剩一分钟。left在这里表示剩下的，不是左边。'],
    ['one goal behind','比分落后一球。behind也能表示位置在后方；这里由goal和比赛语境确定。'],
    ['far post','远端门柱：从传球者所在的一侧看，球门较远的那根门柱。'],
    ['defender','防守队员。'],
    ['blocked','挡住了球的去路。block比笼统的stop更突出“阻挡”。'],
    ['out of play','球已出界或处于死球状态。本段接着要掷界外球，所以这里是球出了边线。'],
    ['throw-in','足球中的掷界外球；不是比赛中随时都能用手传球。'],
    ['pointed at','指向；这里教练指向一块空当。'],
    ['nodded','点了点头。常用来回应或表示理解；只凭这个动作不能知道Ben心里全部的想法。'],
    ['A moment later','片刻之后，用来推进事情顺序。'],
    ['threw','throw的过去式。这里指把界外球掷给队友。'],
    ['low cross','低平传中：从边路向对方球门前送球，球路较低。cross在这里是名词，不是“穿过”的动词。'],
    ['final whistle','终场哨声。'],
    ['two-all','二比二；比分中的all表示双方得分相同。'],
    ['draw','这里是名词：平局。不是“画画”。'],
    ['victory','胜利。felt like a small victory是叙述者的感受；实际赛果仍是平局。']
  ];
  const tasks=[
    {title:'读完一段球场故事',context:'全文与点读词注；从动作顺序、词义和结尾的对比理解故事。只读也可以。'},
    {title:'把镜头放到过去的一个时刻',context:'比较两份原创训练记录：4:02教练拍手时，热身是否已经在进行；区分过程、事件与先后。'},
    {title:'给展览访客回一条消息',context:'测试2:01开始、2:05结束；2:06讲解设计。访客说自己2:03到场。用英语回复当时和之后发生了什么，可只口述。'}
  ];
  const visitor='I arrived at 2:03. Did you start the test after I arrived? What happened next?';
  const clips={
    story:{file:'finalminute-story.m4a',text:'The Final Minute. '+story.join(' ')},
    before:{file:'finalminute-before.m4a',text:'We were warming up when the coach clapped. We started at four and finished at four oh four.'},
    after:{file:'finalminute-after.m4a',text:'The coach clapped at four oh two. Then we started warming up at four oh three.'},
    visitor:{file:'finalminute-visitor.m4a',text:'I arrived at two oh three. Did you start the test after I arrived? What happened next?'},
    reply:{file:'finalminute-reply.m4a',text:'We were testing the robot when you arrived. We started at two oh one and finished at two oh five. Then we explained the design at two oh six.'}
  };
  function model(mode){if(!['before','after'].includes(mode))throw new RangeError('unknown record');return {start:mode==='before'?0:3,end:mode==='before'?4:7,event:2};}
  function moment(mode,t){if(!Number.isInteger(t)||t<0||t>9)throw new RangeError('time');const m=model(mode);return {phase:t<m.start?'not-started':t===m.start?'starting':t<m.end?'ongoing':t===m.end?'finishing':'finished',clap:t===m.event};}
  function clock(t){if(!Number.isInteger(t)||t<0||t>9)throw new RangeError('time');return '4:0'+t;}
  function sanitize(raw){const v=raw&&typeof raw==='object'?raw:{},num=(k,min,max,d)=>Number.isInteger(v[k])?Math.max(min,Math.min(max,v[k])):d;return {page:num('page',0,2,0),mode:v.mode==='after'?'after':'before',time:num('time',0,9,2),layer:['all','background','events'].includes(v.layer)?v.layer:'all',open:[0,1,2].map(i=>v.open?.[i]===true),hint:v.hint===true};}
  const api={id,title,story,words,tasks,visitor,clips,model,moment,clock,sanitize};
  if(typeof module==='object'&&module.exports)module.exports=api;else root.FinalMinute=api;
})(typeof window==='object'?window:globalThis);
