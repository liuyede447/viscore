# VISCORE

刘烨德的个人网站，部署目标 [viscore.top](https://viscore.top)。内容包括项目复盘、研究记录、技术笔记和可以交互的通信/视觉实验，首页有一个可交互的 3D 人物。

## 技术栈

| 层 | 选型 | 理由 |
|---|---|---|
| 框架 | Astro 7（静态输出） | 页面是预渲染的 HTML，搜索引擎和读屏器都能读到；只有 3D 和实验模块加载 JS |
| 交互岛 | React 19 + React Three Fiber 9 + drei 10 | 3D 人物与实验室 |
| 内容 | Astro Content Collections + zod | 作品、笔记用 Markdown 写；`status`、`verified` 字段强制约束 |
| 数学 / 代码 | KaTeX、Shiki | 笔记里的公式与代码高亮 |
| 搜索 | Pagefind | 构建时生成索引，纯静态 |
| 测试 | Vitest（计算逻辑）、Playwright（页面） | |
| 部署 | Cloudflare Pages | 见 [docs/deploy.md](docs/deploy.md) |

## 常用命令

```bash
npm install
npm run dev          # http://localhost:4321
npm run verify       # 类型检查 + lint + 单元测试 + 构建
npm run test:e2e     # Playwright（使用系统自带的 Edge）
npm run model:build -- path/to/model.glb   # 重新生成网页用的人物模型
```

## 目录

```
src/
  config/        站点信息、导航、人物配置（换模型只改 avatar.ts）
  content/
    works/       项目复盘（Markdown，一项一个文件）
    notes/       技术笔记
  data/          时间线与荣誉、研究、能力清单
  islands/       React 交互组件：Avatar、QamLab、LetterboxLab
  lib/           纯函数：QAM 仿真、letterbox 换算、内容查询
  components/    Astro 组件
  pages/         路由
public/models/   压缩后的人物模型（原始模型不进仓库）
docs/            部署、模型规范、内容审核清单
tests/           单元测试与端到端测试
```

## 内容规则

- 作品的 `status` 只能是：已完成、进行中、已暂停、历史项目、研究探索。
- `verified: false` 的作品和 `src/data/timeline.ts` 里 `verified: false` 的荣誉不会出现在网站上。
- 每个数字都要在 `context` 里写清硬件、数据集和口径。
- 只展示本人确认公开的邮箱、ORCID、GitHub、证件照、公开版简历及部分专业成绩。电话、教务截图、私有项目源码、本机路径和局域网地址不进入发布产物。见 [docs/content-review.md](docs/content-review.md)。

### 加一篇笔记

在 `src/content/notes/` 新建 `xxx.md`：

```yaml
---
title: 标题
description: 一句话摘要
topic: 边缘部署   # 边缘部署 / 嵌入式 / 通信 / 计算机视觉 / 机器人 / 工具与方法
tags: [TensorRT]
created: 2026-11-15
updated: 2026-11-15
related: [另一篇笔记的文件名]
---
```

### 加一个项目

在 `src/content/works/` 新建 `xxx.md`，字段参照现有文件，`verified: true` 才会发布。

## 3D 人物

`src/islands/Avatar.tsx` 会自动探测模型能力：有头骨就转骨骼，有眼球骨骼或网格就让视线跟随，有形态键就眨眼和做表情，有动画片段就播放；都没有时，用着色器在脖子以上做软绑定转头。

加载顺序：先显示静态海报，WebGL 可用时再加载模型（手机和低配设备用低面数版本），失败自动回到海报；系统开启"减少动态效果"时，人物保持静止。

换成 Blender 模型的命名规范见 [docs/avatar-model-spec.md](docs/avatar-model-spec.md)。

## 许可

代码以 MIT 发布。人物模型、个人照片和文字内容归刘烨德所有，不随代码授权。
