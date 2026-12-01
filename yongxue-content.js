'use strict';
(function(root){
  const id='yongxue',title='共读《咏雪》：同一场雪，两个比喻为什么都像，又不一样？';
  const text='谢太傅寒雪日内集，与儿女讲论文义。俄而雪骤，公欣然曰：“白雪纷纷何所似？”兄子胡儿曰：“撒盐空中差可拟。”兄女曰：“未若柳絮因风起。”公大笑乐。即公大兄无奕女，左将军王凝之妻也。';
  const notes=[
    ['谢太傅','太傅（fù）是官名，这里称谢安。他是东晋人；记录这则故事的《世说新语》编撰于南朝宋。'],
    ['内集','家里聚会。“内”点出是在家中。'],
    ['儿女','这里指子侄等家中晚辈，不只指谢安自己的儿子和女儿。'],
    ['讲论文义','讲解、讨论文章的义理。“论文”在这里不是今天所说的学术论文。'],
    ['俄而','俄（é）而：不久，一会儿。短短两个字，把叙述推进到了雪势变化的时刻。'],
    ['雪骤','骤（zhòu）：急。雪下得急了、紧了；这两个字没有给出雪花的精确大小或风速。'],
    ['欣然','高兴的样子。先有神态，再有问话。'],
    ['何所似','像什么。“白雪纷纷何所似”就是问：这纷纷扬扬的白雪像什么？'],
    ['兄子胡儿','谢安哥哥的儿子；胡儿是谢朗的小名。这是人物关系，不是谢安的儿子。'],
    ['差可拟','大体可以相比。“拟”是相比，“差”在这里表示大致，不是说比喻很差。'],
    ['兄女','谢安哥哥的女儿，指谢道韫（yùn）。末句会补出她的身份。'],
    ['未若','不如，比不上。她是在前一个回答的基础上，提出另一个比喻。'],
    ['柳絮','絮（xù）。柳树种子连着白色绒毛，容易随风飘飞；不是柳叶，也不是白色花瓣。'],
    ['因风起','凭借风飞扬起来。这里的“因”是凭借；“起”让画面有了动态。'],
    ['公大笑乐','谢安高兴地大笑。“乐”是高兴。原文没有接着写“他宣布谁赢”。'],
    ['即公大兄无奕女，左将军王凝之妻也','（她）就是谢安大哥谢奕（yì）的女儿、左将军王凝之的妻子。“她”接上文的兄女；这句是叙述者补充身份，不是谢安说的话。']
  ];
  const tasks=[
    {title:'两种比喻，各抓住了什么？',context:'完整阅读《咏雪》，先保留自己的第一印象，再用颜色、形态与动作三个角度比较。第一印象不判对错。'},
    {title:'笑声之后，原文还告诉了什么？',context:'区分原文明说、有依据的理解、原文不足以支持的判断；开放解释只留原话。'},
    {title:'换到雨后：为什么比喻也变了？',context:'阅读本站原创短文《雨后的走廊》，独立选择理解和两处证据，再看讲解。'}
  ];
  const impressions=['我先想到撒盐','我先想到柳絮','我还想比较一下'];
  const classes=['原文明说','有依据的理解','原文不足以支持'];
  const claims=[
    {text:'谢安听过两个回答后，高兴地大笑。',kind:0,explain:'“公大笑乐”紧接两个回答。这是叙述直接写出的动作和情绪。'},
    {text:'结尾专门补出兄女的身份，可以读出编述者对她的关注与赞赏。',kind:1,explain:'叙述在两人回答之后，只进一步交代兄女的身份。这支持“关注与赞赏”的常见理解，但原文没有直接说“我赞赏她”。解释要交代依据，不冒充人物原话。'},
    {text:'谢安亲口宣布：谢朗答错了，柳絮是唯一正确答案。',kind:2,explain:'文章只有“大笑乐”，没有这句宣判。赞赏一个比喻，不等于认定另一个完全没有相似之处，也不等于其他比喻都不成立。'}
  ];
  const modern='雨停了，我走过教学楼的走廊。台阶旁，一洼水像一面小镜子。水洼里完整映着窗框，连小格子也数得清。小林走下台阶，鞋尖碰到了水边。水纹一圈圈荡开，阳光碎成小片，一闪一闪，像撒开的碎银。他停下来等我。我也停住，又看了一会儿那洼水。';
  const interpretations=['前后两个比喻都只是在说水很多。','前写完整倒影，后写细碎闪光；比喻跟着景象变化。','写成“碎银”，证明水比刚才更深。','“碎银”更华丽，所以“小镜子”那句应该删掉。'];
  const evidence=['雨停了，我走过教学楼的走廊。','水洼里完整映着窗框，连小格子也数得清。','水纹一圈圈荡开，阳光碎成小片，一闪一闪','他停下来等我。'];
  const hints=[
    ['先只比颜色：盐粒和柳絮都能让人联想到白。','再比较动作：“撒”与“因风起”各让你想到怎样的姿态？'],
    ['先看说话者：末句是谁在交代身份？它不是带引号的人物话语。','“可以读出”是解释，“亲口宣布”却要求原文真有那句话。别把两种强度混在一起。'],
    ['沿着时间找：鞋尖碰到水边之前和之后，水面有什么不同？','各找一处证据：一处解释“小镜子”，另一处解释“碎银”。']
  ];
  tasks[0].source=text;
  tasks[1].source='原文：公大笑乐。即公大兄无奕女，左将军王凝之妻也。';
  tasks[1].task=claims.map((c,i)=>(i+1)+'．'+c.text).join(' ');
  tasks[2].source='本站原创《雨后的走廊》：'+modern;
  function sanitize(raw){const s=raw&&typeof raw==='object'?raw:{};const int=(v,min,max,fallback)=>Number.isInteger(v)&&v>=min&&v<=max?v:fallback;return {page:int(s.page,0,3,0),impression:int(s.impression,0,2,-1),kinds:Array.from({length:3},(_,i)=>int(s.kinds?.[i],0,2,-1)),interpretation:int(s.interpretation,0,3,-1),evidence:[...new Set(Array.isArray(s.evidence)?s.evidence.filter(v=>Number.isInteger(v)&&v>=0&&v<4):[])].slice(0,2).sort(),reasons:Array.from({length:3},(_,i)=>typeof s.reasons?.[i]==='string'?s.reasons[i].slice(0,600):''),hints:Array.from({length:3},(_,i)=>int(s.hints?.[i],0,2,0)),mode:int(s.mode,0,2,0),time:int(s.time,0,100,0),read:s.read===true};}
  function answer(i,s){if(i===0)return impressions[s.impression]||'尚未选择';if(i===1)return claims.map((c,j)=>(j+1)+'．'+(classes[s.kinds[j]]||'尚未分类')).join('；');return (interpretations[s.interpretation]||'尚未选择')+'；证据：'+(s.evidence.map(n=>evidence[n]).join(' / ')||'尚未选择');}
  function judge(i,s){if(i===0)return null;if(i===1)return s.kinds.some(n=>n<0)?null:s.kinds.every((n,j)=>n===claims[j].kind);return s.interpretation<0||s.evidence.length!==2?null:s.interpretation===1&&s.evidence.join(',')==='1,2';}
  function revised(last,answer,reason){return !!last&&(last.answer.replace(/^暂时不确定；/,'')!==answer||last.explanation!==reason.trim());}
  // A bounded illustration of the two metaphors, not a reconstruction of snowfall.
  function particles(kind,time){const p=Math.max(0,Math.min(100,time))/100;return Array.from({length:18},(_,i)=>{const x=36+(i%6)*44,y=25+Math.floor(i/6)*27;return kind==='salt'?{x:x+(i%3-1)*p*12,y:y+p*108}:{x:x+Math.sin(p*Math.PI*1.3+i*.7)*p*24,y:y+56-p*40+Math.sin(p*Math.PI+i)*p*16};});}
  const api={id,title,text,notes,tasks,impressions,classes,claims,modern,interpretations,evidence,hints,sanitize,answer,judge,revised,particles};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.YongxueLesson=api;
})(typeof window!=='undefined'?window:globalThis);
