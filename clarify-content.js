'use strict';
(function(root){
  const id='clarify',title='队友说“太响了”，你听懂他想改什么了吗？';
  const audio={
    notice:{file:'clarify-notice.m4a',text:"The music is a bit loud. I can't hear your voice."},
    request:{file:'clarify-request.m4a',text:'Could you turn the music down a little? Please keep the microphone on.'},
    voice:{file:'clarify-voice.m4a',text:'A rover is a small vehicle. It explores places that are hard for people to reach.'},
    reply:{file:'clarify-reply.m4a',text:"The speed is fine, and I can hear you clearly. It's the word grip. What does it mean?"}
  };
  const tasks=[
    {title:'先听：队友遇到了什么问题？',context:'你在给科技社团视频录旁白，背景音乐正在播放。判断队友最可能想解决的问题。',source:audio.notice.text},
    {title:'把一句请求，变成正确的动作',context:'对方进一步说明了要求。用模拟调音台调低背景音乐、保留旁白声轨，再用英语回应；这是操作和表达记录，不自动判口语对错。',source:audio.request.text},
    {title:'换个场景：先问清“没听懂”',context:'在线讲解机器人车轮，队友发来 I can’t quite follow that bit. 消息没有说明究竟是词义、语速、音量还是其他问题；先用英语问一句，不替对方猜。'},
    {title:'拿到回答，再换一种说法',context:'队友已经说明语速、音量正常，不明白grip。按词义卡解释，再确认对方是否理解。自己的表达只记录，不自动评分。',source:audio.reply.text+' Word card: grip — how well a tyre holds the surface without slipping.'}
  ];
  const choices=['让背景音乐小一点，好听清旁白。','把所有声音都关掉，结束录制。','证明他一向讨厌所有音乐。','要求你把整段旁白说得更快。'];
  const hints=[
    ['注意后半句：hear 的对象是谁的 voice？','把两句话连起来：背景音乐响，与听不清旁白之间有什么关系？'],
    ['down 是把程度调低；off 是关掉。对方同时要求 keep the microphone on。','可以先说 Sure，再说自己要改什么，最后问 Is that better?'],
    ['follow 在这里是跟上、听懂，不是跟着某个人走。现在缺的是“哪一部分、为什么没懂”。','可以从 Which part…? 或 Do you mean…? 开始；不要直接假定对方一定嫌你说得快。'],
    ['已经知道是词义问题，再大声重复 grip 并没有解释它。把词换成普通词，再举一个例子。','试着用 hold / road / slip 说明。结尾可以问 Is that clearer?，也可邀请对方说说自己的理解。']
  ];
  const chunks=[
    ['turn it down','把它调小；本课 it 指背景音乐。'],
    ['turn it off','把它关掉；调小不等于关掉。'],
    ['Which part do you mean?','你指哪一部分？把笼统反馈问具体。'],
    ['Is that clearer?','这样更清楚吗？改过之后再确认。']
  ];
  const glossary=[['background music','背景音乐；这里是旁白背后的音乐声轨。'],['microphone','麦克风；本页只模拟旁白声轨开关，不使用你的真实麦克风。'],['follow','这里指理解、跟上讲解，不是追随人物。'],['grip','这里指轮胎贴住路面、不容易打滑的能力；不是“握住”这个动作。']];
  function sanitize(raw){const s=raw&&typeof raw==='object'?raw:{};const int=(v,a,b,d)=>Number.isInteger(v)&&v>=a&&v<=b?v:d;return {page:int(s.page,0,4,0),choice:int(s.choice,0,3,-1),music:int(s.music,0,100,80),mic:typeof s.mic==='boolean'?s.mic:true,lines:Array.from({length:4},(_,i)=>typeof s.lines?.[i]==='string'?s.lines[i].slice(0,900):''),spoken:Array.from({length:4},(_,i)=>s.spoken?.[i]===true),hints:Array.from({length:4},(_,i)=>int(s.hints?.[i],0,2,0))};}
  function requestDirection(s){if(!s.mic)return '旁白被关掉了；对方要求保留麦克风。';if(s.music===0)return '音乐被静音了；对方说的是调小一点，可以保留一些背景音乐。';if(s.music>=80)return '背景音乐还没有低于起始刻度80。';return '调低了背景音乐，并保留旁白：方向符合请求。是否清楚，还要实际听和向队友确认。';}
  function answer(i,s){if(i===0)return choices[s.choice]||'尚未判断';const line=s.lines[i].trim()||'尚未留下英语';return (i===1?'模拟音乐刻度 '+s.music+'（起始80）；旁白声轨 '+(s.mic?'开':'关')+'。\n':'')+line+'\n'+(s.spoken[i]?'自述已开口说过（未自动验证）':'未勾选开口自述');}
  function judge(i,s){return i===0&&s.choice>=0?s.choice===0:null;}
  function revised(last,answer,reason){return !!last&&(last.answer.replace(/^暂时不确定；/,'')!==answer||last.explanation!==reason.trim());}
  const api={id,title,audio,tasks,choices,hints,chunks,glossary,sanitize,requestDirection,answer,judge,revised};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.ClarifyLesson=api;
})(typeof window!=='undefined'?window:globalThis);
