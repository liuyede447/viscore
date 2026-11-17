import type { Bi } from '@/i18n'

/**
 * 研究条目。状态严格按本人确认过的口径写。
 * paperStatus 为 'unconfirmed' 时，页面不提期刊名、不提投稿状态。
 */
export type Research = {
  slug: string
  title: Bi
  question: Bi
  approach: Bi[]
  findings: Bi[]
  limits: Bi[]
  status: 'exploration' | 'completed' | 'paused'
  paperStatus: 'published' | 'submitted' | 'under-review' | 'planned' | 'unconfirmed' | 'none'
  work?: string
  links: { label: Bi; href: string }[]
}

export const RESEARCH: Research[] = [
  {
    slug: 'qpc-yolo26',
    title: { zh: '无人机小目标的定位损失与端侧代价', en: 'Localisation Loss and On-Device Cost for Small Objects in UAV Imagery' },
    question: {
      zh: '不改动网络结构，能否通过定位损失加权改善小于 32 px 目标的检测？改善在端侧是否仍然成立？',
      en: 'Without changing the network structure, can weighting the localisation loss improve detection of objects under 32 px? Does the improvement still hold on the device?',
    },
    approach: [
      { zh: '在 YOLO26n 基线上做质量感知的定位损失加权，推理拓扑保持不变', en: 'Quality-aware localisation-loss weighting on the YOLO26n baseline, with the inference topology unchanged' },
      { zh: '自写 32 px 以下目标的专属评测，网格标定置信度阈值与 NMS IoU', en: 'A dedicated evaluation for objects under 32 px, with a grid calibration of confidence threshold and NMS IoU' },
      { zh: 'UAVDT 迁移实验与 YOLO11n 横向对照', en: 'A UAVDT transfer experiment and a side-by-side comparison with YOLO11n' },
      { zh: 'Jetson Orin Nano Super 三档功耗下测延迟、P95 与 FPS/W', en: 'Latency, P95 and FPS/W measured in three power modes on a Jetson Orin Nano Super' },
    ],
    findings: [
      { zh: '端到端 22 ms 中 TensorRT 推理只占约 5 ms，预处理与 Python 开销才是主要瓶颈', en: 'Of the 22 ms end-to-end time, TensorRT inference takes only about 5 ms; preprocessing and Python overhead are the main bottleneck' },
      { zh: '两个模型结构相同，延迟上的细小差异应视为持平', en: 'The two models share the same structure, so small latency differences should be read as a tie' },
      { zh: '低功耗档的 P95 尾延迟明显变差，实时系统应按 P95 设计', en: 'P95 tail latency gets clearly worse in the low-power modes; a real-time system should be designed to P95' },
    ],
    limits: [{ zh: '没有带来增益的场景如实记录在结果文档中', en: 'Scenarios with no gain are recorded as they are in the results document' }],
    status: 'exploration',
    paperStatus: 'unconfirmed',
    work: 'qpc-yolo26',
    links: [{ label: { zh: '代码', en: 'Code' }, href: 'https://github.com/liuyede447/QPC-YOLO26' }],
  },
  {
    slug: 'assignment-stability',
    title: { zh: '极小目标检测中的标签分配稳定性', en: 'Label-Assignment Stability in Tiny-Object Detection' },
    question: {
      zh: '训练过程中，一个极小目标被分配给哪个预测、分配是否稳定？能不能在不干扰训练的情况下测出来？',
      en: 'During training, which prediction is a tiny object assigned to, and is that assignment stable? Can it be measured without disturbing training?',
    },
    approach: [
      { zh: '只读重放检测器的分配状态，记录每个目标的分配轨迹', en: "Replay the detector's assignment state read-only and record each object's assignment trajectory" },
      { zh: '用变异测试验证审计工具本身：注入 6 类错误，确认都能检出', en: 'Verify the audit tool itself with mutation testing: inject 6 kinds of error and confirm each is detected' },
    ],
    findings: [{ zh: '在 300 张图、7,431 个目标上得到 29,724 条分配轨迹', en: '29,724 assignment trajectories over 300 images and 7,431 objects' }],
    limits: [{ zh: '相关论文未发表', en: 'The related paper is unpublished' }],
    status: 'exploration',
    paperStatus: 'unconfirmed',
    work: 'o2o-audit',
    links: [{ label: { zh: 'Zenodo', en: 'Zenodo' }, href: 'https://doi.org/10.5281/zenodo.22478276' }],
  },
]
