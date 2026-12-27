/* Teaching material and fresh transfer tasks. No student answer sheets or personal data. */
(function(root){
 'use strict';
  const inUnit=typeof module!=='undefined'&&module.exports?require('./answer-units.js'):root.answerInUnit||(value=>String(value??'').trim());
 const lessons=[
  {id:'target',subject:'数学',title:'求出了 c，答完了吗？',focus:'先认清目标，再决定除法的方向。',source:'已知 a×b＝1/4，a×b×c＝1/5，求 1/c。',body:'<p>先把 a×b 看成同一个整体，就得到 <strong>1/4 × c＝1/5</strong>。所以 c＝1/5 ÷ 1/4＝4/5。</p><div class="relation"><span>1/4</span><span>乘 4/5 →<br>← 乘 5/4</span><span>1/5</span></div><p>从 1/4 到 1/5，量变小，乘的数是 4/5；反过来恢复原量，要乘 5/4。<strong>c 与 1/c 是两个不同的目标。</strong></p><p class="answer-line">本题：1/c＝5/4。也可直接算 (a×b) ÷ (a×b×c)＝(1/4)÷(1/5)＝5/4。</p><p>最后把答案放回问题里读一遍：“我现在写的是 c，还是 1/c？”不是每道题都要先求 c，直接找到所求量的关系也可以。</p>',takeaway:'算出的数，要能说出它是谁。'},
  {id:'work',subject:'数学',title:'7/8 是几天，还是完成了多少？',focus:'把工作量、每天完成量和时间分开。',source:'杨阿姨单独做需6天，洪阿姨单独做需8天。合作3天后，剩下的由洪阿姨单独做，还需几天？',body:'<p>把整批童装看成单位“1”。杨每天完成全部的 1/6，洪每天完成全部的 1/8；合作每天完成 7/24。</p><ol class="steps"><li>合作3天：3×(1/6＋1/8)＝7/8。<b>这是已完成的工作量占比，不能写“天”。</b></li><li>还剩：1－7/8＝1/8。这仍是工作量占比。</li><li>洪每天完成1/8，剩下的也是1/8，所以还需 (1/8)÷(1/8)＝1天。</li></ol><p class="answer-line">工作量 ÷ 每天完成的工作量＝所需天数。本题问“还需”，答案是1天；从开工到完工一共4天，是另一个量。</p><div id="work-model"></div><p>下面的24件只是帮助看见关系的假设，不是题目给定的实际总件数。</p>',takeaway:'每个中间数都带着含义，不能一路都写“天”。'},
  {id:'english',subject:'英语',title:'Keep your head up：把整句话读通',focus:'主题、图片、句子结构与搭配一起核对。',source:'Keep your h_____ up and stay positive. 图片中的孩子抬着头。',body:'<p class="english-line">Keep your <strong>head</strong> up and stay positive.</p><p>head 是“头”。Keep your head up 字面是“抬起头”，在鼓励的场景里也有“振作起来、别灰心”的意思。</p><div class="compare"><div><b>Keep your head up.</b><p>抬起头，振作起来。</p></div><div><b>Keep healthy.</b><p>保持健康。healthy 是形容词，不放进 your ___ up 这个搭配里。</p></div></div><p>同一组练习里的其他空：have a <b>cough</b>、have a bad <b>cold</b>、is <b>crying</b> now、write an <b>email</b>。cry 变 crying 保留 y，直接加 ing。</p><p>可以先说给球场上失误的队友听：<span lang="en">“Keep your head up. You can try again.”</span> 再想想，声音太大时才会用 <span lang="en">“Keep your voice down.”</span> 同一个 keep，跟的词块不同，意思就不同。</p>',takeaway:'学一个词块，也学它适合出现的场景。'},
  {id:'sounds',subject:'语文',title:'绷紧绳子，和绷住笑，是同一个读音吗？',focus:'先看在句子里的意思，再选读音。',source:'精湛的表演哄逗观众，严肃的爸爸也绷不住笑了起来；内蒙古草原像蒙上轻纱，如幽雅的仙境。',body:'<div class="word-grid"><div><b>精湛 zhàn</b><p>技艺精深。</p></div><div><b>哄逗 hǒng</b><p>用言语、动作逗人喜欢。</p></div><div><b>绷不住笑 běng</b><p>本想强忍着表情，却忍不住笑了。</p></div></div><p>对着意思分组：<b>绷 bēng 紧、绷 bēng 带</b>；<b>绷 běng 着脸、绷 běng 不住笑</b>。这里讲的是“强忍表情”的语境。</p><p>“哄”也不能一律读一个音：<b>哄 hōng 堂大笑</b>是很多人同时发声；<b>哄 hǒng 孩子</b>是逗劝；<b>起哄 hòng</b>是吵闹。</p><p>另一句：内<b>蒙 měng</b>古；<b>蒙 méng</b>上轻纱；幽<b>雅 yǎ</b>。把词放回句子，比孤立背几个拼音更有依据。</p>',takeaway:'多音字的选择，要与这一处的词义对应。'},
  {id:'characters',subject:'语文',title:'能读出来，还要把字写准确',focus:'用词义区分同音字，用部件核对字形。',source:'看拼音写词：站在高高的 xuán yá 上；大 dù 河、shuài 领、手 liú 弹、fēng 狂、áng 扬、大义 lǐn 然、bó 斗。',body:'<div class="word-grid"><div><b>悬 xuán</b><p>悬崖、悬挂、悬停。上部“县”7笔，下部“心”4笔，共11笔；写完核对横画和“厶”，不凭轮廓添减笔。</p></div><div><b>渡 dù</b><p>大渡河、渡河。过河用“渡”；度过假期用“度”。</p></div><div><b>率 shuài</b><p>率领＝带领。不是“元帅”的“帅”。</p></div><div><b>榴 liú</b><p>手榴弹。留意木字旁和右边的“留”。</p></div><div><b>疯 fēng</b><p>疯狂。别只按声音写成“风”。</p></div><div><b>昂 áng</b><p>昂扬、昂首。写完核对下半部分，不凭印象添笔。</p></div><div><b>凛 lǐn</b><p>大义凛然。注意两点水和右边的字形。</p></div><div><b>搏 bó</b><p>搏斗、拼搏：与奋力行动有关，用提手旁。“博学”强调广博，用“博”。</p></div></div><p>练的时候先把答案遮住，在纸上写一个词；再对照它究竟差在哪一笔或哪个部件。只练真正写错的词，不要求把整段全部重抄。</p><p class="small-note">本页列出题目涉及的规范写法；不根据照片中重叠的笔迹，猜测某个学生究竟写错了哪些字。键盘选对汉字，也不等于已能手写。</p>',takeaway:'让“读音—词义—字形”连起来。'},
  {id:'rhetoric',subject:'语文',title:'三个“冷得”，为什么还不够？',focus:'分清比喻和排比，别只复制几个相同的字。',source:'枫叶真红，红得像火焰；枫叶真艳，艳得像霞光；枫叶真密，密得看不见枝干。要求运用同样的修辞手法。',body:'<p>先拆开看：把枫叶的红比作火焰、艳比作霞光，是<b>比喻</b>；连续三个结构相似、意思相关的分句，是<b>排比</b>。第三分句写结果，本身不是比喻。</p><div class="compare"><div><b>冷得蛇躲起来；冷得人戴手套；冷得我不想出门。</b><p>有连续铺陈，也有具体表现；但没有明确把一种事物比成另一种事物。</p></div><div><b>雨落在瓦上，响起一阵细碎的鼓点；落在荷叶上，滚成一颗颗亮晶晶的珍珠；落在池塘里，漾开一圈圈涟漪。</b><p>三个“落在……，……”形成排比；雨声写成鼓点，水珠写成珍珠，是比喻。第三处直接写水面的变化，留住真实的观察。</p></div></div><p>先读到雨声、水珠和水纹，再看这些写法怎样让场景清楚；不用为了凑修辞给每句话硬加一个喻体。判断比喻时，说得出“把谁比作谁”；判断排比时，看三个或以上相关分句的结构怎样呼应。出现“像”不一定就是比喻，比如“他像是累了”是在推测。</p><p>这次先读懂并比较表达，不要求再写一篇或补一段仿写。原卷具体评分仍以学校要求为准。</p>',takeaway:'先找到原句真正用的方法，再核对要求。'},
  {id:'persuade',subject:'语文',title:'分条陈述，句式和标点怎样配合？',focus:'先用句式分清条目，再用标点标清层次。',source:'小奇非常喜欢踢足球，他想请求妈妈允许自己加入学校的足球社团，他该怎么说才能得到妈妈的支持？请用分条陈述的形式写一写。',body:'<p>这题要在请求妈妈支持的情境里，按<strong>“分条陈述”</strong>的形式说清理由。先检查有没有一条一条说理由、句式是否清楚、标点是否合适。</p><ul class="steps"><li><b>每条说清一个意思：</b>锻炼身体是一条，学习配合是另一条。</li><li><b>分条句式前后呼应：</b>可以用“一是……二是……”，也可以用“第一……第二……”。条目清楚，不一定要另起行。</li><li><b>标点标清三层：</b>总说引出条目，可用冒号；同一句中分项列举，可用分号分隔；整句说完，用句号。</li></ul><div class="compare"><div><b>在一段里分条</b><p>妈妈，我想参加学校足球社团。踢球有两个好处<strong>：</strong>一是锻炼身体<strong>；</strong>二是学习与队友配合<strong>。</strong></p></div><div><b>另起行分条</b><p>妈妈，我想参加学校足球社团，理由有两点<strong>：</strong><br>第一，踢球能锻炼身体<strong>。</strong><br>第二，训练能培养合作意识<strong>。</strong></p></div></div><p>看看符号的样子：分号<strong>“；”</strong>上面是点，下面像逗号；冒号<strong>“：”</strong>上下都是点。写清楚，才能让读者看清条目之间的停顿。</p><p class="small-note">别背成“分条就只能用分号”：简单、紧凑的分句之间也可能用逗号；各条独立成句时可用句号。这里展示两种清楚的写法，不是唯一答案。</p>',takeaway:'先圈出题目的形式要求，再核对条目、句式和标点。'},
  {id:'quotes',subject:'语文',title:'名句大意记得，字也要对得上',focus:'理解整句，再核对关键词和字形。',source:'按语境补充李纲、曹植、陆游与《论语》中的名句。',body:'<div class="quote-list"><blockquote>祖宗疆土，当以死守，不可以尺寸与人。<small>李纲：强调守护国土。注意“宗”“疆”。</small></blockquote><blockquote>捐躯赴国难，视死忽如归。<small>曹植《白马篇》：为国赴难、不惧牺牲。是“视死忽如归”，不能漏掉“忽”。</small></blockquote><blockquote>位卑未敢忘忧国。<small>陆游《病起书怀》：身份低微，仍未忘记忧虑国事。“未”不是“末”。</small></blockquote><blockquote>志士仁人，无求生以害仁，有杀身以成仁。<small>《论语·卫灵公》：不为保全生命而损害仁德。留意“仁人”与“仁”的含义。</small></blockquote></div><p>核对字形时，可以看：<b>未</b>的上横短、下横长；<b>末</b>的上横长、下横短。“视”右边是“见”，不是“祝”的“兄”。</p><p>先遮住原文，再按意思回忆一句。口头完整但纸上写错，就集中练那个字；整句都想不起，再回到语境和句意。网页输入不能替代纸笔字形检查。</p>',takeaway:'理解、提取与手写准确，是需要分别看的三件事。'},
  {id:'sequence',subject:'语文',title:'选“有误”，要找出哪一处不符合课文',focus:'把选项拆成可核对的事实，不只看熟悉的词。',source:'《草原》的美；《狼牙山五壮士》的事件顺序；《穷人》的作者与人物；邱少云的事迹。选择有误的一项。',body:'<section class="local-readings" aria-label="四篇课文全文"><h3>先读原文，再核对选项</h3><p>四篇全文都在本页。点标题展开，再点标题收起；也可以用文末的收起按钮。按需要读，不用一次读完四篇。</p><details class="local-reading" id="reading-langya"><summary><span>《狼牙山五壮士》</span><small>全文 · 999字</small></summary><div class="reading-text"><p class="reading-byline">沈重</p><div class="reading-prose"><p>1941年秋，日寇集中兵力，向我晋察冀根据地大举进犯。当时，七连奉命在狼牙山一带坚持游击战争。经过一个多月英勇奋战，七连决定向龙王庙转移，把掩护群众和连队转移的任务交给了六班。</p><p>为了拖住敌人，七连六班的五个战士一边痛击追上来的敌人，一边有计划地把大批敌人引上了狼牙山。他们利用险要的地形，把冲上来的敌人一次又一次地打了下去。班长马宝玉沉着地指挥战斗，让敌人走近了，才下命令狠狠地打。副班长葛振林打一枪就大吼一声，好像细小的枪口喷不完他的满腔怒火。战士宋学义扔手榴弹总要把胳膊抡一个圈，好使出浑身的力气。胡德林和胡福才这两个小战士把脸绷得紧紧的，全神贯注地瞄准敌人射击。敌人始终不能前进一步。在崎岖的山路上，横七竖八地躺着许多敌人的尸体。</p><p>五位战士胜利地完成了掩护任务，准备转移。面前有两条路：一条通往主力转移的方向，走这条路可以很快追上连队，可是敌人紧跟在身后；另一条是通向狼牙山的顶峰棋盘陀，那儿三面都是悬崖绝壁。走哪条路呢？为了不让敌人发现群众和连队主力，班长马宝玉斩钉截铁地说了一声：“走！”带头向棋盘陀走去。战士们热血沸腾，紧跟在班长后面。他们知道班长要把敌人引上绝路。</p><p>五位壮士一面向顶峰攀登，一面依托大树和岩石向敌人射击。山路上又留下了许多具敌人的尸体。到了狼牙山峰顶，五位壮士居高临下，继续向紧跟在身后的敌人射击。不少敌人坠落山涧，粉身碎骨。班长马宝玉负伤了，子弹都打完了，只有胡福才手里还剩下一颗手榴弹。他刚要拧开盖子，马宝玉抢前一步，夺过手榴弹插在腰间，猛地举起一块磨盘大的石头，大声喊道：“同志们！用石头砸！”顿时，石头像雹子一样，带着五位壮士的决心，带着中国人民的仇恨，向敌人头上砸去。山坡上传来一阵叽里呱啦的叫声，敌人纷纷滚落深谷。</p><p>又一群敌人扑上来了。马宝玉嗖的一声拔出手榴弹，拧开盖子，用尽全身气力扔向敌人。随着一声巨响，手榴弹在敌群中开了花。</p><p>五位壮士屹立在狼牙山顶峰，眺望着群众和部队主力远去的方向。他们回头望望还在向上爬的敌人，脸上露出胜利的喜悦。班长马宝玉激动地说：“同志们，我们的任务胜利完成了！”说罢，他把那支从敌人手里夺来的枪砸碎了，然后走到悬崖边上，像每次发起冲锋一样，第一个纵身跳下深谷。战士们也昂首挺胸，相继从悬崖往下跳。狼牙山上响起了他们壮烈豪迈的口号声：</p><p>“打倒日本帝国主义！”</p><p>“中国共产党万岁！”</p><p>这是英雄的中国人民坚强不屈的声音！这声音惊天动地，气壮山河！</p></div><button type="button" class="secondary reading-close" data-close-reading>收起全文，回到课文列表</button></div></details><details class="local-reading" id="reading-grassland"><summary><span>《草原》</span><small>全文 · 980字</small></summary><div class="reading-text"><p class="reading-byline">老舍</p><div class="reading-prose"><p>这次，我看到了草原。那里的天比别处的更可爱，空气是那么清鲜，天空是那么明朗，使我总想高歌一曲，表示我满心的愉快。在天底下，一碧千里，而并不茫茫。四面都有小丘，平地是绿的，小丘也是绿的。羊群一会儿上了小丘，一会儿又下来，走在哪里都像给无边的绿毯绣上了白色的大花。那些小丘的线条是那么柔美，就像只用绿色渲染，不用墨线勾勒的中国画那样，到处翠色欲流，轻轻流入云际。这种境界，既使人惊叹，又叫人舒服，既愿久立四望，又想坐下低吟一首奇丽的小诗。在这境界里，连骏马和大牛都有时候静立不动，好像回味着草原的无限乐趣。</p><p>我们访问的是陈巴尔虎旗。汽车走了一百五十里，才到达目的地。一百五十里全是草原。再走一百五十里，也还是草原。草原上行车十分洒脱，只要方向不错，怎么走都可以。初入草原，听不见一点儿声音，也看不见什么东西，除了一些忽飞忽落的小鸟。走了许久，远远地望见了一条迂回的明如玻璃的带子——河！牛羊多起来，也看到了马群，隐隐有鞭子的轻响。快了，快到了。忽然，像被一阵风吹来似的，远处的小丘上出现了一群马，马上的男女老少穿着各色的衣裳，群马疾驰，襟飘带舞，像一条彩虹向我们飞过来。这是主人来到几十里外欢迎远客。见到我们，主人们立刻拨转马头，欢呼着，飞驰着，在汽车左右与前面引路。静寂的草原热闹起来：欢呼声，车声，马蹄声，响成一片。车跟着马飞过小丘，看见了几座蒙古包。</p><p>蒙古包外，许多匹马，许多辆车。人很多，都是从几十里外乘马或坐车来看我们的。主人们下了马，我们下了车。也不知道是谁的手，总是热乎乎地握着，握住不散。大家的语言不同，心可是一样。握手再握手，笑了再笑。你说你的，我说我的，总的意思是民族团结互助。</p><p>也不知怎的，就进了蒙古包。奶茶倒上了，奶豆腐摆上了，主客都盘腿坐下，谁都有礼貌，谁都又那么亲热，一点儿不拘束。不大一会儿，好客的主人端进来大盘的手抓羊肉。干部向我们敬酒，七十岁的老翁向我们敬酒。我们回敬，主人再举杯，我们再回敬。这时候，鄂温克姑娘们戴着尖尖的帽子，既大方，又稍有点儿羞涩，来给客人们唱民歌。我们同行的歌手也赶紧唱起来，歌声似乎比什么语言都更响亮，都更感人，不管唱的是什么，听者总会露出会心的微笑。饭后，小伙子们表演套马、摔跤，姑娘们表演了民族舞蹈。客人们也舞的舞，唱的唱，还要骑一骑蒙古马。太阳已经偏西，谁也不肯走。是啊！蒙汉情深何忍别，天涯碧草话斜阳！</p></div><button type="button" class="secondary reading-close" data-close-reading>收起全文，回到课文列表</button></div></details><details class="local-reading" id="reading-poor"><summary><span>《穷人》</span><small>全文 · 1714字</small></summary><div class="reading-text"><p class="reading-byline">列夫·托尔斯泰</p><div class="reading-prose"><p>渔夫的妻子桑娜坐在火炉旁补一张破帆。屋外寒风呼啸，汹涌澎湃的海浪拍击着海岸，溅起一阵阵浪花。海上正起着风暴，外面又黑又冷，这间渔家的小屋里却温暖而舒适。地扫得干干净净，炉子里的火还没有熄，食具在搁板上闪闪发亮。挂着白色帐子的床上，五个孩子正在海风呼啸声中安静地睡着。丈夫清早驾着小船出海，这时候还没有回来。桑娜听着波涛的轰鸣和狂风的怒吼，感到心惊肉跳。</p><p>古老的钟发哑地敲了十下，十一下……始终不见丈夫回来。桑娜沉思：丈夫不顾惜身体，冒着寒冷和风暴出去打鱼，她自己也从早到晚地干活，还只能勉强填饱肚子。孩子们没有鞋穿，不论冬夏都光着脚跑来跑去；吃的是黑面包，菜只有鱼。不过，感谢上帝，孩子们都还健康，没什么可抱怨的。桑娜倾听着风暴的声音，“他现在在哪儿？上帝啊，保佑他，救救他，开开恩吧！”她自言自语着。</p><p>睡觉还早。桑娜站起身来，把一块很厚的围巾包在头上，提着马灯走出门去。她想看看灯塔上的灯是不是亮着，丈夫的小船能不能望见。海面上什么也看不见。风掀起她的围巾，卷着被刮断的什么东西敲打着邻居小屋的门。桑娜想起了傍晚就想去探望的那个生病的女邻居。“没有一个人照顾她啊！”桑娜一边想一边敲了敲门。她侧着耳朵听，没有人答应。</p><p>“寡妇的日子真困难啊！”桑娜站在门口想，“孩子虽然不算多——只有两个，可是全靠她一个人张罗，如今又加上病。唉，寡妇的日子真难过啊！进去看看吧！”</p><p>桑娜一次又一次地敲门，仍旧没有人答应。</p><p>“喂，西蒙！”桑娜喊了一声，心想，莫不是出什么事了？她猛地推开门。</p><p>屋子里没有生炉子，又潮湿又阴冷。桑娜举起马灯，想看看病人在什么地方。首先投入眼帘的是对着门的一张床，床上仰面躺着她的女邻居。她一动不动。桑娜把马灯举得更近一些，不错，是西蒙。她头往后仰着，冰冷发青的脸上显出死的宁静，一只苍白僵硬的手像要抓住什么似的，从稻草铺上垂下来。就在这死去的母亲旁边，睡着两个很小的孩子，都是卷头发，圆脸蛋，身上盖着旧衣服，蜷缩着身子，两个浅黄头发的小脑袋紧紧地靠在一起。显然，母亲在临死的时候，拿自己的衣服盖在他们身上，还用旧头巾包住他们的小脚。孩子呼吸均匀而平静，睡得正香甜。</p><p>桑娜用头巾裹住睡着的孩子，把他们抱回家里。她的心跳得很厉害，自己也不知道为什么要这样做，但是觉得非这样做不可。她把这两个熟睡的孩子放在床上，让他们同自己的孩子睡在一起，又连忙把帐子拉好。</p><p>桑娜脸色苍白，神情激动。她忐忑不安地想：“他会说什么呢？这是闹着玩的吗？自己的五个孩子已经够他受的了……是他来啦？……不，还没来！……为什么把他们抱过来啊？……他会揍我的！那也活该，我自作自受……嗯，揍我一顿也好！”</p><p>门吱嘎一声，仿佛有人进来了。桑娜一惊，从椅子上站起来。</p><p>“不，没有人！上帝，我为什么要这样做？……如今叫我怎么对他说呢？……”桑娜沉思着，久久地坐在床前。</p><p>门突然开了，一股清新的海风冲进屋子。魁梧黧黑的渔夫拖着湿淋淋的被撕破了的渔网，一边走进来，一边说：“嘿，我回来啦，桑娜！”</p><p>“哦，是你！”桑娜站起来，不敢抬起眼睛看他。</p><p>“瞧，这样的夜晚！真可怕！”</p><p>“是啊，是啊，天气坏透了！哦，鱼打得怎么样？”</p><p>“糟糕，真糟糕！什么也没有打到，还把网给撕破了。倒霉，倒霉！天气可真厉害！我简直记不起几时有过这样的夜晚了，还谈得上什么打鱼！谢谢上帝，总算活着回来啦。……我不在，你在家里做些什么呢？”</p><p>渔夫说着，把网拖进屋里，坐在炉子旁边。</p><p>“我？”桑娜脸色发白，说，“我……缝缝补补……风吼得这么凶，真叫人害怕。我可替你担心呢！”</p><p>“是啊，是啊，”丈夫喃喃地说，“这天气真是活见鬼！可是有什么办法呢！”</p><p>两个人沉默了一阵。</p><p>“你知道吗？”桑娜说，“咱们的邻居西蒙死了。”</p><p>“哦？什么时候？”</p><p>“我也不知道，大概是昨天。唉！她死得好惨啊！两个孩子都在她身边，睡着了。他们那么小……一个还不会说话，另一个刚会爬……”桑娜沉默了。</p><p>渔夫皱起眉，他的脸变得严肃、忧虑。“嗯，是个问题！”他搔搔后脑勺说，“嗯，你看怎么办？得把他们抱来，同死人待在一起怎么行！哦，我们，我们总能熬过去的！快去！别等他们醒来。”</p><p>但桑娜坐着一动不动。</p><p>“你怎么啦？不愿意吗？你怎么啦，桑娜？”</p><p>“你瞧，他们在这里啦。”桑娜拉开了帐子。</p></div><button type="button" class="secondary reading-close" data-close-reading>收起全文，回到课文列表</button></div></details><details class="local-reading" id="reading-qiushaoyun"><summary><span>《我的战友邱少云》</span><small>全文 · 1041字</small></summary><div class="reading-text"><p class="reading-byline">李元兴</p><div class="reading-prose"><p>敌人控制的“391”高地，像一颗毒牙，揳入我们志愿军的阵地。我们准备在黄昏时分发动突然袭击，拔掉这颗毒牙，把战线往南推移。</p><p>那一天，天还没有亮，我们悄悄摸进“391”高地下面的山坳，潜伏在一条比较隐蔽的山沟里。太阳渐渐爬上山头。我发现前面六十多米的地方就是敌人的前沿阵地，不但可以看见铁丝网和胸墙，还可以看见地堡和火力点，甚至连敌人说话都听得见。敌人居高临下，当然很容易发现我们。我们趴在地上必须纹丝不动，咳嗽一声或者蜷一下腿，都可能被敌人发觉。我看了一下前面，班长和几个战士伏在枯黄的茅草丛里。他们身上披着厚厚的茅草作伪装，猛一看去，很难发现他们。我又看了看伏在我身边不远的邱少云。他也全身伪装，隐蔽得更好，相隔这么近，我几乎找不到他。</p><p>我们的炮兵不断地轰击敌人的阵地，山顶上腾起一团一团的青烟。敌人前沿的地堡一个接一个被掀翻了。看着这种情景，我只盼望天快点黑，好痛痛快快地打一仗。</p><p>到了中午，敌人突然打起炮来，炮弹一排又一排，在我们附近爆炸。显然，敌人已经感觉到他们的前沿阵地不太安全了，可是没有胆量冒着我军的炮火出来搜查，只好把看家的本领“火力警戒”拿出来了。</p><p>排炮过后，敌人竟使用了燃烧弹，我们附近的荒草着火了。火苗子呼呼地蔓延，烧枯黄的茅草毕毕剥剥地响。我忽然闻到一股浓重的棉布焦味，扭转头一看，哎呀！火烧到邱少云身上了！他的棉衣已经烧着，火苗趁风势乱窜，一团烈火把他整个身子包住了。</p><p>这时候，邱少云只要从火里跳出来，就地打几个滚，就可以把身上的火扑灭。我趴在他的附近，只要跳过去扯掉他的棉衣，也能救出自己的战友。但是这样一来，我们就会被山头的敌人发现，我们整个班，我们身后的整个潜伏部队，都会受到重大的损失，这一次的作战计划就全部落空了。</p><p>我的心绷得紧紧的。这怎么忍受得了呢？我担心这个年轻的战士会突然跳起来，或者突然叫起来。我不敢朝他那儿看，不忍眼巴巴地看着我的战友被活活烧死。但是我忍不住不看，我盼望出现什么奇迹——火突然间熄灭。我的心像刀绞一般，泪水模糊了我的眼睛。</p><p>为了整个班，为了整个潜伏部队，为了这次战斗的胜利，邱少云像千斤巨石一般，趴在火堆里一动也不动。烈火在他身上烧了半个多钟头才渐渐地熄灭。这个伟大的战士，直到最后一息，也没挪动一寸地方，没发出一声呻吟。</p><p>黄昏时候，漫山遍野响起了激动人心的口号：“为邱少云同志报仇！”我们怀着满腔怒火，勇猛地冲上“391”高地。敌人全部被歼灭。看看时间，从发起冲锋到战斗结束，才二十分钟。</p><p>我永远忘不了那一天——1952年10月12日。</p></div><button type="button" class="secondary reading-close" data-close-reading>收起全文，回到课文列表</button></div></details><details class="repair-sources"><summary>文本来源与排版说明</summary><p>四篇正文按提供的《六年级上册语文课文原文合集》PDF排版。仅合并换行、清理排版空格，并修正“391”“火力警戒”的左引号方向；未依据其他版本增删正文。</p></details></section><details class="repair-sources"><summary>读后展开：核对原题与课文依据</summary><p>原题有误的是<b>B</b>，不是A。它把“引上绝路”和“顶峰歼敌”的先后顺序颠倒了。</p><ol class="event-line"><li>接受任务</li><li>痛击敌人</li><li>引上绝路</li><li>顶峰歼敌</li><li>英勇跳崖</li></ol><p>“引上绝路”写走哪条路的选择；之后才到顶峰继续歼敌。选项里的词都可能来自课文，<strong>词熟悉不代表关系正确。</strong></p><p>另外三项：A对《草原》景色、人情与习俗之美的概括成立；C《穷人》的作者是列夫·托尔斯泰，桑娜夫妇的善良是人物特点；D所述邱少云严守纪律、壮烈牺牲的事迹成立。</p><p>先确认要选“有误”，再逐项找具体依据。如果自己排不出课文事件，回读相应段落；如果能排出来却选错，则重点核对选项中的顺序和限定。</p></details>',takeaway:'把“我觉得不对”变成“这一处与原文不符”。'}
 ];
 const rounds=[
  {id:'repair',title:'错题修复①：数量、语境与判断',label:'第一轮 · 数量、语境与判断',route:'repair.html',questions:[
   {id:'restore',sources:['target'],kind:'fraction',title:'把缩小的图恢复原样',context:'一张设计图缩印后，每条边的长度都是原来的3/5。现在要把缩小的图恢复到原来大小。',task:'恢复时，缩小图上的每条边应乘多少？用分数作答。',unit:'倍',expected:[5,3],hint:'用缩小图的长度乘一个数，要回到原来的1份。可以选原长为1来想。',reference:'乘5/3。因为 (3/5)×(5/3)＝1。3/5是缩小时的倍数，恢复时问的是反方向的倍数。',checks:['所求的是恢复倍数，而非缩印倍数。','能用两次缩放后回到原长来核对。']},
   {id:'progress',sources:['work'],kind:'number',title:'读进度卡：从开工到完工有多久？',context:'甲乙合作制作一台模型。甲离开时留下这张进度卡，此后由乙按卡上的效率完成余下部分。',table:[['进度卡项目','记录'],['已经合作的时间','4小时'],['已完成的工作量','整台的5/9'],['乙每小时完成的工作量','整台的1/18']],task:'从最初开工到模型全部完成，一共用了多少小时？',unit:'小时',expected:12,hint:'先读清已完成的比例和乙的效率，求剩余时间。再核对题目问“还需”，还是“从开工到完成”。',reference:'还剩1－5/9＝4/9台。乙还需 (4/9)÷(1/18)＝8小时；从开工到完成共4＋8＝12小时。8小时只是甲离开后的剩余时间，不是本题所问的总时间。',checks:['5/9和4/9表示一台模型的工作量占比。','区分乙单独工作的8小时与总历时12小时。']},
   {id:'encourage',sources:['english'],kind:'open',title:'给没入选的队友一句鼓励',context:'你的队友没有入选比赛名单，低着头说：“I am not good enough.”',task:'用今天学的head词块，回一句英语鼓励；再接一句适合这个场景的话。可以用键盘语音输入，也可以先说再输入关键词。',hint:'head在这个表达里是“头”。想一想，“抬起头”怎样成为鼓励。',reference:'例如：Keep your head up. You can try again next time. 也可接一句合理的支持或建议，不限这一版。',checks:['head词块表达的是振作起来，而非保持健康。','第二句话回应队友的遭遇，不只是无关的背句子。','页面只保留输入的文字，没有听见的口头表达不能自动评价。']},
   {id:'meanings',sources:['sounds'],kind:'choice',title:'同一个字，放进两种意思',context:'①工作人员把安全绳绷紧。②教练强忍笑意，仍绷着脸。',task:'两处“绷”的读音依次是？',options:['bēng、bēng','bēng、běng','běng、bēng','běng、běng'],expected:1,hint:'第一处是拉紧绳子；第二处是控制表情。不要只按这个字最熟悉的一个读音选。',reference:'选“bēng、běng”。拉紧用bēng；板着脸、强忍表情用běng。',checks:['把读音与两种语境的含义对应。']},
   {id:'new-story',sources:['sequence'],kind:'choice',title:'营地日志：找出有误的说法',context:'【原创日志】机器人先收到运送任务，随后检查路线。它发现木桥结冰，改走河堤。抵达营地后，它才把物资分送到各帐篷。',task:'以下说法有误的一项是？',options:['物资分送发生在改走河堤之前。','检查路线发生在收到任务之后。','木桥结冰是改走河堤的原因。','机器人抵达营地后才分送物资。'],expected:0,hint:'把每一项中的两个动作放回日志，核对谁在前、谁在后。本题要选有误的。',reference:'第一项有误。改走河堤→抵达营地→分送物资。前后关系颠倒，即使动作都在文中出现，也不能判对。',checks:['选的是有误项。','能指明颠倒的两个动作及文本依据。']}
  ]},
  {id:'repair-words',title:'错题修复②：词句与表达',label:'第二轮 · 词句与表达',route:'repair.html?round=2',questions:[
   {id:'hover-word',sources:['characters'],kind:'character',title:'换到无人机的飞行记录',context:'飞行日志写道：无人机到达指定位置后，在空中xuán停，机身保持在原来的位置。',task:'先在纸上写出“xuán停”这个词，再填入xuán对应的一个汉字。页面只核对输入的字，手写要另对照字形。',expected:'悬',accepted:['悬停'],hint:'这里说停在空中。回忆刚学的字，把上下两个部件分别想完整；尽量先不回看范字。',reference:'悬停的“悬”，上部是“县”，下部是“心”，共11笔：先写县的7笔，再写心的4笔。对照纸上原字，核对横画和“厶”有没有添减、遗漏。此处不是“旋转”的“旋”；键盘选对不能证明手写正确。',checks:['在“悬停”的新语境里提取“悬”。','保留纸上第一遍写法，再对照县、心两部分。','网页只核对输入文字，不自动评价纸笔字形。']},
   {id:'meaning-to-quote',sources:['quotes'],kind:'open',title:'不给上半句，从意思找到原句',context:'一位普通人说：“我身份虽低微，也不敢忘记对国家的忧虑。”',task:'从刚才学的名句中，写出最贴近这句话的一整句。先关掉讲解，再回忆；若在纸上写，可先写好再输入核对。',hint:'想想陆游写的那一句，意思是地位低微也仍然忧虑国事。',reference:'位卑未敢忘忧国。关注“未”而不是“末”。如意思理解正确但文字有遗漏，分开记录“句意理解”和“准确提取”，不要合成一个笼统的会或不会。',checks:['对应的是陆游这一句，句意匹配。','原句完整，特别核对“未敢”。','键盘文字不能替代纸笔字形检查，保留原答再核对。']},
   {id:'two-methods',sources:['rhetoric'],kind:'choice',title:'给球场照片选一段说明',context:'编辑要求：文字要同时用到比喻和排比，表现赛场的不同景象。',task:'哪一段同时满足要求？',options:['队员在奔跑，观众在呐喊，裁判在注视。','球场的欢呼像海浪一样涌来。','看台的欢呼像海浪，奔跑的身影像疾风，夜空的灯光像繁星。','他像是累了，好像不想跑了，似乎想休息了。'],expected:2,hint:'分两次核对：有没有明确的本体与喻体？有没有三个结构相似、意思相关的分句？',reference:'第三段同时具备。欢呼—海浪、身影—疾风、灯光—繁星形成比喻，三个相关分句又形成排比。第一段有排比而无明确比喻；第二段只有一处比喻；第四段是推测语气。',checks:['同时满足两个要求。','能指出任意一组本体和喻体，而非只数“像”。']},
   {id:'enumeration',sources:['persuade'],kind:'open',title:'把整理表写成分条说明',context:'班级准备整理图书角。两项工作已列在表里，请把表格变成一段分条说明。',table:[['工作','要达到的效果'],['按类别排书','让同类书集中'],['贴上标签','方便大家查找']],task:'开头用“整理工作有两项”，后面用“一是……二是……”分条，补全标点。保留表里的两项工作和效果，不用增加内容。',hint:'总说之后要引出两项内容；每条内部都可用逗号连接“工作”和“效果”，条目之间再用更高一层的停顿把它们分开。',reference:'例如：整理工作有两项：一是按类别排书，让同类书集中；二是贴上标签，方便大家查找。冒号引出两项，分号分隔内部已有逗号的并列条目，句号结束全句。若改为各条独立成句、合理用句号，也可成立；不要求照抄参考。',checks:['两项工作与效果对应，用“一是……二是……”清楚分条。','总说与条目的关系、条目之间的层次和句末停顿都标清。','保留自己的原话对照；开放题不靠关键词自动判分。']},
   {id:'read-actions',sources:['rhetoric','sequence'],kind:'open',title:'三个动词，就一定是排比吗？',context:'【原创片段】他蹲下身，捡起散落的书，拍掉封面上的灰，才递给摔倒的同学。',task:'有人说：“这里动作多，所以一定用了排比。”你同意吗？用这段话的结构或表达效果说明一句。',hint:'先看这些动作是依次完成一件事，还是三个结构相似、并列铺陈的分句。动作描写也有自己的作用。',reference:'不同意。这里主要按先后顺序写同一个人的连续动作，不能只因有多个动词就判为排比。“蹲、捡、拍、递”把帮助同学的过程写具体，“拍掉灰再递”还表现出细心。合理解释不必照抄这一版。',checks:['不把“多个动词”当成排比的充分条件。','指出连续动作的先后关系，或说清其中一处动作的具体效果。','解释有文本依据，开放回答不由关键词自动判分。']}
  ]},
  {id:'repair-math-01',key:'math-01',kind:'exam',title:'近期数学强化考试①：分数运算与单位“1”',label:'近期数学强化①',route:'repair.html?round=math-01&exam=1',questions:[
   {id:'math01-model',sources:['work'],kind:'choice',reasonRequired:true,title:'同一个算式，哪种情境不能用？',context:'算式检查站给出：1 ÷（1/10＋1/15）。每个选项中的“全部”都看作单位“1”。',task:'下面哪种情境不能用这个算式求出所问时间？选择后，在理由框说明为什么。',options:['一只水池，甲泵单独注满要10小时，乙泵单独注满要15小时；两泵同时注水，求注满时间。','一批零件，甲单独做要10天，乙单独做要15天；两人合作，求完成时间。','两人在同一环形跑道的同一点同时出发、同向而行；一人跑一圈要10分钟，另一人要15分钟，求第一次再次相遇的时间。','一批文件，甲打印机单独打印要10分钟，乙打印机单独打印要15分钟；两机同时打印，求完成时间。'],expected:2,hint:'先问：两种“每单位时间完成量”是在共同增加同一个总量，还是一快一慢形成追赶？',reference:'选C。注水、做零件和打印文件时，两份效率共同增加同一个总量，所以相加。同向跑步第一次再次相遇看的是每分钟相差多少圈，应列1 ÷（1/10－1/15）＝30分钟。',checks:['先判断数量关系，再决定效率相加还是相减。','理由能说出“共同完成”与“同向追赶”的区别。']},
   {id:'math01-unit-fraction',sources:['target'],kind:'number',reasonRequired:true,title:'除以1/24，怎样算得又快又稳？',context:'计算：（5/8＋1/3－1/4）÷ 1/24。',task:'填出结果；在理由框写一行关键算式，保留原来的加、减关系。',expected:17,hint:'除以1/24等于乘24。想想24能不能分别与括号里的三个分数计算。',reference:'（5/8＋1/3－1/4）÷1/24＝5/8×24＋1/3×24－1/4×24＝15＋8－6＝17。除以1/24等于乘24，分配时原来的减号不能丢。',checks:['把“÷1/24”转成“×24”。','分配到三项，并保留第三项前的减号。']},
   {id:'math01-restore-error',sources:['target'],kind:'fraction',reasonRequired:true,title:'小航原本应该得到多少？',context:'N＞0。小航计算 N÷2/3÷3/5 时，误写成 N×2/3×3/5，并得到4/15。',task:'求原算式的正确结果。用分数作答，并写出关键算式。',unit:'',expected:[5,3],previous:{title:'先还原被算错的数，再算原式',task:'原算式的正确结果是多少？用分数作答；在理由框先写出怎样从错误结果求回N。'},hint:'错误算式本身也是一个等式：N×2/5＝4/15。先由它求N，再回到原算式。',reference:'错误算法给出 N×2/5＝4/15，所以 N＝4/15÷2/5＝2/3。回到原式：2/3÷2/3÷3/5＝1÷3/5＝5/3。',checks:['先利用错误结果求出N，而不是直接改运算符。','求出N后回到原式，按从左到右计算连续除法。']},
   {id:'math01-reciprocal',sources:['target'],kind:'choice',title:'c和1/c，谁是谁？',context:'已知 a×b＝3/8，a×b×c＝1/4。',task:'下面哪一组同时写对了c和1/c？',options:['c＝3/2，1/c＝2/3','c＝2/3，1/c＝3/2','c＝2/3，1/c＝2/3','c＝3/2，1/c＝3/2'],expected:1,hint:'把a×b看作一个整体，用1/4÷3/8求c；最后再检查题目还问了谁。',reference:'选B。c＝1/4÷3/8＝2/3，因此1/c＝3/2。算出c只是第一步，倒数的分子、分母要交换。',checks:['能把a×b当成同一个整体。','区分c与1/c两个不同目标。']},
   {id:'math01-staged-work',sources:['work'],kind:'number',reasonRequired:true,title:'模型工坊的交接单',context:'制作一批模型，甲单独做需要9天，乙单独做需要18天。两人合作4天后，剩下的任务由乙独做。工作效率保持不变，任务可以分割。',task:'乙还需要多少天？列出算式，并说说其中一个数表示什么。',unit:'天',expected:6,previous:{title:'合作结束以后，还剩多少工作？',task:'乙还需要多少天？在理由框写出综合算式，并说明算式里的“1减去……”表示什么。'},hint:'合作每天完成1/9＋1/18；先求4天完成多少，再用单位“1”减去它。',reference:'[1－4×（1/9＋1/18）]÷1/18＝6天。“1减去……”表示整批任务减去两人合作4天已经完成的工作量，得到乙接手时的剩余工作量。',checks:['中间的2/3是已完成工作量，不是天数。','剩余工作量÷乙每天的工作量，才得到天数。']},
   {id:'math01-transfer',sources:['work'],kind:'fraction',reasonRequired:true,title:'灌装机停下以后',context:'甲、乙两台灌装机共同完成一批饮料的灌装任务，效率保持不变。甲机单独完成要8小时。两机合作3小时，完成了整批任务的3/5。随后甲机停机，剩余任务由乙机独做。',task:'乙机还要工作多少小时？用分数作答，并写出关键算式。',unit:'小时',expected:[16,3],previous:{title:'只知道合作进度，能反求乙机效率吗？',task:'乙机还要工作多少小时？用分数作答；在理由框写出怎样求乙机每小时完成整批任务的几分之几。'},hint:'先由“3小时完成3/5”求两机每小时的合作效率，再减去甲机效率。',reference:'两机每小时完成（3/5）÷3＝1/5；乙机效率＝1/5－1/8＝3/40。还剩1－3/5＝2/5，所以乙机需（2/5）÷（3/40）＝16/3小时，也就是5小时20分钟。',checks:['没有把两机合作效率直接当成乙机效率。','先求剩余工作量，再除以乙机效率。','16/3小时与5小时20分钟相同。']}
  ]},
  {id:'repair-math-transfer-01',key:'math-transfer-01',kind:'exam',title:'换情境迁移测评：换了任务单，还能找到同一个关系吗？',label:'换情境迁移测评',eyebrow:'换情境迁移测评',displayTitle:'换了任务单，还能找到同一个关系吗？',time:'约10–15分钟',activityLabel:'测评',tabLabel:'迁移测评',studyTabLabel:'相关基础',description:'不重复刚做过的题，换成表格、任务日志和时间线，看看方法能不能在新情境里自己出现。建议与上一次诊断间隔几天再做；立即完成只说明换情境迁移。',welcomeTitle:'先别回忆答案，看看关系能不能自己出现。',welcome:'四道题互不依赖：上一题不会，也继续做下一题。整份做完后才显示参考；这次表现用于决定要不要补一个知识断点，不按总分排名。',welcomeBullets:['先留自己的答案与关键依据，不要求使用正式方程术语。','需要提示可以打开，系统会如实记录；不会也可以直接记下。','如果刚完成上一组诊断，可以先退出，隔几天再回来；现在做只算换情境预演。'],route:'repair.html?round=math-transfer-01&exam=1',questions:[
   {id:'transfer01-model',sources:['work'],kind:'open',reasonRequired:true,title:'两份巡检记录，怎样写成数量关系？',context:'极地基地用甲、乙两种巡检机器人。每台同型号机器人每小时完成的巡检量相同且稳定，把整片基地的一轮巡检看成单位“1”。',table:[['记录','甲型数量','乙型数量','1小时完成整轮巡检的'],['松林组','2台','3台','7/20'],['湖岸组','5台','4台','7/10']],task:'设一台甲型、乙型机器人每小时分别完成整轮巡检的 x、y。只写出表中两条数量关系，不要求求出 x、y；再说明式子里的一项表示什么。',hint:'逐行读表：甲型台数×x＋乙型台数×y＝这一组1小时完成的比例。',reference:'可写成 2x＋3y＝7/20，5x＋4y＝7/10。其中2x表示2台甲型机器人1小时合计完成的巡检比例，其他项同理。用等价文字、表格或图表达也成立，不要求使用“方程组”术语。本题数据可核验出x＝1/10、y＝1/20，但本题不要求求解。',checks:['两条关系分别对应表中两行，没有把两次记录混成一条。','台数与单台效率相乘，再把两种机器人的完成量相加。','能够说明x、y或任意一项的含义；符号写法不同但关系等价也应认可。']},
   {id:'transfer01-eliminate',sources:['work'],kind:'number',reasonRequired:true,title:'任务日志里，乙型无人机每小时返回多少份？',context:'甲型采样无人机每台每小时返回 p 份数据，乙型每台每小时返回 q 份数据。任务中心已经整理出：3p＋2q＝29，6p＋5q＝65。数据份数均为精确值。',task:'求出q，填数字；在依据中保留关键过程，并说明每一步为什么成立。',unit:'份',expected:7,hint:'两条记录里，怎样让含p的部分变得相同，再比较剩下的部分？',reference:'第一条乘2得6p＋4q＝58。与6p＋5q＝65比较，相同的6p可以同时消去，剩下q＝65－58＝7，所以乙型每台每小时返回7份数据。再代回可得p＝5。',checks:['先制造相同的6p，再比较两条记录；不是把不同数量的项目直接相减。','说明消去的是两边相同的6台甲型无人机总产量。','得到q＝7；若用代入、列表或试算得到并能说明依据，也应认可。']},
   {id:'transfer01-reciprocal',sources:['work'],kind:'number',reasonRequired:true,title:'一小时完成同一张地图，各需要多少台？',context:'一台甲型绘图机器人1小时完成整张地图的1/20；一台乙型1小时完成整张地图的1/12。机器人效率稳定，工作可分割，同时工作互不干扰。',task:'分别只用一种机器人时，各需多少台？两种数量相差多少台，并指出哪一种更多。填数量差，在依据中写出两种台数。',unit:'台',expected:8,hint:'多少个1/20合起来是1？多少个1/12合起来是1？',reference:'甲型需要1÷1/20＝20台，乙型需要1÷1/12＝12台，所以甲型多20－12＝8台。验算：20×1/20＝1，12×1/12＝1。',checks:['区分“单台1小时完成的比例”与“1小时完工所需台数”。','写出20台和12台，而不是只碰巧写出差8。','能用人数×单台效率＝1检查，不只是机械交换分子分母。']},
   {id:'transfer01-changing-whole',sources:['work'],kind:'fraction',reasonRequired:true,title:'月面车的返航电量',context:'月面车出发时电池储有40千瓦时电能。下面是一张任务时间线。',table:[['阶段','电能记录'],['出发','40千瓦时'],['第一阶段','用掉出发时电能的1/4'],['第二阶段','用掉第一阶段结束后剩余电能的2/5']],task:'第二阶段结束后，剩余电能占出发时电能的几分之几？用分数作答，并说明算式中的数量关系。',unit:'',expected:[9,20],previous:{title:'第二阶段用掉的，是谁的2/5？',task:'第二阶段结束后，剩余电能占出发时电能的几分之几？用分数作答；在依据中写出还剩多少千瓦时，并说明第二阶段的2/5以哪一部分为整体。'},hint:'第一阶段后剩原量的3/4；第二阶段又留下当时剩余量的几分之几？',reference:'第一阶段后剩40×3/4＝30千瓦时。第二阶段的整体是这30千瓦时，用掉30×2/5＝12，剩18千瓦时。18÷40＝9/20。也可直接算剩余比例3/4×(1－2/5)＝3/4×3/5＝9/20。',checks:['第二阶段把第一阶段后剩余的30千瓦时看成新的整体，不把40千瓦时继续当作2/5的基数。','得到实际剩余18千瓦时。','把18千瓦时与最初40千瓦时比较，得到9/20。']}
  ]}
 ];
 lessons.push({id:'direction',subject:'数学',title:'同样是30°，为什么走向不同？',focus:'位置与方向：先定观察点，再找量角的起始方向，最后看距离。',source:'从A向南偏东30°走800米到P；B在P的北偏东30°方向500米处。标出B，并描述B沿原路返回A的路线。',body:'<p>先把自己放在<strong>观察点</strong>上。“B在P的……”就以P为观察点，在P画出东、南、西、北。这里的北是地图标出的北，不随人的转身改变。</p><h3>① 从A到P：这句话怎样读？</h3><p class="answer-line">从A出发，向南偏东30°走800米，到达P。</p><p>先找A处的南向射线，再向东转30°。这里的30°贴着<strong>南向线</strong>，800米决定走多远。</p><h3>② 北偏东30°：先朝北，再向东转</h3><p>“<strong>北</strong>偏东30°”的起始方向是北。如果从东向北量30°，得到的是“东偏北30°”，两条路线不一样。</p><div id="direction-model"></div><p class="answer-line">北与东相差90°，所以北偏东30°＝东偏北60°。换起始方向时，角度要变为90°－30°。</p><p>方向找对后，再按图上的比例尺取长度：一个标尺段表示200米，500米就要取<strong>500÷200＝2.5个标尺段</strong>。不要把照片上量出的厘米数当成原卷的厘米数；缩放照片时，要一起比较图内的标尺。</p><h3>③ 原路返回：观察点换了，路没有变</h3><p>从P走向B是北偏东30°，从B沿同一条路退回来就是<strong>南偏西30°</strong>。两处南北方向线平行，同一路线与对应方向线夹的角相等；箭头反过来，北变南、东变西，距离不变。</p><p>南偏西30°也可写成<strong>西偏南60°</strong>，不能写成西偏南30°。如果原本画成东偏北30°，倒过来写西偏南30°，倒向虽然与那条画错的线一致，仍没有满足题设。先核对去程，才能检查返程。</p><p class="answer-line">从B出发，先向南偏西30°走500米到P，再向北偏西30°走800米回到A。</p><p>画路线时可以轻声说：<strong>“我站在谁那里？从哪条方向线开始量？向哪边偏？走多远？”</strong> 这四句话分别检查观察点、起始方向、偏向和距离。</p>',takeaway:'第一个方向定起边；换起边用互余角，原路返回则两个方向都换成相反方向。'});
 rounds.push({id:'repair-direction-01',key:'direction-01',title:'错题修复：位置与方向',label:'位置与方向 · 按需变式',route:'repair.html?round=direction-01&lesson=direction',questions:[
  {id:'direction-read',sources:['direction'],kind:'choice',reasonRequired:true,title:'雷达图上的25°，贴着哪条线？',context:'雷达站O处画有方向线，信标S位于右上方。图中标出的25°在东向线与OS之间。',diagram:directionDiagram('E',25,false,false),task:'哪一句与这张图一致？再写一句你从哪条线开始读角。',options:['S在O的北偏东25°方向。','S在O的东偏北25°方向。','O在S的东偏北25°方向。','S在O的南偏东25°方向。'],expected:1,hint:'先确认观察点是O，再看25°的弧线接着哪条方向线。',reference:'选B：S在O的东偏北25°方向。25°从东向线向北量；也可说北偏东65°。C交换了观察点，却没有把方向反过来。',checks:['观察点是O，目标是S。','25°贴着东向线，不能只看“在右上方”就确定角度。']},
  {id:'direction-complement',sources:['direction'],kind:'number',title:'换一个起始方向，路线要保持不动',context:'气象站在营地的北偏东40°方向。另一位队员习惯从东方向描述同一条路线。',task:'应说“东偏北多少度”？',unit:'度',expected:50,hint:'北与东两条方向线夹90°；路线把这90°分成了两部分。',reference:'东偏北50°，因为90°－40°＝50°。观察点和路线都不变，只是量角的起始方向改变。',checks:['换起边时用90°减去原角，而不是保留40°。']},
  {id:'direction-return',sources:['direction'],kind:'open',title:'救援队返回：路线顺序也要反过来',context:'救援队从营地R向南偏东20°走600米到路口S，再向北偏东35°走300米到观测塔T。现在从T沿原路返回R。',task:'分两段描述返回路线，写出每段的方向、角度、距离和到达点。',hint:'先返回最后经过的路口S，再返回R。对每一段，把两个方向都换成相反方向，保留原来的角度和距离。',reference:'从T先向南偏西35°走300米到S，再向北偏西20°走600米到R。第一段也可写西偏南55°，第二段也可写西偏北70°。原路返回要同时倒转行程顺序与每一段的方向。',checks:['先T→S，再S→R，顺序没有照抄去程。','两段依次为南偏西35°、北偏西20°，或其互余角等价说法。','依次走300米、600米，距离与路段对应。']},
  {id:'direction-scale',sources:['direction'],kind:'number',reasonRequired:true,title:'地图放大了，怎样重新标医务站？',context:'一张营地地图上，1.5厘米的标尺段表示200米。医务站在帐篷的南偏西40°方向600米处。',task:'帐篷到医务站应画多少厘米？理由中再说明以谁为观察点、从哪条方向线向哪边量40°。',unit:'厘米',expected:4.5,hint:'600米包含几个200米？每一份在这张图上长1.5厘米。方向与长度分别核对。',reference:'画4.5厘米：600÷200×1.5＝4.5。以帐篷为观察点，从南向线向西量40°，沿这条射线取4.5厘米并标出医务站；也可从西向南量50°。',checks:['把600米换成3个标尺段，再乘每段的图上长度。','南偏西40°的起边是南向线，目标落在西南方向。','数值判定只核对4.5；方向说明与纸上作图需另对照。']}
 ]});
 rounds.push({id:'repair-work-01',key:'work-01',title:'工程问题专项练习 · 两个仓库同时完工',label:'工程问题 · 两个仓库',route:'repair.html?round=work-01&practice=warehouses',questions:[
  {id:'warehouses',sources:['work'],kind:'pair',title:'两个仓库同时完工',labels:['帮甲','帮乙'],unit:'天',expected:[2,6],
   context:'甲、乙分别整理两个工作量相同的仓库。三人同时开工，甲、乙、丙每天分别整理一个仓库的 1/9、1/12、1/18。丙先帮甲，再帮乙，两个仓库同时完工。',
   task:'丙分别帮助甲、乙多少天？',
   hint:'丙从一个仓库换到另一个仓库，三个人一天合起来整理的工作量会变吗？',
   nextPractice:'water-tanks',
   reference:'先合起来求工期，再分开看各差多少。读到“丙先帮甲，再帮乙”，先想一想，丙换了地方，三个人每天合起来能做的活变了吗？',
   checks:['找不变量。丙在哪边都做得一样快，三人又一直在干活。只要每天的总效率不变，就能用总工作量 ÷ 总效率求工期。',
           '统一单位。一个仓库算 1，两个就要算 2。为了好算，取 9、12、18 的最小公倍数 36，把每仓看成 36 份。甲每天做 36 ÷ 9 ＝ 4 份，乙做 3 份，丙做 2 份。',
           '合起来算。两仓共 72 份，每天做 4 ＋ 3 ＋ 2 ＝ 9 份，共需 72 ÷ 9 ＝ 8 天。',
           '分开看。“同时开工、同时完工”说明甲、乙都做了 8 天。甲还差 36 － 4 × 8 ＝ 4 份，乙还差 36 － 3 × 8 ＝ 12 份。',
           '帮忙时间＝还差的工作量 ÷ 帮手每天完成的量。甲这边要 4 ÷ 2 ＝ 2 天，余下 8 － 2 ＝ 6 天全给乙。',
           '丙帮甲 2 天，帮乙 6 天。验算乙仓，6 × 2 ＝ 12 份，刚好补齐。丙离开甲时，甲还要独自做 6 天。']}
 ]});
 rounds.push({id:'repair-work-02',key:'work-02',title:'工程问题专项练习 · 给温室备水',label:'工程问题 · 给温室备水',route:'repair.html?round=work-02&practice=water-tanks',questions:[
  {id:'water-tanks',sources:['work'],kind:'pair',title:'给温室备水',labels:['移管时已过','移管后还要'],unit:'分钟',expected:[6,2],
   context:'温室里有两个空水箱。两根固定水管同时打开，各给一个水箱注水。过了 3 分钟，园丁又打开一根每分钟出水 4 升的软管，先往甲箱注水，再移到乙箱。移管不费时间，所有水管一经打开就持续出水，流量不变。两个水箱同时注满，没有水溢出。',
   table:[['水箱','容量','固定水管每分钟注入'],['甲','36 升','3 升'],['乙','48 升','5 升']],
   task:'从打开固定水管算起，经过几分钟要把软管移到乙箱？移过去后还要几分钟才能注满？',
   hint:'在纸上标出开固定管、开软管、移软管、注满四个时刻。题目要你从哪一个时刻开始计时？',
   reference:'开软管时，总流量增加了。移动软管时，只有水流的去向变了。先找出总流量改变的时刻，再算总时间。',
   checks:['前 3 分钟只有固定管，注了（3 ＋ 5）× 3 ＝ 24 升。两箱共需 36 ＋ 48 ＝ 84 升，还差 60 升。',
           '软管打开后，三根管每分钟共注 3 ＋ 5 ＋ 4 ＝ 12 升。还要 60 ÷ 12 ＝ 5 分钟，全程共 3 ＋ 5 ＝ 8 分钟。',
           '甲箱的固定管注了 3 × 8 ＝ 24 升，软管还得补 12 升，需 3 分钟。软管晚开了 3 分钟，所以从起点算，经过 3 ＋ 3 ＝ 6 分钟才移管，移管后还要 8 － 6 ＝ 2 分钟。',
           '验算乙箱。固定管注了 5 × 8 ＝ 40 升，软管注了 4 × 2 ＝ 8 升，正好 48 升。',
           '换题时先问，哪一刻让大家合起来干活的速度变了？有人加入、离开或改变速度时，先核对总效率。总效率变了就分段算，只换地方、总效率没变就可以合起来算。']}
 ]});
 // 按排班计算人手能完成的份数，超过 36 只表示多排了人手。
 function tankSnapshot(t){
  if(!Number.isInteger(t)||t<0||t>8)throw RangeError('注水时间为 0 至 8 分钟');
  const hoseA=4*Math.min(3,Math.max(0,t-3)),hoseB=4*Math.max(0,t-6);
  return {a:3*t+hoseA,b:5*t+hoseB,hoseA,hoseB,flow:t===8?0:t<3?8:12};
 }
 function batterySnapshot(base){
  if(base!==30&&base!==40)throw RangeError('只能比较两个阶段的起始电量');
  const used=base*2/5,left=30-used;
  return {used,left,ratio:left/2+'/20'};
 }
 function warehousePlan(daysForA){
  if(!Number.isInteger(daysForA)||daysForA<0||daysForA>8)throw RangeError('排班演示按整天调整，从 0 天到 8 天');
  return [4,3].map((rate,i)=>{
   const days=i===0?daysForA:8-daysForA,own=rate*8,extra=2*days,total=own+extra;
   return {days,own,extra,total,balance:total-36};
  });
 }
 function directionModel(base,angle,back=false){
  if(!['N','E'].includes(base)||!Number.isFinite(angle)||angle<0||angle>90)throw Error('方向模型只接受北或东起边，以及0至90度');
  const bearing=base==='N'?angle:90-angle,r=bearing*Math.PI/180;
  return {bearing,dx:Math.sin(r),dy:-Math.cos(r),complement:90-angle,label:base==='N'?(back?'南偏西':'北偏东'):(back?'西偏南':'东偏北'),reverseBearing:(bearing+180)%360};
 }
 function directionDiagram(base,angle,back=false,teaching=true){
  const m=directionModel(base,angle,back),p={x:125,y:270},q={x:p.x+170*m.dx,y:p.y+170*m.dy},o=back?q:p,end=back?p:q;
  const start=base==='N'?(back?90:-90):(back?180:0),stop=(m.bearing-90)+(back?180:0),point=(r,d)=>[o.x+r*Math.cos(d*Math.PI/180),o.y+r*Math.sin(d*Math.PI/180)],a=point(42,start),b=point(42,stop),mid=point(65,(start+stop)/2),sweep=base==='N'?1:0;
  const x=back?q.x:p.x,y=back?q.y:p.y,from=teaching?(back?'B':'P'):'O',to=teaching?(back?'P':'B'):'S',axis=(back?-1:1),bx=base==='E'?x+axis*70:x,by=base==='N'?y-axis*70:y;
  const name=teaching?`${from}到${to}：${m.label}${angle}°，距离500米；橙色是量角起边。`:'雷达站O的东向线与信标方向OS夹角25度，S在右上方。';
  return `<svg class="direction-map" viewBox="0 0 420 370" role="img" aria-label="${name}"><defs><marker id="direction-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="#20574b"/></marker></defs><path d="M${x} ${y-75}V${y+75}M${x-75} ${y}H${x+75}" stroke="#a5afa2" stroke-width="1.5" stroke-dasharray="4 4"/><g font-size="16" fill="#455b50" text-anchor="middle"><text x="${x}" y="${y-81}">北</text><text x="${x}" y="${y+92}">南</text><text x="${x-87}" y="${y+5}">西</text><text x="${x+87}" y="${y+5}">东</text></g><path d="M${x} ${y}L${bx} ${by}" stroke="#b47728" stroke-width="4"/><path d="M${o.x} ${o.y}L${end.x} ${end.y}" stroke="#20574b" stroke-width="3" marker-end="url(#direction-arrow)"/><path d="M${a[0]} ${a[1]}A42 42 0 0 ${sweep} ${b[0]} ${b[1]}" fill="none" stroke="#b47728" stroke-width="2.5"/><text x="${mid[0]}" y="${mid[1]+5}" text-anchor="middle" fill="#925e20" font-size="18">${angle}°</text><circle cx="${o.x}" cy="${o.y}" r="5" fill="#20574b"/><circle cx="${end.x}" cy="${end.y}" r="4" fill="#20574b"/><text x="${o.x-18}" y="${o.y-12}" font-size="20" fill="#173e36">${from}</text><text x="${end.x+10}" y="${end.y-10}" font-size="20" fill="#173e36">${to}</text>${teaching?`<text x="${(p.x+q.x)/2+45*m.dy}" y="${(p.y+q.y)/2-45*m.dx}" text-anchor="end" font-size="15" fill="#455b50">500 m</text><path d="M40 350H108M40 346V354M108 346V354" stroke="#455b50"/><text x="74" y="337" text-anchor="middle" font-size="13" fill="#455b50">200 m</text>`:''}</svg>`;
 }
 const readingNotes={
  'reading-langya':[
   {paragraph:1,text:'日寇',note:'kòu。“寇”指入侵者，这里指侵华日军。'},
   {paragraph:1,text:'晋察冀',note:'jìn chá jì。“晋、察、冀”分别是山西、当时的察哈尔、河北的简称，这里是抗日根据地的名称。'},
   {paragraph:2,text:'抡一个圈',note:'lūn。把胳膊用力挥动、转一圈，再把手榴弹扔出去。'},
   {paragraph:2,text:'绷得紧紧的',note:'这里“绷”读běng，指板着脸、表情严肃。与“把绳子绷（bēng）紧”的意思和读音不同。'},
   {paragraph:2,text:'崎岖',note:'qí qū。山路高低不平，很难走。'},
   {paragraph:3,text:'棋盘陀',note:'tuó。狼牙山顶峰的地名；联系后面的“三面都是悬崖绝壁”，就能想见这条路的险峻。'},
   {paragraph:3,text:'斩钉截铁',note:'说话或做事坚决、果断。这里用来写班长作出选择时毫不犹豫。'},
   {paragraph:3,text:'引上绝路',note:'“绝路”指没有出路的险地。把敌人引向山顶，是为了不让追兵发现群众和连队主力。'},
   {paragraph:4,text:'居高临下',note:'身处高处，面向低处。“临”在这里是面对；站在峰顶，便于向下观察和射击。'},
   {paragraph:4,text:'山涧',note:'jiàn。山间的沟，常有溪水流过。'},
   {paragraph:4,text:'雹子',note:'báo zi。冰雹。这里把砸下去的石头比作雹子，写出石头接连落下的样子和力量。'},
   {paragraph:5,text:'嗖',note:'sōu。模拟迅速划过空气的声音，这里让“拔出手榴弹”的动作显得又快又有力。'},
   {paragraph:6,text:'屹立',note:'yì lì。稳稳地高高站立，比一般的“站着”更显坚定。'},
   {paragraph:6,text:'昂首挺胸',note:'áng shǒu tǐng xiōng。抬起头、挺起胸，写出战士们无所畏惧的姿态。'},
   {paragraph:9,text:'气壮山河',note:'形容气概雄壮。这里赞美口号声里表现出的精神，并非说山河真的发生了变化。'}
  ],
  'reading-grassland':[
   {paragraph:1,text:'清鲜',note:'qīng xiān。清爽、新鲜，这里形容草原的空气。'},
   {paragraph:1,text:'一碧千里',note:'放眼望去，到处是绿色，范围十分辽阔。“千里”写广阔，不是在报精确距离。'},
   {paragraph:1,text:'渲染',note:'xuàn rǎn。这里是绘画用语，指用水墨或色彩涂染画面；小丘像用绿色铺染出来的。'},
   {paragraph:1,text:'勾勒',note:'gōu lè。用线条画出轮廓。“不用墨线勾勒”，是说小丘边缘柔和，没有生硬的线。'},
   {paragraph:1,text:'翠色欲流',note:'“欲”是好像要。青绿色鲜明浓郁，好像要流动起来，让静止的草原有了动感。'},
   {paragraph:1,text:'低吟',note:'yín。轻声吟诵。这里是轻轻读出小诗，与前面的“高歌一曲”形成不同的声音和心情。'},
   {paragraph:1,text:'奇丽',note:'qí lì。奇特而美丽。'},
   {paragraph:2,text:'洒脱',note:'sǎ tuō。这里写草原上开车自由、不受固定道路拘束的感觉。'},
   {paragraph:2,text:'怎么走都可以',note:'前面有限定：“只要方向不错”。是在方向正确的前提下自由行车，并不是随意乱走。'},
   {paragraph:2,text:'迂回',note:'yū huí。弯弯曲曲。那条明亮的“带子”，就是弯曲延伸的河。'},
   {paragraph:2,text:'襟飘带舞',note:'jīn。“襟”是衣服胸前的部分。衣襟、衣带随风飘舞，写骑马飞驰时的样子。'},
   {paragraph:2,text:'蒙古包',note:'měng gǔ bāo。蒙古族传统的帐篷式住房，常以毡子覆盖，便于拆装。'},
   {paragraph:3,text:'心可是一样',note:'接着前句读：虽然语言不同，大家亲近、友好的心意却相通。“可是”在这里加强语气。'},
   {paragraph:4,text:'拘束',note:'jū shù。因不自在而放不开；“不拘束”说明主客相处亲切自然。'},
   {paragraph:4,text:'鄂温克',note:'è wēn kè。我国的一个民族。这里写鄂温克族姑娘给客人唱民歌。'},
   {paragraph:4,text:'何忍别',note:'“何”是怎么，“忍”是忍心：情谊这样深，怎么舍得分别？后句写大家在夕阳下还在谈话。'}
  ],
  'reading-poor':[
   {paragraph:1,text:'汹涌澎湃',note:'xiōng yǒng péng pài。海浪猛烈地翻涌、冲击，写出风暴的强烈。'},
   {paragraph:1,text:'搁板',note:'gē bǎn。放置物品的板子或架板。'},
   {paragraph:1,text:'心惊肉跳',note:'形容十分惊恐、不安。桑娜担心的，是风暴中出海未归的丈夫。'},
   {paragraph:2,text:'勉强填饱肚子',note:'“勉强”读miǎn qiǎng。这里指一家人拼命干活，也仅仅够吃饱，生活很困难。'},
   {paragraph:4,text:'寡妇',note:'guǎ fù。丈夫已经去世的妇女，这里指邻居西蒙。'},
   {paragraph:4,text:'张罗',note:'zhāng luo。料理、操持。西蒙要独自照料两个孩子，维持一家生活。'},
   {paragraph:7,text:'蜷缩',note:'quán suō。弯曲着、缩着身体。孩子们在阴冷的屋里靠在一起。'},
   {paragraph:8,text:'非这样做不可',note:'“非……不可”表示一定要这样做。桑娜说不清更多理由，却觉得不能把两个孩子丢在那里。'},
   {paragraph:9,text:'忐忑不安',note:'tǎn tè bù ān。心里慌乱、安定不下来。后面断断续续的自问，正写出桑娜的担忧。'},
   {paragraph:9,text:'自作自受',note:'自己做的事，由自己承担后果。这里是桑娜担心丈夫责怪时的内心话，并非作者说救孩子是坏事。'},
   {paragraph:12,text:'魁梧黧黑',note:'魁梧kuí wu（梧读轻声），指身材高大结实；黧lí，指黑中带黄。合起来写渔夫的身材和肤色。'},
   {paragraph:19,text:'喃喃',note:'nán nán。小声、含糊地说话。'},
   {paragraph:24,text:'总能熬过去的',note:'“熬”读áo，指忍耐、艰难地度过。渔夫知道多养两个孩子更难，仍决定把他们抱来。'},
   {paragraph:27,text:'他们在这里啦',note:'“他们”指西蒙的两个孩子。读到这里才知道：丈夫提出抱来之前，桑娜已经把孩子安置好了。'}
  ],
  'reading-qiushaoyun':[
   {paragraph:1,text:'揳入',note:'xiē rù。“揳”本指把钉子等打进去。这里比喻敌人的据点突入我军阵地，形成威胁。'},
   {paragraph:1,text:'拔掉这颗毒牙',note:'承接前面的比喻：把危险的高地据点比作毒牙；“拔掉”就是攻下它。'},
   {paragraph:2,text:'山坳',note:'shān ào。山间低凹的地方。'},
   {paragraph:2,text:'潜伏',note:'qián fú。隐蔽起来等待行动。这里要等到黄昏发动突然袭击，不能提前暴露。'},
   {paragraph:2,text:'胸墙',note:'供战斗人员隐蔽、射击的矮墙，可以遮护身体。'},
   {paragraph:2,text:'地堡和火力点',note:'地堡是较坚固的掩体；火力点是布置武器、进行射击的位置。这里写敌方阵地离得很近。'},
   {paragraph:2,text:'蜷一下腿',note:'quán。把腿弯曲、收缩一下。连这样细小的动作都可能暴露位置。'},
   {paragraph:4,text:'火力警戒',note:'这里指敌人用枪炮向可能藏人的地方射击，防备和搜寻潜伏的部队。'},
   {paragraph:5,text:'蔓延',note:'màn yán。向四周扩展、延伸，这里指火势不断扩大。'},
   {paragraph:5,text:'毕毕剥剥',note:'bì bì bō bō。模拟接连爆裂的声音，这里是枯草燃烧时发出的声响。'},
   {paragraph:6,text:'但是这样一来',note:'“这样”指跳出火堆扑火，或跳过去救人。转折后说明：这些动作会暴露整个潜伏部队。'},
   {paragraph:7,text:'忍不住不看',note:'联系后面的“盼望”读：不忍看战友受苦，却又牵挂他，仍忍不住望过去，希望火突然熄灭。'},
   {paragraph:8,text:'才渐渐地熄灭',note:'前面是“半个多钟头”。这个“才”让人感到等待很漫长，火烧得太久。'},
   {paragraph:9,text:'歼灭',note:'jiān miè。消灭敌方的战斗力量。'},
   {paragraph:9,text:'才二十分钟',note:'这里的“才”突出战斗结束得快。与前面烈火“才渐渐地熄灭”对照，同一个字传出了不同感受。'}
  ]
 };
 function readingTokens(text,reading,paragraph){
  const marks=(readingNotes[reading]||[]).map((note,index)=>({...note,index})).filter(note=>note.paragraph===paragraph).map(note=>({...note,at:text.indexOf(note.text)})).sort((a,b)=>a.at-b.at);
  const tokens=[];let cursor=0;
  for(const mark of marks){if(mark.at<cursor)throw Error('点读词句缺失或重叠：'+mark.text);if(mark.at>cursor)tokens.push({text:text.slice(cursor,mark.at)});tokens.push({text:mark.text,note:mark.index});cursor=mark.at+mark.text.length;}
  if(cursor<text.length)tokens.push({text:text.slice(cursor)});return tokens;
 }
 function workModel(day){if(!Number.isInteger(day)||day<0||day>3)throw Error('模型只显示合作的0至3天');return {day,total:24,yangPerDay:4,hongPerDay:3,done:7*day,left:24-7*day,fraction:[7*day,24]};}
 function fraction(value,unit){
  const text=inUnit(value,unit);
  const m=/^(?:(\d+)(?:\s*又\s*|\s+))?(\d+)\s*\/\s*(\d+)$/.exec(text);
  if(!m)return null;
  const whole=BigInt(m[1]||0),part=BigInt(m[2]),denominator=BigInt(m[3]);
  if(!denominator||(m[1]&&part>=denominator))return null;
  return [whole*denominator+part,denominator];
 }
 function numberValue(value,unit){
  const text=inUnit(value,unit);
  return /^\+?(?:\d+(?:\.\d*)?|\.\d+)$/.test(text)&&Number.isFinite(Number(text))?Number(text):null;
 }
 function grade(q,value){
  if(q.kind==='pair')return Array.isArray(value)&&value.length===q.expected.length&&q.expected.every((n,i)=>numberValue(value[i],q.unit)===n);
  if(q.kind==='open')return null;
  if(q.kind==='choice')return Number.isInteger(value)&&value===q.expected;
  if(q.kind==='fraction'){
   const ratio=fraction(value,q.unit);
   return ratio!==null&&ratio[0]*BigInt(q.expected[1])===ratio[1]*BigInt(q.expected[0]);
  }
  if(q.kind==='number')return numberValue(value,q.unit)===q.expected;
  return [q.expected,...(q.accepted||[])].includes(String(value).trim());
 }
 // A neutral prompt replaces a leading one only when the source and task are otherwise identical.
 function carryRecords(records,questions){
  return questions.map((q,i)=>{
   const r=records[i];
   const matches=v=>v&&r?.title===v.title&&r.context===[q.context,q.source,v.task].filter(Boolean).join(' ');
   return matches(q)||matches(q.previous)?JSON.parse(JSON.stringify(r)):null;
  });
 }
 root.RepairLesson={lessons,rounds,readingNotes,readingTokens,workModel,warehousePlan,tankSnapshot,batterySnapshot,directionModel,directionDiagram,numberValue,fraction,grade,carryRecords};if(typeof module!=='undefined'&&module.exports)module.exports=root.RepairLesson;
})(typeof window!=='undefined'?window:globalThis);
