import type { Bi } from '@/i18n'

/**
 * 研究条目。状态严格按本人确认过的口径写。
 * paperStatus 为 'unconfirmed' 时，页面不提期刊名、不提投稿状态。
 * 未发表论文的精度数字（AP、置信区间等）不写进来；方法和定性结论可以写。
 */
export type Research = {
  slug: string
  title: Bi
  question: Bi
  /** 为什么要做：问题从哪来，现有做法缺什么 */
  context: Bi
  approach: Bi[]
  findings: Bi[]
  /** 没走通的路线和负结果 */
  negatives?: Bi[]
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
    context: {
      zh: '航拍画面里大量目标小于 32×32 像素，框偏几个像素 IoU 就大幅下降，这类样本在定位损失里却和大目标同等对待。常见的改进是加 P2 检测头或多尺度分支，但会改变推理图，端侧要重新适配、延迟也会涨。所以这里只动训练端，推理图保持原样。',
      en: 'Many targets in aerial imagery are under 32×32 pixels, where a few pixels of box offset drop the IoU sharply, yet the localisation loss treats them the same as large objects. The usual fixes add a P2 head or multi-scale branches, which change the inference graph, require re-adapting the device pipeline and raise latency. This work changes only the training side and leaves the inference graph as it is.',
    },
    approach: [
      {
        zh: '质量感知定位加权：权重 w = min(exp(1 − CIoU), λ)，定位损失乘以 w，权重项不回传梯度。框越差权重越大，λ 给上限，防止离谱的框主导训练',
        en: 'Quality-aware localisation weighting: w = min(exp(1 − CIoU), λ) multiplies the localisation loss, with no gradient through the weight. Worse boxes get larger weights, and λ caps them so wildly wrong boxes cannot dominate training',
      },
      {
        zh: '运行时替换 Ultralytics 的损失函数，网络仍是 YOLO26n：2.6110 M 参数、6.5 GFLOPs，与基线完全相同',
        en: "Ultralytics' loss is swapped at run time and the network stays YOLO26n: 2.6110 M parameters and 6.5 GFLOPs, identical to the baseline",
      },
      {
        zh: 'VisDrone 上统一训练合同：80 轮、640 输入、batch 12、SGD、最后 10 轮关 mosaic；对 λ 做 1.5 到 4.0 的扫描，主结论用 3 个种子',
        en: 'One training contract on VisDrone: 80 epochs, 640 input, batch 12, SGD, mosaic off for the last 10 epochs; λ scanned from 1.5 to 4.0, with the main result over 3 seeds',
      },
      {
        zh: '自写 32 px 以下目标的评测脚本，在置信度阈值 {0.001 … 0.05} × NMS IoU {0.5, 0.6, 0.7} 的网格上标定后处理',
        en: 'A self-written evaluation for objects under 32 px, with post-processing calibrated over a grid of confidence threshold {0.001 … 0.05} × NMS IoU {0.5, 0.6, 0.7}',
      },
      { zh: 'UAVDT 迁移实验，λ 沿用 VisDrone 的设置不重调；YOLO11n 横向对照', en: 'A UAVDT transfer experiment with λ carried over from VisDrone, not re-tuned; a side-by-side comparison with YOLO11n' },
      { zh: 'Jetson Orin Nano Super 三档功耗下测延迟、P95 与 FPS/W，并把端到端耗时拆成预处理、推理、NMS 和 Python 封装', en: 'Latency, P95 and FPS/W measured in three power modes on a Jetson Orin Nano Super, with end-to-end time split into preprocessing, inference, NMS and Python wrapping' },
    ],
    findings: [
      { zh: '小目标指标的提升集中在行人、人群这类最小的类别；几个类别基本没变，结果里写成「没有改善」，不算成提升', en: 'The small-object gain is concentrated in the smallest classes such as pedestrians and people; a few classes barely change and are recorded as "no improvement", not as gains' },
      { zh: 'λ ≥ 3 时几个模型的结果逐位相同：权重已经碰不到上限，截断不再生效', en: 'For λ ≥ 3 the results are identical digit for digit: the weight never reaches the cap, so the truncation stops acting' },
      { zh: '把置信度阈值压到 0.001 能多召回一些小目标，但每 100 个小目标预测里约 92 个是错的，最终选 conf 0.01、NMS IoU 0.5', en: 'Dropping the confidence threshold to 0.001 recalls a few more small objects, but about 92 of every 100 small-object predictions are wrong, so the final setting is conf 0.01 and NMS IoU 0.5' },
      { zh: '端到端 22 ms 中 TensorRT 推理只占约 5 ms，预处理与 Python 开销才是主要瓶颈', en: 'Of the 22 ms end-to-end time, TensorRT inference takes only about 5 ms; preprocessing and Python overhead are the main bottleneck' },
      { zh: '两个模型结构相同，延迟上的细小差异应视为持平', en: 'The two models share the same structure, so small latency differences should be read as a tie' },
      { zh: '低功耗档的 P95 尾延迟明显变差，实时系统应按 P95 设计', en: 'P95 tail latency gets clearly worse in the low-power modes; a real-time system should be designed to P95' },
    ],
    negatives: [
      { zh: 'UAVDT 上结果有升有降：召回和严格 IoU 下的指标上升，精度和宽松 IoU 下的指标下降，公交车类明显变差。只有单种子，不写成泛化提升', en: 'On UAVDT the results are mixed: recall and the strict-IoU metric rise while precision and the loose-IoU metric fall, and the bus class gets clearly worse. With a single seed, this is not presented as a generalisation gain' },
    ],
    limits: [
      { zh: '主实验只在 VisDrone 上做了 3 个种子，UAVDT 没有多种子，也没有重调 λ', en: 'Only the main VisDrone experiment has 3 seeds; UAVDT has neither multiple seeds nor a re-tuned λ' },
      { zh: '后处理网格只在改进模型上扫过，基线没有做同样的标定', en: 'The post-processing grid was scanned only on the improved model, not on the baseline' },
      { zh: '拥挤、遮挡、模糊场景只有定性观察，没有分桶统计', en: 'Crowded, occluded and blurred scenes have only qualitative observations, no bucketed statistics' },
    ],
    status: 'exploration',
    paperStatus: 'unconfirmed',
    work: 'qpc-yolo26',
    links: [{ label: { zh: '代码', en: 'Code' }, href: 'https://github.com/liuyede447/QPC-YOLO26' }],
  },
  {
    slug: 'assignment-stability',
    title: { zh: '极小目标检测中的标签分配稳定性', en: 'Label-Assignment Stability in Tiny-Object Detection' },
    question: {
      zh: '把一个真实目标轻轻挪动一点，检测器分给它的监督身份会不会变、在哪一步变？「极小目标的分配更不稳定」这个说法，是否取决于「挪动多少」怎么定义？',
      en: 'If one ground-truth object is nudged slightly, does the supervision identity the detector assigns to it change, and at which step? Does the claim that tiny objects have less stable assignment depend on how the size of the nudge is defined?',
    },
    context: {
      zh: 'YOLO26、YOLOv10 这类无 NMS 检测器训练时同时用一对多（O2M）和一对一（O2O）两套标签分配，一个目标最终由哪个预测负责，决定了它收到什么监督。这个状态藏在训练循环里，平常看不到，关于极小目标「分配不稳」的说法大多没有直接测量。这项工作只做测量和诊断，不提出新检测器，也不宣称精度提升。',
      en: 'NMS-free detectors such as YOLO26 and YOLOv10 train with both one-to-many (O2M) and one-to-one (O2O) label assignment, and which prediction ends up responsible for an object decides the supervision it receives. That state is hidden inside the training loop, and claims that tiny objects have "unstable assignment" are rarely measured directly. This work only measures and diagnoses: it proposes no new detector and claims no accuracy gain.',
    },
    approach: [
      { zh: '冻结 YOLO26s 检查点，只移动一个焦点目标的中心，只读重放原生的 O2M（Top-10）与 O2O（Top-7 → 冲突消解 → Top-1）分配，不更新任何权重', en: 'Freeze a YOLO26s checkpoint, move only the centre of one focal object, and replay the native O2M (Top-10) and O2O (Top-7 → conflict resolution → Top-1) assignment read-only, without updating any weights' },
      { zh: '两种压力定义对照：固定 1 像素，以及随目标尺寸缩放的等效边长 δ = κ√(wh)；四个方向按 1/1024 像素的细网格扫描', en: 'Two stress definitions compared: a fixed 1 pixel, and an equivalent edge length that scales with object size, δ = κ√(wh); four directions scanned on a fine 1/1024-pixel grid' },
      { zh: '按 AI-TOD 的尺寸分档（< 8、8–16、16–32 px）比较，用按图片聚类的 bootstrap 给置信区间，O2O 与 O2M 做配对差', en: 'Comparisons follow the AI-TOD size bins (< 8, 8–16, 16–32 px), with confidence intervals from an image-clustered bootstrap and paired differences between O2O and O2M' },
      { zh: '在 AI-TOD-v2 与 VisDrone 上做敏感性分析，并在 YOLOv10-S 上复现同一套测量合同', en: 'Sensitivity analyses on AI-TOD-v2 and VisDrone, and the same measurement contract reproduced on YOLOv10-S' },
      { zh: '用变异测试验证审计工具本身：注入 6 类错误，确认都能检出', en: 'Verify the audit tool itself with mutation testing: inject 6 kinds of error and confirm each is detected' },
    ],
    findings: [
      { zh: '在 300 张图、7,431 个目标上得到 29,724 条分配轨迹', en: '29,724 assignment trajectories over 300 images and 7,431 objects' },
      { zh: '按固定 1 像素挪动时，8–16 px 目标的 O2O 身份明显比 16–32 px 更容易变；换成随尺寸缩放的压力后，这个尺度差几乎消失。「极小目标更不稳」很大程度上是压力定义带来的', en: 'Under a fixed 1-pixel nudge, the O2O identity of 8–16 px objects changes clearly more often than that of 16–32 px objects; with size-scaled stress, the scale gap nearly disappears. "Tiny objects are less stable" largely follows from how the stress is defined' },
      { zh: '拆解首次分歧发生在哪一步：多数是目标先失去候选资格，其次才是候选内部的排序变化，冲突消解只占很小一部分', en: 'Breaking down where the first divergence happens: most cases start with the object losing candidate eligibility, fewer with a change of ranking inside the candidate set, and conflict resolution accounts for only a small share' },
    ],
    negatives: [
      { zh: '预先封存的前瞻验证在出结论前中断，按规则不重跑，之后的修正分析只算探索性结果', en: 'The pre-sealed prospective check stopped before it produced a verdict and, by its own rule, was not rerun; the corrections made afterwards count only as exploratory' },
      { zh: '分配裕度和名次变化有相关性，但留出测试里拿它当预测器没有稳定增益', en: 'Assignment margin correlates with rank changes, but as a predictor it gave no stable gain on held-out tests' },
    ],
    limits: [
      { zh: '主要结论建立在冻结的单个检查点上，多种子只是敏感性分析', en: 'The main conclusions rest on one frozen checkpoint; the multi-seed runs are sensitivity analyses only' },
      { zh: 'YOLOv10-S 上是同一测量合同的复现，不能说明结论与架构无关', en: 'The YOLOv10-S run reproduces the measurement contract; it does not show the conclusions are architecture-independent' },
      { zh: '相关论文未发表；复现包、4 个检查点和完整细网格曲线已在 GitHub 与 Zenodo 公开', en: 'The related paper is unpublished; the reproducibility package, 4 checkpoints and the full fine-grid curve are public on GitHub and Zenodo' },
    ],
    status: 'exploration',
    paperStatus: 'unconfirmed',
    work: 'o2o-audit',
    links: [
      { label: { zh: 'GitHub', en: 'GitHub' }, href: 'https://github.com/liuyede447/O2O_identity_audit' },
      { label: { zh: 'Zenodo', en: 'Zenodo' }, href: 'https://doi.org/10.5281/zenodo.22478276' },
    ],
  },
  {
    slug: 'clip-tta',
    title: { zh: 'CLIP 测试时适应的读写时序', en: 'Read–Write Timing in CLIP Test-Time Adaptation' },
    question: {
      zh: '在线测试时适应里，同一个方法「先更新再预测」往往比「先预测再更新」高出很多。这个差距从哪来，跨方法比较时该怎么对齐？',
      en: 'In online test-time adaptation, the same method often scores far higher when it updates before predicting than when it predicts before updating. Where does that gap come from, and how should methods be aligned when compared?',
    },
    context: {
      zh: '免训练的 CLIP 在线适应会边测试边把样本写进缓存或原型。不同论文的读写顺序并不统一，常见解释是更新后的读出混合得更好，但没有受控实验把它和「当前样本先把自己写进去」分开过。',
      en: 'Training-free online adaptation of CLIP writes samples into a cache or prototypes while testing. Papers do not agree on the read–write order, and the usual explanation is that the updated readout mixes better, but no controlled experiment had separated that from "the current sample writes itself in first".',
    },
    approach: [
      { zh: '搭建 8 个数据集 × 3 种骨干的评测环境，数据数量和划分全部校验；骨干为 CLIP ViT-B/16、ViT-L/14 和 SigLIP', en: 'An evaluation setup of 8 datasets × 3 backbones, with sample counts and splits all verified; the backbones are CLIP ViT-B/16, ViT-L/14 and SigLIP' },
      { zh: '先做冒烟复现：EuroSAT 零样本 42.11%，TPT 论文报告 42.01%；原型适应方法对齐官方代码的固定提交', en: 'A smoke reproduction first: EuroSAT zero-shot at 42.11% against 42.01% reported in the TPT paper; the prototype-adaptation method aligned to a fixed commit of the official code' },
      { zh: '设计 REFRESH 对照：读出照常刷新，但不让当前样本写进缓存，把「读出更好」和「自己先写入」两种解释拆开', en: 'A REFRESH control: the readout is refreshed as usual but the current sample is not written to the cache, separating "better readout" from "the sample writes itself first"' },
      { zh: '每条方法改进线先写好通过判据再跑实验，没过就判失败', en: 'Each method line had its pass criterion written down before the run, and a miss counted as a failure' },
    ],
    findings: [
      { zh: 'ImageNet-V2 上先更新比先预测高 11.28 个百分点；换成 SigLIP 骨干，差距几乎一样', en: 'On ImageNet-V2, update-first beats predict-first by 11.28 percentage points; with a SigLIP backbone the gap is almost the same' },
      { zh: 'REFRESH 与先预测之差不超过 0.02 个百分点：差距几乎全部来自测试样本先把自己写进缓存，不是读出更好', en: 'REFRESH differs from predict-first by at most 0.02 percentage points: almost all of the gap comes from the test sample writing itself into the cache first, not from a better readout' },
      { zh: '这 11 个点是避开了「先预测」的损失，不是方法本身的提升；跨方法比较时必须统一读写顺序', en: 'Those 11 points come from avoiding the predict-first loss, not from the method itself; cross-method comparisons must fix the read–write order' },
    ],
    negatives: [
      { zh: '先试了五条方法改进路线：检验记忆表示是否必要、教师–学生、交叉拟合的局部分支、重审缓存与读出规则、免训练异常检测。都没达到预先定好的判据，于是转向研究评测问题本身', en: 'Five method lines came first: testing whether a memory representation is needed, a teacher–student setup, a cross-fitted local branch, re-examining cache and readout rules, and training-free anomaly detection. None met its pre-set criterion, so the work turned to the evaluation question itself' },
    ],
    limits: [
      { zh: '本地用预存的单视图特征，官方在分布外数据上还用了 63 个增强视图，所以不能称为官方完整复现', en: 'Locally, pre-extracted single-view features are used, whereas the official code adds 63 augmented views on out-of-distribution data, so this is not a full reproduction of the official setup' },
      { zh: '机制的量化分析还没做完；尚无稿件', en: 'The quantitative analysis of the mechanism is unfinished; no manuscript yet' },
    ],
    status: 'exploration',
    paperStatus: 'none',
    work: 'clip-tta',
    links: [],
  },
]
