# 英语听说《队友说“太响了”》审阅与验收

日期：2026-12-01。状态：本地验收通过，待公开回读。

## 选题与课程边界

- 承接《咏雪》后的英语穿插安排。当前只新增本课；下一候选回奥数相对路程深化。按六升七语言能力衔接，不杜撰教材页码或孩子学习/掌握进度。
- 12–16分钟、4个短环节可分次：录制场景听懂可能用意 → 简短示例后动手调整声轨并回应 → 换机器人聊天自主追问 → 根据明确的词义反馈用普通词解释 grip、再确认理解。
- 后两段不是换数字：从听不清转为理解问题，从语音请求转成文字聊天，再按新信息调整解释策略。第三段首答前不给参考句；第四段词义卡是任务资料，不能将据卡解释算作无辅助的词汇提取。
- 只给第1段具体理解选择自动核对，其余操作和开放英文只记录；不以关键词、字数、勾选冒充语法、发音、流利度或等级评定。只口头说、不确定、空白均有继续路径。
- 对话为预设脚本，页面不自动理解孩子输入，不承诺真人或AI听评。不启用实际麦克风，不上传孩子的文字或录音。

## 内容依据与审校

1. [British Council：Phrasal verbs](https://learnenglish.britishcouncil.org/free-resources/grammar/b1-b2/phrasal-verbs)：核对可分与不可分结构，代词在可分结构中置于动词与小品词之间。这里只讲 turn the music down / turn down the music / turn it down、turn it off，不推广到所有短语动词。来源页面的B1/B2标签不是孩子等级评测。
2. [Cambridge：turn something down](https://dictionary.cambridge.org/dictionary/essential-british-english/turn-something-down)：本课是降低音量的意义，不混同拒绝邀请等其他义项。
3. [Cambridge：follow](https://dictionary.cambridge.org/dictionary/english/follow)：在讲解场景中为理解、跟上；与 hear 的听清声音区分。仅一句 follow that bit 不足以锁定词义、语速或其他具体原因。
4. [Cambridge：grip](https://dictionary.cambridge.org/dictionary/english/grip)：轮胎保持与路面接触的语境义。本站词义卡与例句原创；轮胎图为语言理解示意，不宣称模拟抓地力数值。
5. [British Council：Six tips for speaking English internationally](https://learnenglish.britishcouncil.org/level/improve-your-english-level/six-tips-speaking-english-internationally)：以澄清、确认理解和简单语言重新表达为指导。英语脚本、场景、参考回答为本站编写。
6. “a bit loud”可以是评价，也可能在特定语境传达请求；第1段后半句 can't hear your voice 才给出具体证据。不能因此推断讨厌所有音乐。第2段进一步给出明确要求。
7. 调小背景音乐与关闭不同；旁白保留。调音台只给方向反馈，不以任意刻度阈值判清晰度或口语能力。音乐刻度不是分贝，也不控制设备系统音量。
8. 参考说法不是唯一答案。更短的解释也可能成立；页面完整保留孩子自己的表达供家长判断。

## 音频与技术验收

- 4段英文用本机 Samantha 合成，脚本与 `clarify-content.js` 对应；语速经 atempo=0.75 放慢，AAC、单声道44.1kHz、目标响度−20 LUFS。notice/request/voice/reply分别约3.7/4.9/6.2/6.7秒，总约223KB。旋律由本页生成，用来比较背景与旁白，不借用其他曲目。
- 曾发现沙箱语音服务返回空文件；自动资源检查拦截后，改用授权的本机语音服务重新生成。ffprobe核查时长/音轨，ffmpeg解码、响度检查及浏览器播放/结束事件通过。没有声称做了人工听音辨读或真人口语评定。
- `node --test tests/*.test.js`：251/251通过（本课7项）。覆盖全选项核对、开放表达不评分、101个音乐控制值、坏存档、首答/提示时机/修订、导出导入与旧课程共存、空白/不确定完成、音频容器和本地资源、转义与保存失败提示、入口唯一性和Manifest稳定。
- 浏览器真实操作：第一段先错选再改；第二段试听、调整刻度、关/开旁白、静音反例、输入英文并刷新恢复；第三段自主追问；第四段用提示、留下自己的解释。反馈保留原先错答与之后修订，英文不自动评分。
- MacBook 1440×1000、iPad 820×1180与1180×820尺寸模拟：首屏、工作台、输入区及反馈检查；无横向溢出。非实体iPad/Safari验收，不夸大覆盖。
- 离线：首次缓存后关闭本次8797端口预览服务，再重载。三段请求/反馈音频与混音旁白均可播放；输入和提示恢复；离线完成迁移、另开一轮全部不确定也能结束，两个4环节记录均可在离线记录页查看。第一次未缓存设备不承诺离线。
- 4段音频在HTML中显式列为本页资源，复用现有离线缓存。SW版本v189→v190；Manifest id/start_url/scope仍为`./`，不改网站和桌面入口。不开新依赖、服务器接口或账号。
- 浏览器在线控制台未见脚本错误。输入通过textarea.value与既有esc输出；不可信文字不进入执行路径。只修改新课、目录/记录注册、缓存版本、对应测试和课程文档。

## 发布回读

待课程提交后记录独立HTTP/SHA核验及正式入口检查。
