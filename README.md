# Meshy Agent 展会主视觉 · 笔试提交

这是本次笔试的统一入口。下表按提交要求排列，点链接直接查看。

| # | 提交项 | 位置 |
| --- | --- | --- |
| 1 | 三张不同风格的展会主视觉（3m × 2m） | [A 游戏展](submission/kv-a-game.png) · [B 3D 打印展](submission/kv-b-3d-printing.png) · [C AI / 数字展](submission/kv-c-ai-digital.png) |
| 2 | 一张线上媒体宣传图（4:5） | [TCT 社媒海报](submission/social-tct-4x5.png) |
| 3 | 可访问的展会介绍网页及代码仓库 | 网页：https://meshy-tct2027.vercel.app <br>备用：https://pujiahuitan.github.io/Meshy_test/ <br>代码：https://github.com/pujiahuitan/Meshy_test |
| 4 | 设计源文件 / Figma 链接 | [笔试题（Figma）](https://www.figma.com/design/dvmIutayI8G1XnCLFp58uT/%E7%AC%94%E8%AF%95%E9%A2%98?node-id=0-1) |
| 5 | AI 使用说明 | [AI 使用说明（网页版）](https://pujiahuitan.github.io/Meshy_test/AI%E4%BD%BF%E7%94%A8%E8%AF%B4%E6%98%8E_%E7%BD%91%E9%A1%B5%E7%89%88.html) |
| 6 | 笔试实际总耗时 | 约 **15 小时**（11 月 29 日 – 12 月 4 日，分段完成），见 [笔试时长.md](笔试时长.md) |

---

## 1. 展会主视觉（3m × 2m）

三个展会、三类观众，三套风格。共用一条主线：一句话，就能做任何事。

| 方向 | 观众 | 标语 |
| --- | --- | --- |
| A · 游戏展 | 玩家、独立游戏开发者 | From one sentence to a whole game world. |
| B · 3D 打印展 | 3D 打印发烧友、工业用户 | One sentence in. Print out. |
| C · AI / 数字展 | 有想法但不会建模的创意用户、设计师 | DOODLE → 3D in one click |

**A · 游戏展**

![A 游戏展主视觉](submission/kv-a-game.png)

**B · 3D 打印展**

![B 3D 打印展主视觉](submission/kv-b-3d-printing.png)

**C · AI / 数字展**

![C AI / 数字展主视觉](submission/kv-c-ai-digital.png)

## 2. 线上媒体宣传图（4:5）

把 B 方向 KV 延展成 TCT Asia 2027（展位 B10）的社媒海报，按竖版重新排版。

<img src="submission/social-tct-4x5.png" alt="TCT 社媒海报 4:5" width="480">

## 3. 展会介绍网页

- 网页：https://meshy-tct2027.vercel.app
- 备用地址：https://pujiahuitan.github.io/Meshy_test/
- 代码：https://github.com/pujiahuitan/Meshy_test

延续 B 方向的标语：一句话生成模型，直接可打印。支持中 / EN 切换。

| 楼层 | 内容 |
| --- | --- |
| 首屏 | 输入框打出一句话，打印机把线框椅子打成实物 |
| 展会信息 | 日期、场馆、展位，平面图原地展开 |
| 01 整体流程 | 从一句话到上色实物的完整动画 |
| 02 核心功能 | 自动拆件、多色打印、检测与修复、局部编辑 |
| 03 用户案例 | Meshy 社区用户的打印实拍 |
| 04 切片软件 | 9 款支持的切片软件，点图标看真实界面 |
| 05 在线体验 | 用一句话拆一个 3D 模型 |
| 预约讲解 | 预约现场讲解，生成 Booth Pass |

网站的使用方法、本地运行和代码结构见 [docs/网站说明.md](docs/网站说明.md)；网站的制作过程见 [docs/制作过程.md](docs/制作过程.md)。

## 4. 设计源文件

Figma：[笔试题（Figma）](https://www.figma.com/design/dvmIutayI8G1XnCLFp58uT/%E7%AC%94%E8%AF%95%E9%A2%98?node-id=0-1)

![Figma 设计稿总览](笔试题设计稿.webp)

全部 KV 与社媒图的原图也打包在 [KV&社媒物料 笔试图.zip](KV%26%E7%A4%BE%E5%AA%92%E7%89%A9%E6%96%99%20%E7%AC%94%E8%AF%95%E5%9B%BE.zip)。

## 5. AI 使用说明

完整说明见 [AI 使用说明（网页版）](https://pujiahuitan.github.io/Meshy_test/AI%E4%BD%BF%E7%94%A8%E8%AF%B4%E6%98%8E_%E7%BD%91%E9%A1%B5%E7%89%88.html)。

**使用的工具与用途**

| 工具 | 用途 |
| --- | --- |
| Claude（Cowork）/ Claude Code | 调研、排版与字体方案、抠图、模拟远看效果；查官方资料，做动效稿，写网站代码 |
| Lovart | 发散视觉概念和构图 |
| FAL API（Nano Banana Pro 等） | 按 prompt 深化出图：主体、场景、背景 |
| Meshy | 把手绘的小蘑菇生成 3D 形象（C 方向 IP） |

**个人完成的关键设计工作**

- 判断三个展会的观众，把三套 KV 拉开：A 深、B 冷、C 亮；
- 定下三句标语和每个方向的视觉标准；
- 手绘 C 方向的背包小蘑菇 IP；
- 在 Figma 里完成最终排版、字距、间距和层级；
- 网站：决定每一层讲什么、用什么交互和动效，只用官方资料核对信息。

## 6. 笔试实际总耗时

约 **15 小时**，11 月 29 日 – 12 月 4 日分段完成。

| 日期 | 时长 | 主要内容 |
| --- | --- | --- |
| 11 月 29 日 | 约 4 小时 | 发散 KV 方案，收敛 B 方向 |
| 11 月 30 日 | 约 1 小时 | 完善 A / C 方向，制作 B 方向物料 |
| 12 月 1 日 | 约 1 小时 | 网站初步搭建，完善 B 方向物料 |
| 12 月 2 日 | 约 3 小时 | 网站搭建，收敛 A 方向 |
| 12 月 3 日 | 约 4 小时 | 完善网站动效与文字，收敛 C 方向 |
| 12 月 4 日 | 约 2 小时 | 检查网站与排版问题，撰写说明 |
