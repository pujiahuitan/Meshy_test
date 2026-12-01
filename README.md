# Meshy × TCT 2027 · Expo site

展会介绍网页 + 视觉规范。主视觉：*One sentence in. Print out.*

| 页面 | 说明 |
| --- | --- |
| `design-system.html` | 视觉规范（色彩 / 字体 / 版式 / 图形母题 / 组件 / 动效 / 社媒延展 / Do & Don't） |
| `index.html` | 展会网页：展会信息 → 六步打印工作流 → 核心功能（局部编辑 / 可交互自动拆件 / 多色打印 / 检测修复）→ 在线试打 3D Demo → 现场体验 → 预约生成 Booth Pass |

`assets/print/` 中的渲染图取自 Meshy 3D 打印解决方案资料。

## 本地运行

```bash
python3 -m http.server 5173
```

打开 http://localhost:5173 。需要用本地服务器打开（ES module 无法通过 `file://` 加载）。

## 结构

```
css/tokens.css      设计令牌（颜色、字号、间距、圆角、动效）— 唯一事实来源
css/components.css  通用组件（按钮、Prompt 气泡、信息卡、展位号、逐层揭示动效）
css/site.css        网页专用样式
css/fonts.css       自托管字体（Inter Tight / Inter / JetBrains Mono，Latin 子集）
js/i18n.js         中 / EN 切换：中文为原文，英文词典按文字片段替换（含脚本动态生成的文字），选择会被记住
js/contours.js      全站动态等高线底纹（滚动变形、鼠标弯曲）
js/main.js          页面交互（滚动引擎：导航隐藏/进度环、Hero 视差、逐字点亮、Sheet 放大、工作流滚动吸附；卡片光斑、磁吸按钮；打字机 Prompt、日程切换、.ics、Booth Pass）
js/split.js         可交互拆件：拆件动画、展开、选中 / 隐藏部件、排版到打印板（assets/models/warrior-split.glb）
js/demo.js          Three.js 打印模拟：线框生成 → Agent 修复 → 逐层打印
vendor/three/       three@0.160.0（本地化，避免 CDN 不可达）
assets/             主视觉、裁切图、等高线 SVG、字体
```

所有 Agent 行为、展会数据均为演示用模拟内容，无后端调用。
