'use strict';
(function(root){
  const id='maiyou',title='共读《卖油翁》：园圃中的相逢';
  const paragraphs=[
    '陈康肃公善射，当世无双，公亦以此自矜。尝射于家圃，有卖油翁释担而立，睨之久而不去。见其发矢十中八九，但微颔之。',
    '康肃问曰：“汝亦知射乎？吾射不亦精乎？”翁曰：“无他，但手熟尔。”康肃忿然曰：“尔安敢轻吾射！”翁曰：“以我酌油知之。”乃取一葫芦置于地，以钱覆其口，徐以杓酌油沥之，自钱孔入，而钱不湿。因曰：“我亦无他，惟手熟尔。”康肃笑而遣之。'
  ];
  // Wording follows the complete two-paragraph textbook selection, not the unabridged Gui Tian Lu entry.
  const notes=[
    [0,'陈康肃公','指北宋官员陈尧咨。“康肃”是他的谥号；“公”是尊称，不是名字。'],
    [0,'善射','擅长射箭。“善”在这里说本领，不是评判品德善恶。'],
    [0,'当世无双','说他当时射箭本领无人可比。这是文章对人物的介绍；后文的自傲并不抹去他的本领。'],
    [0,'以此自矜','凭着这项本领自夸。矜（jīn）。“此”接前文，指射箭出众这件事。'],
    [0,'尝射于家圃','曾经在自家的园子里射箭。尝：曾经；圃（pǔ）：园子。'],
    [0,'释担而立','放下担子，站在那里。释：放下；担读 dàn。做这两个动作的是卖油翁。'],
    [0,'睨之久而不去','睨（nì）：斜着眼看。这里写他不太在意地看陈尧咨射箭，好久没有离开。“去”是离开。'],
    [0,'发矢十中八九','射出的箭，十支能中八九支。矢（shǐ）：箭；中读 zhòng。不能把它改成“每次都百发百中”。'],
    [0,'但微颔之','只是略微点头表示赞许。颔（hàn）：点头。“但”和“微”让这份赞许显得克制，并非完全不认可。'],
    [1,'汝亦知射乎','你也懂射箭吗？汝（rǔ）：你；亦：也。是谁问谁？接着读下句。'],
    [1,'吾射不亦精乎','我射箭的本领不也很精湛吗？吾：我。“不亦……乎”带着反问语气；联系“自矜”，可以读出他期待对方认同。'],
    [1,'无他，但手熟尔','没有别的奥妙，只是手法熟练罢了。这里的“尔”同“耳”，在句末收住语气，不是“你”。'],
    [1,'忿然','忿（fèn）：气愤。忿然就是气愤的样子；“然”在这里表示“……的样子”。'],
    [1,'尔安敢轻吾射','你怎么敢轻视我射箭的本领！尔：你；安：怎么；轻：轻视。“射”在“吾射”里指射箭的本领。'],
    [1,'以我酌油知之','凭我倒油的经验，知道射箭也靠手熟这个道理。酌（zhuó）：这里指倒油。“之”指这个道理，不指陈尧咨本人。'],
    [1,'乃取一葫芦置于地','于是取出一个葫芦，放在地上。乃：于是；置：放置。动作的主语仍是卖油翁。'],
    [1,'以钱覆其口','用一枚铜钱盖住葫芦口。覆（fù）：盖；“其”指葫芦。“以”在这里说所用的器物。'],
    [1,'徐以杓酌油沥之','慢慢用勺子舀油，往葫芦里倒。徐：慢慢地；杓（sháo）同“勺”；沥（lì）：液体向下滴、注。'],
    [1,'自钱孔入，而钱不湿','油从铜钱的孔里进入葫芦，铜钱却没有被油沾湿。“自”是从；承接前句，进入的是油。'],
    [1,'因曰','于是说道。说话的仍是卖油翁；这次话紧接着他的演示。'],
    [1,'我亦无他，惟手熟尔','我也没有别的奥妙，只是手熟罢了。惟：只。“我亦”把同样的道理落回自己身上。'],
    [1,'笑而遣之','笑着让卖油翁走了。遣（qiǎn）：打发。“之”指卖油翁；文字没有继续交代陈尧咨日后的行为。']
  ];
  const pairs=[
    {key:'尔',a:'但手熟尔',b:'尔安敢轻吾射',meaningA:'罢了（句末语气词，同“耳”）',meaningB:'你（称呼对方）',tip:'先看位置和句意：一句在收束说明，一句在对着人责问。不能见到“尔”就一律译成“你”。'},
    {key:'以',a:'以我酌油知之',b:'以钱覆其口',meaningA:'凭、靠：凭倒油的经验',meaningB:'用：用铜钱盖住葫芦口',tip:'同是“以”，前一句交代认识的根据，后一句交代所用的器物。把后面的内容接上，意思才落地。'},
    {key:'射',a:'尝射于家圃',b:'尔安敢轻吾射',meaningA:'射箭这个动作',meaningB:'射箭的本领',tip:'前一句说在园子里做什么；后一句说轻视什么。读句子中的作用，比背一个孤立释义可靠。'}
  ];
  const variants=[
    {label:'原句',text:'但微颔之。',read:'“颔”保留了赞许；“但”限制反应，“微”写程度。三处合起来：不是喝彩，也不是全盘否定。'},
    {label:'去掉“但、微”',text:'颔之。〔本站比较句〕',read:'仍然是点头，但反应的限制和轻微程度不再明确。删掉两个字，人物态度的分寸变淡了。'},
    {label:'换成另一种反应',text:'大声称赞之。〔本站比较句〕',read:'这就变成热烈赞赏了，与原文的反应不同；后面陈尧咨的气愤也少了一层铺垫。这不是原文异本。'}
  ];
  const steps=[
    {label:'取 · 置',quote:'乃取一葫芦置于地',meaning:'卖油翁取出葫芦，把它放在地上。',focus:'“乃”接着对话，叙述从说话转到行动。“取、置”先安排器物。',objects:['葫芦']},
    {label:'覆',quote:'以钱覆其口',meaning:'用铜钱盖住葫芦口，钱孔留在中间。',focus:'“以钱”说明用什么，“其口”说明盖在哪里。先把这两个关系对上，再想象画面。',objects:['葫芦','铜钱']},
    {label:'徐 · 酌',quote:'徐以杓酌油',meaning:'用勺子舀油，动作慢下来。',focus:'“杓”是工具，“徐”写速度。作者不只说技艺高，还写了动作怎样完成。',objects:['葫芦','铜钱','勺']},
    {label:'沥 · 入',quote:'沥之，自钱孔入',meaning:'把油往葫芦里倒，油从铜钱孔进入。',focus:'“自钱孔入”省去了“油”这个主语。前面倒油的是卖油翁，这里从钱孔进入葫芦的是油；不是铜钱掉了进去。',objects:['葫芦','铜钱','勺','油']},
    {label:'而钱不湿',quote:'而钱不湿',meaning:'油进入葫芦，铜钱却没有沾上油。',focus:'动作写完，补出结果。“而”带出转折：油已注入，铜钱却不湿。这一结果让读者看见手法的准确。',objects:['葫芦','铜钱','勺','油','结果']}
  ];
  const dialogues=[
    {who:'陈尧咨',quote:'汝亦知射乎？吾射不亦精乎？',read:'先问对方懂不懂，再反问自己的本领是否精湛。连着“自矜”读，可以听出期待赞许的意味。'},
    {who:'卖油翁',quote:'无他，但手熟尔。',read:'一句话把精湛技艺归到“手熟”。他还没有展示自己怎样做到。'},
    {who:'陈尧咨',quote:'尔安敢轻吾射！',read:'“安敢”是责问，加上“忿然”，语气明显升高。文中直接写出的情绪是气愤。'},
    {who:'卖油翁',quote:'以我酌油知之。',read:'他把自己倒油的经验作为依据，接着用行动展示。原文没有写他的音量，不必替他补一句“轻声说道”。'},
    {who:'卖油翁',quote:'我亦无他，惟手熟尔。',read:'先前说对方“手熟”，现在说“我亦”：同一道理也适用于自己的本领。前后两句互相照应。'}
  ];
  // The final interpretation is anchored to evidence, never scored as a unique mental state.
  const readings=[
    {label:'文字直接写了什么',claim:'陈尧咨先“忿然”，最后“笑而遣之”。',evidence:'可确认的是情绪表现与处理方式变了：从气愤责问，到笑着让对方离开。',limit:'“笑”没有单独说明它是佩服、尴尬，还是几种情绪混合。'},
    {label:'怎样理解有依据',claim:'他见到酌油的本领，先前那种气愤与自矜受到触动。',evidence:'这层理解联系了酌油成功、卖油翁再次说“手熟”，以及陈尧咨前后不同的反应。也可以进一步讨论“折服”或“尴尬”各自的依据。',limit:'这是结合上下文的理解。可以说“可见、可以理解为”，不必把一种内心解释说成唯一事实。'},
    {label:'哪一步说得太满',claim:'陈尧咨从此彻底改掉了骄傲，再也不自夸。',evidence:'课文到“笑而遣之”就结束了，没有写“从此”以后的生活。',limit:'我们可以谈故事对自己的启发，但不能把愿望续写成作者已经交代的结局。'}
  ];
  const tasks=[{title:'《卖油翁》共读便笺',context:'全文点读、词句对照、动作慢读与对话回看。只读只聊也可以，不自动判分，不据收好认定掌握。',source:paragraphs.join('\n')}];
  const sources=[['教材影印页：七年级下册《卖油翁》（第三方镜像）','https://fliphtml5.com/cozhh/jfkv/义务教育教科书·语文七年级下册/82/'],['原文交叉核对：香港教育局《卖油翁》参考文本','https://www.edb.gov.hk/attachment/tc/curriculum-development/kla/chi-edu/recommended-passages/ks3_14_text.pdf']];
  function sanitize(raw){const s=raw&&typeof raw==='object'?raw:{};const n=(v,max)=>Number.isInteger(v)&&v>=0&&v<=max?v:0;return {page:n(s.page,2),pair:n(s.pair,2),variant:n(s.variant,2),step:n(s.step,4),reading:n(s.reading,2),paragraph:s.paragraph===2?2:1};}
  function segments(index){const text=paragraphs[index];if(typeof text!=='string')return [];let cursor=0;const result=[];notes.forEach(([p,word],n)=>{if(p!==index)return;const at=text.indexOf(word,cursor);if(at<0)throw Error('Annotation does not match original: '+word);if(at>cursor)result.push({text:text.slice(cursor,at)});result.push({text:word,note:n});cursor=at+word.length;});if(cursor<text.length)result.push({text:text.slice(cursor)});return result;}
  const api={id,title,paragraphs,notes,pairs,variants,steps,dialogues,readings,tasks,sources,sanitize,segments};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.MaiyouLesson=api;
})(typeof window!=='undefined'?window:globalThis);
