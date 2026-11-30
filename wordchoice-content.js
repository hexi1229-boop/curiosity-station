'use strict';
(function(root){
  const words=[
    {id:'guang',text:'广阔',focus:'面积、空间或范围很大',note:'可以写土地、天地，也可以写发展的前景、选择的范围。它不只形容看得见的地方。',example:'这次旅行，让我看见了更广阔的世界。'},
    {id:'liao',text:'辽阔',focus:'空间广大，向远处展开',note:'常写草原、海洋、天空等大范围景象。它和“广阔”有重叠，不是见到“海”就只能选它。',example:'辽阔的草原一直伸向天边。'},
    {id:'kuan',text:'宽阔',focus:'宽广、不狭窄',note:'常写道路、桥面、水面等；在“并排通过”这样的语境里，宽度尤其重要。也可形容胸怀，不限于道路。',example:'桥面宽阔，两辆车可以从容交会。'},
    {id:'zhuang',text:'壮阔',focus:'雄壮而开阔的气势',note:'不仅说范围大，还带出雄伟的感受。可以写海洋、山川，也可写历史画卷；不一定非有大浪。',example:'群山连绵，展现出壮阔的景象。'}
  ];
  const cold={
    title:'拐过堤岸以后',
    paragraphs:[
      '清晨，我跟着父亲走过码头。两辆运鱼车并排驶过，路边的人不用侧身躲让。拐过堤岸，海面一下子铺到眼前。',
      '这里的海真大。近处，几只小船轻轻起伏；远处的船只剩下小黑点，再远处，水和天连成了一条线。我停下来，把刚举到眼前的相机放低了。',
      '父亲催我往前走。我说：“等一会儿，我还想再看一眼。”'
    ],
    evidence:[
      {id:'cars',text:'两辆运鱼车并排驶过'},
      {id:'near',text:'几只小船轻轻起伏'},
      {id:'far',text:'远处的船只剩下小黑点'},
      {id:'horizon',text:'水和天连成了一条线'},
      {id:'stay',text:'等一会儿，我还想再看一眼'}
    ]
  };
  const scenes={
    calm:{name:'目光向远处走',line:'近处，小船轻轻起伏；远处的船只剩下黑点，水和天连成一线。',cue:'“远处”“黑点”“水和天连成一线”',reading:'后文把目光引向远方，范围与距离很突出。'},
    surf:{name:'目光追着浪头走',line:'一排排白浪从远处奔来，撞上礁石，碎成漫天的水花；轰鸣声盖过了我们的说话声。',cue:'“一排排”“撞上”“漫天”“轰鸣”',reading:'后文增加了动作、声音与力量，雄壮的气势更突出。'}
  };
  function comparison(sceneId,wordId){
    const scene=scenes[sceneId],word=words.find(w=>w.id===wordId);
    if(!scene||!word)return '';
    const tail=wordId==='zhuang'
      ?(sceneId==='surf'?'浪头、撞击和轰鸣给“壮阔”的气势提供了直接依据。':'“壮阔”也可以形容平静而雄伟的海景；但这几句更直接写出了远与大。若强调气势，还应说清自己依据的整体景象。')
      :wordId==='kuan'?'“宽阔”可以形容水面，并非错搭配；若想突出望不到边的远景，“辽阔”或“广阔”更能贴近这段着眼点。'
      :sceneId==='surf'?'仍能表现海面的大，只是没有把“雄壮的气势”放在词语中心；这不等于句子不通。'
      :'“广阔”和“辽阔”在这里都说得通；“辽阔”尤其容易让人联想到向远处展开的空间。';
    return scene.reading+tail;
  }
  const transfer={
    title:'校园阅读空间开放通知',
    intro:'下周一，一楼阅读区重新开放。请同学们阅读改造记录，按兴趣参加活动。',
    rows:[
      {id:'width',label:'通道',before:'最窄处净宽 1.2 米',after:'最窄处净宽 2.4 米，两人可从容并行'},
      {id:'room',label:'房间',before:'仍在原来的两间教室',after:'仍在原来的两间教室，没有新增房间'},
      {id:'choice',label:'活动',before:'故事朗读、图书推荐',after:'保留原活动，新增天文、推理、科学绘画和戏剧共读'},
      {id:'entry',label:'参加方式',before:'统一参加一种活动',after:'每周可按兴趣选择一种活动'}
    ],
    reference:'一种贴切写法是“通道更宽阔，阅读的天地更广阔”。前半句由净宽变化支持，后半句说的是活动与选择增多，不是房间面积变大。“辽阔的阅读天地”在比喻性表达中也能理解，但这份平实通知用“广阔”通常更自然。不同写法需要对照具体意思讨论，不按一个词机械判错。',
    purpose:'通知直接要告诉同学们开放时间、改造变化和参加方式，也有邀请大家参与的意味。不能仅凭“改造”就断言作者在批评过去的管理，更不能推定作者心里所有想法。'
  };
  const tasks=[
    {title:'先读整段，再选一个词',context:'完整读原创短文，保留选词、原句依据与自己的解释。'},
    {title:'换词，也换后文',context:'比较词义的侧重点与上下文；合理的不同选择不自动判错。'},
    {title:'换成校园通知再判断',context:'从改造表中区分真实宽度与抽象范围，依据材料说明通知的用意。'}
  ];
  const cleanText=value=>typeof value==='string'?value.slice(0,800):'';
  const wordId=value=>words.some(w=>w.id===value)?value:'';
  function sanitizeState(raw){
    const v=raw&&typeof raw==='object'?raw:{};
    const list=(value,allowed)=>Array.isArray(value)?[...new Set(value.filter(x=>allowed.includes(x)))]:[];
    return {
      coldWord:wordId(v.coldWord),coldEvidence:list(v.coldEvidence,cold.evidence.map(e=>e.id)),coldReason:cleanText(v.coldReason),
      labScene:Object.hasOwn(scenes,v.labScene)?v.labScene:'calm',labWord:wordId(v.labWord)||'liao',labReason:cleanText(v.labReason),
      labSeen:list(v.labSeen,Object.keys(scenes).flatMap(s=>words.map(w=>s+':'+w.id))),
      transferA:wordId(v.transferA),transferB:wordId(v.transferB),transferEvidence:list(v.transferEvidence,transfer.rows.map(r=>r.id)),transferReason:cleanText(v.transferReason)
    };
  }
  function isRevision(last,answer,explanation){
    if(!last)return true;
    const previous=last.answer.replace(/^(暂时拿不准；|暂时说不清；)/,'');
    return previous!==answer.trim()||last.explanation!==explanation.trim();
  }
  const L={id:'wordchoice',title:'都是“大”，为什么这里要换个词？',words,cold,scenes,transfer,tasks,comparison,sanitizeState,isRevision};
  root.WordChoiceLesson=L;
  if(typeof module!=='undefined'&&module.exports)module.exports=L;
})(typeof window!=='undefined'?window:globalThis);
