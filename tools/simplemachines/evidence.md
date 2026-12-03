# 杠杆与滑轮：模型依据

用途：MacBook / iPad 教学。Colorfigures 显示可转动视角的工作装置；Teardown 六零件图说明滑轮装配。全为原创概念模型，NTS，不是生产图纸、具体商品或真实实验测量。

| 特征 | 证据类型与依据 | 边界 |
|---|---|---|
| 杠杆、支点、力的作用线及垂直力臂 | 物理依据：[OpenStax 9.2](https://openstax.org/books/college-physics-2e/pages/9-2-the-second-condition-for-equilibrium)，本次读取 | 水平刚性轻杆，无轴摩擦；比较解除水平固定那一瞬间的转动趋势，不模拟后续运动 |
| 固定轴与随负载移动的轴 | 物理依据：[OpenStax 9.5](https://openstax.org/books/college-physics-2e/pages/9-5-simple-machines)，本次读取 | 定滑轮不省力，单个动滑轮两侧竖直；不把轮子数当承重绳段数 |
| 等张力、绳长约束、做功 | 同上；[OpenStax 7.1](https://openstax.org/books/college-physics-2e/pages/7-1-work-the-scientific-definition) | 轻而不可伸长的绳、无摩擦、忽略轮转动惯性、匀速或静止；起停是位置演示，不计算加速过程 |
| 支架、杆、夹环、箱子、带槽轮、两侧板、轴、挡圈 | 未指定构造，教学概念设计 | 自定示意尺寸，固定同轴孔中心；省略小紧固件。滑轮上下装法不同，但轮绕轴转、轴随侧板走不变 |
| Teardown 横梁与两侧板 | 教学概念设计 | 接触端面吻合；连接方式示意，省略焊缝/螺钉。吊挂连接在工作模型中显示，拆解小图不重复显示绳、箱、挂接件 |
| 透明侧板 | 观察手段 | 仅淡化侧板，不声称真实材料透明；工作轮与轴一直是模型内真实零件 |

数值验证与表现分开：二维力臂和绳长图使用物理状态；三维透视长度不作为读数。物理平衡规律来自实验与力学理论，不声称动画本身证明自然规律。

重建：
```
python3 tools/simplemachines/build-figures.py
node tools/simplemachines/build-teardown.cjs
node tools/teardown/scripts/proof.cjs tools/simplemachines/drawing.json /private/tmp/mechanics-proof --quick
node tools/teardown/scripts/proof.cjs tools/simplemachines/drawing.json /private/tmp/mechanics-proof-full
node --test tests/simplemachines.test.js
```
浏览器检查命令、画面与发布证据见 docs/simplemachines-review.md。
