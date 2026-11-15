# 3D 人物模型规范（Blender 导出用）

网站的人物组件会自动探测模型里有什么，有什么就驱动什么。按下面的命名导出，换上去就能用，不需要改代码。

## 现在的模型能做什么

当前的 AI 生成模型是单网格、单材质，没有骨骼，没有动画，眼睛画在贴图上。网站目前对它做了这些：

- 着色器"软绑定"：在顶点着色器里把脖子以上的顶点单独旋转，头可以跟随鼠标转动、点头、歪头。
- 整体漂浮、呼吸，身体小幅转向。
- 入场时自下而上的扫描线，点击人物再扫一次，悬停时出现识别框。

眨眼、眼球转动、表情、挥手做不了，需要下面的结构。

## 导出设置

- 格式：glTF 2.0 Binary（`.glb`），+Y 朝上。
- 人物站在原点，脚底在 y = 0，正面朝 +Z。
- 单位：米。当前模型身高约 1.17 m，保持这个量级即可（相机按这个高度取景）。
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
| 桌面 `avatar-hi.glb` | ≤ 3 MB | 1.8 MB（约 15 万面，2048 贴图） |
| 移动 `avatar-lo.glb` | ≤ 1 MB | 0.69 MB（约 4.5 万面，1024 贴图） |

带骨骼和形态键后体积会增加。如果超出预算，优先降低贴图尺寸，再提高 `scripts/build-avatar.mjs` 里的简化比例。
