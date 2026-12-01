# 奥数专项四课发布核验 · 2026-12-01

用户授权将当前课与此前已验收未发布的三课一起发布，保持原网址与 iPad 桌面入口。

## 发布范围

| 课程 | 线上入口 |
|---|---|
| M-T07 深入浅出质数 | https://hexi1229-boop.github.io/curiosity-station/primes.html |
| M-T08 路易吉的双光探照 | https://hexi1229-boop.github.io/curiosity-station/overlap.html |
| M-T09 路易吉的组队名册 | https://hexi1229-boop.github.io/curiosity-station/pairing.html |
| M-T10 路易吉的独立行动 | https://hexi1229-boop.github.io/curiosity-station/fieldwork.html |

- 课程发布提交：`d353492ea58bdab5f6b2716a49eeb7fcdba5622d`；前一线上基线 `df52a841195452955c49abdc0bf1468b4f2ffe9a`。
- 已推送到 `origin/main`，四课内容、课程目录、学习记录课程注册与离线资源一起发布。
- 原入口：https://hexi1229-boop.github.io/curiosity-station/ 。`app.webmanifest` 未改动，`id`、`start_url`、`scope` 仍为 `./`。不需要重新添加 iPad 桌面入口。
- 离线缓存由 v180 更新到 v184；学习记录格式及键不变。保留已有首答、提示和解释，不清除设备记录。

## 实际核验

- 发布前 `node --test tests/*.test.js`：201通过，0失败；`git diff --check` 通过。
- 线上独立请求27个页面及资源：全部HTTP 200，SHA-256逐项与本地验收版本一致。包括首页、课程库、记录页、目录、记录脚本、服务工作线程、桌面入口配置、四课各自HTML/CSS/JS/内容脚本及质数叠波脚本。
- 浏览器逐个打开四课，标题、首屏与按钮正常，无横向溢出，无控制台错误。未在正式站提交测评答案，不制造孩子的学习记录。
- 课程库搜索“数学思维”显示10门课，包含本次四课；数学全分类显示30门课。
- 已缓存旧目录的浏览器首次仍显示旧内容，正常联网刷新一次后显示新课。未清除网站数据或桌面入口。
- MacBook/iPad尺寸模拟、刷新恢复与停服离线操作的本地验收，保留于各课review文档；本次在线核验与此前本地验收分别记录，不声称使用实体iPad进行了本次测试。
- GitHub Actions公开API因速率限制返回403，未据此声称CI成功；发布成功以线上实际资源与浏览器读回为证。

## 线上文件校验

以下为本次线上读回与本地文件一致的SHA-256：

| 文件 | SHA-256 |
|---|---|
| `index.html` | `e43c394bfcc87bcd7f9d41e3355a8b213cb570009dc4611a5f63fe4c4e4abed8` |
| `courses.html` | `1a41f4b050848d870169a47fccf22cf3dc3b0451c6ada28b60c61d07b82bb3e6` |
| `records.html` | `23c4b0eb95494f125a88b9c05ae64d661330e8a7fc1febc914acdf5ac104552c` |
| `catalog.js` | `dabd2a15908296af69ada4e1132e09a980ee3cdedb5d746616904eda28779f6c` |
| `learning-feedback.js` | `9283556aaf6beece5ccfaf270a66f2b13f436dfb4032ace293343e5de4220b31` |
| `sw.js` | `7d0370e6f5cee688d5146dc1f0a81874f49c9199bdb6caccb80483b32414d228` |
| `app.webmanifest` | `02d88da0a47c60ff98e3fb155f857579a418e003b64ad4e1a32ecffa056bf859` |
| `app.js` | `5c5076fa2ddd556c93f1c74e81b3e2acb7f56a976e24abb6f798c062bc6d7859` |
| `style.css` | `892af28e3400bb66ad0f3a3e13fe47c8cd8e3dec1c1b736564fef931dca4c7cc` |
| `learning-feedback.css` | `55d12eb6e5121060957dc12a54f73b14ca3f3189b6859b07c1b2996ccb7326f5` |
| `primes.html` | `052a68b0c1a628015ef2c42f37410ad9f6bed43d9ff8f87e85a21ece38a03f2c` |
| `primes.css` | `7be03f92b0585b8705760e18c8a8e68155d31b6a42a4034a5c388d557a484248` |
| `primes.js` | `f78810b0c4a9021393aec81c0ba726d3e7c1d3b5a8a4b6b1f1e7fa7941f71ba0` |
| `primes-content.js` | `9ef3097f51ad6c220520519c4beb8ea5a95d7de5eab7be442d72f8705e713101` |
| `overlap.html` | `9df0def69a55bdc38c2b4040ae87a15446e2b9d6df46200b008b9eff58db288d` |
| `overlap.css` | `36fdca9556559826af7b883d1200ada1bebaa21c3e3c97c8da293ea123309441` |
| `overlap.js` | `6af4ca81b0ef274189742bf0b893f62cb31cf02e46d6641a54bb3663624f5e2d` |
| `overlap-content.js` | `d1569ba1b24e29cb4fbc8cf3413e49b75a7b7f9349e7f7ba8f1e686b3c1e021c` |
| `pairing.html` | `120f362841bba03e2d65dd118a62264e7f52f643cf053168b68ec68f5b88969e` |
| `pairing.css` | `949656a27c254781e8438dc91d0ffb462500906c5124b7d2007e0921b04ebc05` |
| `pairing.js` | `6eb14a596f8163e59b7140e1acb0cf343034211a62f5879da91a6205d8eacbee` |
| `pairing-content.js` | `5cca1043727fe466df930a368010148f654560f05f28d8482b36181660215f7a` |
| `fieldwork.html` | `3d11a60b343dededef54b81d121d2aa509b3473dd9f463738ab37fa2e4fe2abb` |
| `fieldwork.css` | `a1f3e24c651c914dc684df79b6acbeb90fdd87a39bd28b7b80e026df8c70e4ca` |
| `fieldwork.js` | `0b1832922c7700db9ec8c57aeea1c0ed610e37014d5aa3cc76347dfe9086a1d2` |
| `fieldwork-content.js` | `703ffc59795df25f826d24f6e8f4402bd0a5e57961b96dbe37bb75f270ff0dc8` |
| `primes-waves.js` | `f6c58df15fc557930c6defc5283aeaac699f965ed64a02b2ced3da18765489d9` |

本记录及课程矩阵状态更新是发布后的文档补记，不改课程运行文件。课程已发布不代表孩子已经学习或掌握。
