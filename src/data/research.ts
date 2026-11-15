/**
 * 研究条目。状态严格按本人确认过的口径写。
 * paperStatus 为 'unconfirmed' 时，页面不提期刊名、不提投稿状态。
 */
export type Research = {
  slug: string
  title: string
  question: string
  approach: string[]
  findings: string[]
  limits: string[]
  status: 'exploration' | 'completed' | 'paused'
  paperStatus: 'published' | 'submitted' | 'under-review' | 'planned' | 'unconfirmed' | 'none'
  work?: string
  links: { label: string; href: string }[]
}

export const RESEARCH: Research[] = [
  {
    slug: 'qpc-yolo26',
    title: '无人机小目标的定位损失与端侧代价',
    question: '不改动网络结构，能否通过定位损失加权改善小于 32 px 目标的检测？改善在端侧是否仍然成立？',
    approach: [
      '在 YOLO26n 基线上做质量感知的定位损失加权，推理拓扑保持不变',
      '自写 32 px 以下目标的专属评测，网格标定置信度阈值与 NMS IoU',
      'UAVDT 迁移实验与 YOLO11n 横向对照',
      'Jetson Orin Nano Super 三档功耗下测延迟、P95 与 FPS/W',
    ],
    findings: [
      '端到端 22 ms 中 TensorRT 推理只占约 5 ms，预处理与 Python 开销才是主要瓶颈',
      '两个模型结构相同，延迟上的细小差异应视为持平',
      '低功耗档的 P95 尾延迟明显变差，实时系统应按 P95 设计',
    ],
    limits: ['没有带来增益的场景如实记录在结果文档中'],
    status: 'exploration',
    paperStatus: 'unconfirmed',
    work: 'qpc-yolo26',
    links: [{ label: '代码', href: 'https://github.com/liuyede447/QPC-YOLO26' }],
  },
  {
    slug: 'assignment-stability',
    title: '极小目标检测中的标签分配稳定性',
    question: '训练过程中，一个极小目标被分配给哪个预测、分配是否稳定？能不能在不干扰训练的情况下测出来？',
    approach: [
      '只读重放检测器的分配状态，记录每个目标的分配轨迹',
      '用变异测试验证审计工具本身：注入 6 类错误，确认都能检出',
    ],
    findings: ['在 300 张图、7,431 个目标上得到 29,724 条分配轨迹'],
    limits: ['相关论文未发表'],
    status: 'exploration',
    paperStatus: 'unconfirmed',
    work: 'o2o-audit',
    links: [{ label: 'Zenodo', href: 'https://doi.org/10.5281/zenodo.22478276' }],
  },
]
