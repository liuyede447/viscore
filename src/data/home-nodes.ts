import type { Bi } from '@/i18n'

/**
 * 首页成长轴的节点。徽章和项目小卡不在这里手写：works 里列出的作品，页面会从它们的 frontmatter 取指标、简介和技术栈。
 * chips 只用于没有对应作品的内容（课程成绩、奖学金、证书）。奖项名称以证书为准。
 */
type Chip = { v: Bi; l: Bi }
export type HomeNode = { shot: string; period: Bi; place: Bi; role: Bi; href: string; note?: Bi; chips?: Chip[]; works: string[] }

const same = (s: string): Bi => ({ zh: s, en: s })

export const HOME_NODES: HomeNode[] = [
  {
    shot: 'tl-a',
    period: same('2024.09 — 2028.06'),
    place: { zh: '四川师范大学 · 通信工程', en: 'Sichuan Normal University · Communication Engineering' },
    role: { zh: '物理与电子工程学院本科 · AI 机器人创新协会副会长', en: 'Undergraduate, College of Physics and Electronic Engineering · Vice President, AI Robotics Innovation Association' },
    href: '/about',
    note: { zh: '在协会里组织 YOLO 训练、K230 视觉教学和寻迹小车活动。', en: 'In the association I organise YOLO training, K230 vision teaching and line-following car activities.' },
    chips: [
      { v: same('99'), l: { zh: '计算机网络', en: 'Computer Networks' } },
      { v: same('94'), l: { zh: '电子技术基础课程设计', en: 'Electronics Design Project' } },
      { v: same('91'), l: { zh: '电路分析与电子线路（1）', en: 'Circuit Analysis & Electronics I' } },
      { v: { zh: '三等 ×3', en: 'Third-class ×3' }, l: { zh: '校级奖学金', en: 'University scholarship' } },
      { v: { zh: 'NCRE 三级', en: 'NCRE Level 3' }, l: { zh: 'Linux 应用与开发技术', en: 'Linux Application and Development' } },
    ],
    works: [],
  },
  {
    shot: 'tl-b',
    period: same('2025'),
    place: { zh: '全国大学生电子设计竞赛（四川赛区）· 二等奖', en: 'National Undergraduate Electronics Design Contest (Sichuan Division) · Second Prize' },
    role: { zh: 'E 题 简易瞄准装置 · 视觉算法与核心控制', en: 'Problem E, Simple Aiming Device · vision algorithm and core control' },
    href: '/works/aim-k230',
    works: ['aim-k230'],
  },
  {
    shot: 'tl-d',
    period: same('2025'),
    place: { zh: '中国机器人及人工智能大赛 · 全国总决赛优秀奖 ×2、四川赛区二等奖 ×2', en: 'China Robot and Artificial Intelligence Competition (CRAIC) · Merit Award, National Finals ×2; Second Prize, Sichuan Division ×2' },
    role: { zh: 'ROS1 无人车 · 目标射击与自主巡航两个赛项', en: 'ROS1 rover · Target Shooting and Autonomous Cruise events' },
    href: '/works/ros-shooter',
    works: ['ros-shooter', 'dual-rover'],
  },
  {
    shot: 'tl-c',
    period: same('2026'),
    place: { zh: '四川省电子设计竞赛三等奖 · 数学建模四川省三等奖', en: 'Third Prize, Sichuan Provincial Electronics Design Contest · Third Prize, CUMCM Sichuan Province' },
    role: { zh: 'K230 钢球跟踪 / 无线电干扰源定位与清除', en: 'Steel-ball tracking on K230 / locating and clearing radio interference sources' },
    href: '/works/steel-ball-2026',
    works: ['steel-ball-2026', 'cumcm-2026-b'],
  },
  {
    shot: 'tl-a',
    period: same('2026'),
    place: { zh: '服务外包创新创业大赛 · 西部区域赛三等奖', en: 'Service Outsourcing Innovation and Entrepreneurship Competition · Third Prize, Western Regional Round' },
    role: { zh: 'A14 学生学业风险预警 · 团队参赛', en: 'Problem A14, early warning for student academic risk · team entry' },
    href: '/works/student-risk',
    works: ['student-risk'],
  },
  {
    shot: 'tl-b',
    period: same('2026'),
    place: { zh: '边缘部署与研究', en: 'Edge deployment and research' },
    role: { zh: 'Jetson TensorRT · 无人机小目标检测 · CLIP 测试时适应', en: 'Jetson TensorRT · small-object detection for UAVs · CLIP test-time adaptation' },
    href: '/works/jetson-industrial',
    works: ['jetson-industrial', 'qpc-yolo26', 'clip-tta'],
  },
  {
    shot: 'tl-c',
    period: { zh: '2026 — 至今', en: '2026 — present' },
    place: { zh: 'AI 工具与桌面软件', en: 'AI tools and desktop software' },
    role: { zh: '用 AI 编程工具写每天在用的软件', en: 'Writing the software I use every day with AI coding tools' },
    href: '/works/orbitfiles',
    works: ['orbitfiles', 'sentry', 'deskdock'],
  },
]
