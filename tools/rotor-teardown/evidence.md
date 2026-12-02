# 无人机拆解教学图

用途：好奇心小站既有 rotor.html 的结构与传力讲解。概念四旋翼，不对应任何厂家，不用于制造或真实飞行参数计算。MacBook、iPad；420 × 297 的 SVG 画布仅是绘图坐标，NTS。

| 特征组 | 证据分类 | 采用方式与边界 |
| --- | --- | --- |
| 四个电机/四副旋翼，反向旋转配用相反桨叶 | 权威原理资料 | NASA《The Science Behind Quadcopters》pp.3–6；四副、两两反向，本文不仿真姿态控制 |
| 旋翼让空气总体向下加速，空气同时给旋翼向上作用力 | 权威原理资料 | NASA Propeller Propulsion；动量与第三定律；不要求地面反弹 |
| 电池、控制/调速、机架的具体布置和尺寸 | 教学概念 | 自行构建；合并功能模块，实际布局依机型不同；11 件是示意组件数，不是真实 BOM |
| 轴、轴承、安装座、紧固件和布线内部 | 隐藏/未提供结构 | 只用文字说明传力路径，不捏造电机内部剖面；省略紧固件与电缆 |
| 叶片平面外形、厚度与倾角 | 教学概念 | 两片镜向倾斜示意，不是真实翼型；不从图计算空气动力 |
| 气流动画、推力数值 | 教学概念 | 气团轨迹非 CFD；固定桨距稳态模型 T=12ρn²，W=12N；只讲竖直关系，忽略机身阻力等 |

核对来源：
- https://www.nasa.gov/wp-content/uploads/2020/05/aam-science-behind-quadcopters-student-guide_1.pdf
- https://www.grc.nasa.gov/www/k-12/airplane/propeller.html
- https://eaglepubs.erau.edu/introductiontoaerospaceflightvehicles/chapter/helicopters/

注意：NASA 学生活动中的简化“推力等于重力 → 不动”不能直接用于任意初速度，本课明确保留“原来向上 → 匀速上升”的反例。

## 绘图源与复现

使用 Jakub Krehel Teardown 的几何、投影和 proof 工具，来源锁定 8b254eb75dadf3615a6abce87aed28e1b6e4d77c，副本位于 ../teardown，MIT 署名保留。没有运行远程安装脚本，没有新增 npm 依赖。

```sh
node tools/rotor-teardown/build.cjs
node tools/teardown/scripts/proof.cjs tools/rotor-teardown/drawing.json /tmp/rotor-proof --quick
node tools/teardown/scripts/proof.cjs tools/rotor-teardown/drawing.json /tmp/rotor-proof-full
node --test tests/rotor-teaching.test.js
```

同一组 11 件实体生成 0、25、50、75、100% 五档视图；零位恢复原装配位置，电机/桨毂保持共轴。SVG 与浏览器图来自同一构建产物。固定 fitExplosion=1，拖动时不改变观察比例。

交付按用户的小站课程需求收窄：保留结构视图切换、部件高亮、气流与受力操作；不额外加入通用绘图编辑器、颜色面板、PDF 下载或测评功能。原有学习记录不改格式，练习折叠保留。新增讲解不制造孩子的首答或提示记录。

图像证明使用 rsvg-convert；浏览器交互通过 Codex CUA 验收，不运行工具包内的 Chrome 自动化检查器。重建脚本、纯 SVG 和模型一同保留。
