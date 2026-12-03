# 两节简单机械课的源文件

- `../../lever-content.js`、`../../pulley-content.js`：逐课原理与迁移任务。
- `../../simplemachines-model.js`：物理数值、绕绳几何、不可信保存状态的范围校验。
- `../../mechanics-course.js`、CSS：教学环节、二维图、控制器和现有记录接口。
- `figure.js`＋`build-figures.py`：使用已随项目保存的 Colorfigures 核心，生成 `assets/mechanics/lever.html` 和 `pulley.html` 两个独立插图文件。模型自成一体，宿主页用固定同源iframe嵌入，离线采集通过prefetch链接显式覆盖。
- `pulley-model.js`＋`build-teardown.cjs`：使用已有Teardown几何/隐藏线引擎，生成五档同源拆解图、两份SVG及配置。
- `evidence.md`：模型前提、资料、示意与已知尺寸的边界。
- `browser-check.cjs`：本机Chrome验收；可设 `COURSE_URL` 检查发布网址、`QA_DIR` 指定截图与报告目录。

工程模型与教学假设必须一同修改；不要仅修改画面而保留不同的数值公式。两课的全部入口和自检见 `docs/simplemachines-review.md`。
