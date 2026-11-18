# 3D 人物模型规范（Blender 导出用）

网站的人物组件会自动探测模型里有什么，有什么就驱动什么。按下面的命名导出，换上去就能用，不需要改代码。

## 现在的模型能做什么

当前模型是 AI 3D Factory 处理过的 hoodie_boy：8 万面，20 根骨骼（含 `head`），带一段 `Idle` 动画，原始身高 1.7 m。组件加载时按包围盒把模型缩放到 `src/config/avatar.ts` 里的 `height`（1.17 m），所以机位不用改。网站目前对它做了这些：

- 转 `head` 骨骼：头跟随鼠标转动、点头、歪头。
- 播放 `Idle` 待机循环，叠加整体漂浮、呼吸和身体小幅转向。
- 入场时自下而上的扫描线，点击人物再扫一次，悬停时出现识别框。

模型里没有眼球、形态键和挥手动画，所以眨眼、眼球转动、表情、点击挥手做不了，需要下面的结构。

替换这个模型时用的命令（面数少，所以不简化桌面档）：

```bash
npm run model:build -- E:/AI_3D_factory/projects/hoodie_boy/exports/hoodie_boy.glb --hi-ratio 1 --lo-ratio 0.5
```

`/models/*` 按 immutable 缓存 30 天，换模型时要同时改 `scripts/build-avatar.mjs` 的输出文件名和 `src/config/avatar.ts` 里的路径，否则来过的访客会一直看到旧模型。

加载占位图 `public/images/avatar-poster.webp` 沿用旧图（同一人物、同一姿势）。`scripts/make-poster.mjs` 在改版后的全屏画布上会把整页界面一起截进去，暂时不要用。

## 导出设置

- 格式：glTF 2.0 Binary（`.glb`），+Y 朝上。
- 人物站在原点，脚底在 y = 0，正面朝 +Z。
- 单位：米。身高不限，组件会按包围盒缩放到 `avatar.ts` 的 `height`（1.17 m）再取景。
- 勾选：Apply Modifiers、Skinning、Shape Keys、Animation（需要时）。
- 贴图可以是 4K，网站构建脚本会自动压到 2048 / 1024 并转 WebP。

## 可识别的结构

### 1. 头部骨骼（推荐）

名字含 `head` 的骨骼（如 `Head`、`mixamorig:Head`）。有它时，网站转骨骼而不是用着色器软绑定，脖子过渡更自然。

### 2. 眼球

两种方式任选：

- 两根骨骼，名字含 `eye`（如 `Eye_L`、`Eye_R`），眼球网格绑定到它们上。
- 两个独立网格，名字含 `eye`，原点放在眼球中心。

名字里含 `brow`、`lash`、`lid`、`glass` 的会被排除，避免把眉毛、睫毛、眼镜当成眼球。眼球最大转角在 `src/config/avatar.ts` 的 `maxEyeYaw` / `maxEyePitch` 里调。

### 3. 形态键（Shape Keys）

| 用途 | 可用名字（不区分大小写） | 网站什么时候用 |
|---|---|---|
| 眨眼 | `blink`、`eyeBlinkLeft` / `eyeBlinkRight`、`eyes_closed` | 每 2.5–6 秒一次，偶尔连眨；闲置久了半闭眼 |
| 微笑 | `smile`、`happy`、`mouthSmileLeft` / `Right` | 入场打招呼、点击后 |
| 惊讶 | `surprised`、`wide`、`eyeWideLeft` / `Right` | 鼠标刚移到人物上 |
| 专注 | `focus`、`squint`、`eyeSquintLeft` / `Right` | 扫描过程中 |

ARKit 52 个表情的命名可以直接用。

### 4. 动画片段

| 片段名包含 | 用途 |
|---|---|
| `idle` 或 `breath` | 待机循环 |
| `wave`、`hello` 或 `greet` | 点击人物时播放一次 |

## 替换步骤

```bash
# 1. 把 Blender 导出的原始模型放在项目外或项目根目录（*.glb 已被 gitignore，不会提交）
# 2. 生成网页用的两档模型
npm run model:build -- path/to/model.glb
# 3. 本地预览
npm run dev
```

开发模式下，浏览器控制台会打印 `[avatar] rig {...}`，列出识别到的头骨、眼球、形态键和动画。哪一项是空的，就说明命名没有被识别。

最后重新生成海报（加载占位图）：

```bash
npm run build
npm run preview -- --port 4322
node scripts/make-poster.mjs
```

## 体积预算

| 档位 | 目标 | 当前模型实测 |
|---|---|---|
| 桌面 `avatar-hoodie-hi.glb` | ≤ 3 MB | 1.16 MB（8 万面，1024 贴图） |
| 移动 `avatar-hoodie-lo.glb` | ≤ 1 MB | 0.72 MB（约 4 万面，1024 贴图） |

带骨骼和形态键后体积会增加。如果超出预算，优先降低贴图尺寸，再提高 `scripts/build-avatar.mjs` 里的简化比例。
