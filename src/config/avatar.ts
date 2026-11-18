/**
 * 3D 人物配置。换模型时只改这里（规范见 docs/avatar-model-spec.md）。
 *
 * 组件会自动探测模型能力，有什么用什么：
 * 1. 骨骼里有名字含 head 的骨头 → 转头骨；否则用着色器在脖子以上做"软绑定"
 * 2. 名字含 eye 的骨骼或网格（左右各一）→ 眼球跟随视线
 * 3. 形态键 blink / smile / surprised / focus（或 ARKit 的 eyeBlinkLeft、mouthSmileLeft 等）→ 眨眼和表情
 * 4. 动画片段 idle / wave → 待机循环；点击人物时挥手
 *
 * 当前模型：AI 3D Factory 的 hoodie_boy（8 万面，20 根骨骼含 head，带 Idle 动画）。
 * 原始导出身高 1.7 m，组件加载时按包围盒缩放到 height。没有眼球、形态键和挥手动画。
 */
export type AvatarConfig = {
  hi: string
  lo: string
  poster: string
  /** 显示高度（米）：模型会被缩放到这个高度，机位和扫描线都按它来 */
  height: number
  maxBodyYaw: number
  maxHeadYaw: number
  maxHeadPitch: number
  /** 眼球最大转角（弧度），只对有眼球骨骼/网格的模型生效 */
  maxEyeYaw: number
  maxEyePitch: number
  baseYaw: number
  /** 着色器软绑定：头部旋转中心与混合区间（模型根坐标，米），只对没有头骨的模型生效 */
  headPivot: [number, number, number]
  headBlend: [number, number]
}

export const AVATAR: AvatarConfig = {
  // /models/* 按 immutable 缓存 30 天（public/_headers），换模型必须换文件名，否则老访客看不到新模型
  hi: '/models/avatar-hoodie-hi.glb',
  lo: '/models/avatar-hoodie-lo.glb',
  poster: '/images/avatar-poster.webp',
  height: 1.17,
  maxBodyYaw: (8 * Math.PI) / 180,
  maxHeadYaw: (24 * Math.PI) / 180,
  maxHeadPitch: (10 * Math.PI) / 180,
  maxEyeYaw: (18 * Math.PI) / 180,
  maxEyePitch: (10 * Math.PI) / 180,
  baseYaw: 0,
  headPivot: [-0.023, 0.9, 0.0],
  headBlend: [0.885, 0.94],
}
