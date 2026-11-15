/**
 * 3D 人物配置。换模型时只改这里（规范见 docs/avatar-model-spec.md）。
 *
 * 组件会自动探测模型能力，按以下优先级驱动：
 * 1. 骨骼里有名字含 head 的骨头 → 直接转骨头；否则用着色器在脖子以上做"软绑定"
 * 2. 有名字含 eye 的骨骼或网格 → 转眼球（视线跟随）
 * 3. 有形态键 blink / smile / surprised（或 ARKit 的 eyeBlinkLeft 等）→ 驱动表情
 * 4. 有动画片段 idle / wave → 待机循环、点击挥手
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
  baseYaw: number
  /** 着色器软绑定：头部旋转中心与混合区间（模型根坐标，米），只对没有头骨的模型生效 */
  headPivot: [number, number, number]
  headBlend: [number, number]
  /** 实验：没有独立眼球时用 Canvas 贴花画动态眼睛（位置标定尚未通过，默认关闭） */
  proceduralFace: boolean
}

export const AVATAR: AvatarConfig = {
  hi: '/models/avatar-hi.glb',
  lo: '/models/avatar-lo.glb',
  poster: '/images/avatar-poster.webp',
  height: 1.17,
  maxBodyYaw: (8 * Math.PI) / 180,
  maxHeadYaw: (24 * Math.PI) / 180,
  maxHeadPitch: (10 * Math.PI) / 180,
  baseYaw: 0,
  headPivot: [-0.023, 0.9, 0.0],
  headBlend: [0.885, 0.94],
  proceduralFace: false,
}
