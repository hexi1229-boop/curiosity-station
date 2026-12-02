# 课程角色与 Q 版形象

2026-12-01 用户确认：角色范围扩展到秦始皇、刘备、关羽、张飞、项羽、孙悟空、哪吒等，按课程需要自行选角；要求 Q 版且有辨识度。

- 先定知识目标与任务，再决定角色是否有作用。角色可以提出猜测、暴露误解、提供可验证的条件；不能靠换皮充当新课，也不默认连续使用同一个人物。
- 原创 Q 版，轮廓清楚、缩到约240像素仍能认出关键特征。用姿态、神情与任务相关物件传达性格，角色名同时可读；颜色不是唯一识别线索。
- 历史人物、文学形象、神话角色分别标清。借角色设计的数学故事注明虚构，不把台词或任务当作史实、原著情节；历史课涉及真实事迹、年代、服饰时另行核对来源。
- 刘备、关羽、张飞按“刘、关、张”的常用组合理解。下表是艺术设计方向，不是人物真实容貌或历史服制的考证结论；不复刻某一影视或游戏版本。

| 角色 | 识别方向 | 可适配的任务（按需） |
| --- | --- | --- |
| 秦始皇 | 玄色衣、冠、简牍，明确姓名 | 度量与规则统一、多条件决策 |
| 刘备 | 长耳、温和表情、双剑的传统文学造型 | 协作、资源与方案比较 |
| 关羽 | 红脸、长髯、绿袍、长柄刀的传统文学造型 | 规则执行、边界与约束 |
| 张飞 | 浓眉、圆眼、浓须、蛇矛的传统文学造型 | 直觉猜测与反例检验 |
| 项羽 | 披甲、披风、长戟，配姓名标识 | 力量直觉、策略与取舍 |
| 孙悟空 | 猴脸、金箍、红巾、虎纹腰围、金箍棒 | 变化、分配、真假线索 |
| 哪吒 | 双髻、红绫、风火轮 | 运动、路径、对称与变化 |

当前已制作并使用孙悟空（分桃）与哪吒（英语语境阅读）；其他角色作为后续选择范围，未生成素材，不标作已完成。分桃课是原创虚构数学情境，孙悟空的作用是提出“线索越多越能确定吗”的猜测，交给孩子检验。

素材：`assets/characters/wukong-peach-v1.png`。使用内置 image_gen 生成，透明背景原样保存到项目；无文字、商标或水印，数学图示另由可验证的 HTML/SVG 绘制。

## 角色互动约定（2026-12-01 增补）

- 可以增加短动作、轻音效与对话，但必须服务于具体学习动作。优先表现条件变化、对象区别与当前观察，不能用表演遮住材料、替代推理或强迫孩子等待。
- 对话按可核验的当前状态生成；不提前泄露独立任务答案，不把一个可行候选说成全部解，不把试验条件当成原题条件，不把一次答对夸成已经掌握。角色说错的猜测必须明确交给孩子检验。
- 文字与图形承担完整教学信息。声音默认关闭、用户主动开启后才播放，说明其含义；不自动读旁白、不循环背景音乐、不用奖惩声代替判断。动作可关闭，并尊重系统减弱动态设置。
- 互动不增加题量、操作配额或通关门槛。错误或不确定仍可继续；保留真实首答、提示和修订，角色观察随操作记录，不伪造新的独立答题。
- 适配MacBook与iPad，检查恢复、静音、无声音能力和离线；音效不能启动时说明，核心学习照常。可选效果脚本加载失败时，核心教学仍能运行。
- 本次先落地于 `peaches`，后续角色按任务适配；不宣称所有旧课已完成互动升级。

分桃课中，悟空在首答后随工作台操作作出一次短点头，候选/时刻信息短暂描边；观察句由分装数量、所选奇偶和班次实时计算。音效为约90毫秒的低增益合成提示，含义只是“操作发生”，不区分正确错误；无新增远程资源或外部对话服务。

哪吒素材为 `assets/characters/nezha-note-v1.png`；用于观察上下文与追问，动作不自动肯定孩子已掌握。具体生成提示词、词义来源和验收见 [wordtrail-review](wordtrail-review.md)。

整除课 `digitsum` 复用悟空分桃形象与可选效果：同一类分装对象衔接到十进制，而非靠新增人物制造新意。角色在首答后依当前数据区分有效反例、符合的一例、不满足前提的例子，以及单项筛选和原题全部条件。内容与论证先定，角色最后接入；验收包含泄题、分心和状态更新准确性。详见 [digitsum-review](digitsum-review.md)。

## 孙悟空实际生成提示词

Use case: illustration-story. Create one original Q-version chibi Sun Wukong character illustration as a transparent PNG asset for a Chinese child's mathematics lesson website about sorting peaches. Single full body monkey hero, clearly identifiable: expressive golden-brown monkey face and ears, golden circlet on forehead, red scarf, ochre tunic, tiger-striped waist wrap, long red-and-gold staff held safely upright in one hand, one pink peach in the other hand. Smart curious playful expression as if considering a puzzle, not aggressive. Two-and-a-half heads tall chibi proportions, clean strong silhouette, elegant hand-painted cel-shaded illustration with warm colors and restrained details readable at 240 pixels. All parts including staff and shoes completely inside frame, generous 8 percent transparent padding. No background, no platform, no cast shadow outside character, genuine transparent alpha. No text, no numbers, no logo, no watermark, no other characters. Original interpretation of the public-domain Monkey King, do not copy a particular film or game costume.



## 酷霸的运算终端（2026-12-02）

本课由用户指定酷霸，作为终端管理员设置机关、回应查询。复用parity.js内已有的酷霸矢量造型，独立保存为assets/characters/bowser-terminal.svg；仅扩大viewBox留出描边空间，旧课未改动。角色不会在孩子看提示前说出“起点/个数/连续拼接”，也不会因猜中一次就宣称掌握。

运行后轻点头并短暂描亮输出区域，回应来自本次真实输入/输出；两候选查询另说明预测是否相同。动作可关并尊重系统减弱动态。轻音效为80毫秒低增益合成音，默认关闭，刷新不自动恢复开启；切换环节、后台与离开页面停止，不能播放时明确提示且继续学习。见terminal-review.md。
