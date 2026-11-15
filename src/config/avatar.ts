/**
 * 3D 人物配置。换模型时只改这里（规范见 docs/avatar-model-spec.md）。
 *
 * 组件会自动探测模型能力，有什么用什么：
 * 1. 骨骼里有名字含 head 的骨头 → 转头骨；否则用着色器在脖子以上做"软绑定"
 * 2. 名字含 eye 的骨骼或网格（左右各一）→ 眼球跟随视线
 * 3. 形态键 blink / smile / surprised / focus（或 ARKit 的 eyeBlinkLeft、mouthSmileLeft 等）→ 眨眼和表情
 * 4. 动画片段 idle / wave → 待机循环；点击人物时挥手
 *
 * 当前模型（AI 生成）：单网格、无骨骼、无动画、眼睛画在贴图上，只能用 1 号的着色器软绑定。
 */
export type AvatarConfig = {
  hi: string
  lo: string
  poster: string
  /** 模型高度（米），用于扫描线等效果 */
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
  hi: '/models/avatar-hi.glb',
  lo: '/models/avatar-lo.glb',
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
