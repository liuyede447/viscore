import type { Bi } from '@/i18n'

/**
 * 经历与荣誉。verified=false 的条目不渲染。
 * 奖项名称和等级以证书为准（见 src/data/honors.ts）。
 */
export type TimelineKind = 'education' | 'award' | 'role' | 'certificate' | 'milestone'
export const LEVEL = {
  national: { zh: '国家级', en: 'National' },
  provincial: { zh: '省级', en: 'Provincial' },
  regional: { zh: '区域', en: 'Regional' },
  university: { zh: '校级', en: 'University-level' },
} satisfies Record<string, Bi>

export type TimelineItem = {
  date: Bi
  title: Bi
  detail?: Bi
  kind: TimelineKind
  level?: keyof typeof LEVEL
  href?: string
  verified: boolean
}

const same = (s: string): Bi => ({ zh: s, en: s })

export const TIMELINE: TimelineItem[] = [
  {
    date: same('2024.09'),
    title: { zh: '进入四川师范大学', en: 'Entered Sichuan Normal University' },
    detail: { zh: '物理与电子工程学院 · 通信工程本科（2024.09 – 2028.06）', en: 'College of Physics and Electronic Engineering · Communication Engineering undergraduate (Sep 2024 – Jun 2028)' },
    kind: 'education',
    verified: true,
  },
  {
    date: same('2025.06'),
    title: { zh: '中国机器人及人工智能大赛 · 目标射击 · 四川赛区二等奖', en: 'China Robot and Artificial Intelligence Competition (CRAIC) · Target Shooting · Second Prize, Sichuan Division' },
    detail: { zh: '机器人任务挑战赛，ROS 无人车', en: 'Robot Task Challenge, ROS rover' },
    kind: 'award',
    level: 'provincial',
    href: '/works/ros-shooter',
    verified: true,
  },
  {
    date: same('2025.06'),
    title: { zh: '中国机器人及人工智能大赛 · 自主巡航 · 四川赛区二等奖', en: 'China Robot and Artificial Intelligence Competition (CRAIC) · Autonomous Cruise · Second Prize, Sichuan Division' },
    detail: { zh: '机器人任务挑战赛，ROS 无人车', en: 'Robot Task Challenge, ROS rover' },
    kind: 'award',
    level: 'provincial',
    href: '/works/dual-rover',
    verified: true,
  },
  {
    date: same('2025.08'),
    title: { zh: '中国机器人及人工智能大赛 · 目标射击 · 全国总决赛优秀奖', en: 'China Robot and Artificial Intelligence Competition (CRAIC) · Target Shooting · Merit Award, National Finals' },
    kind: 'award',
    level: 'national',
    href: '/works/ros-shooter',
    verified: true,
  },
  {
    date: same('2025.08'),
    title: { zh: '中国机器人及人工智能大赛 · 自主巡航 · 全国总决赛优秀奖', en: 'China Robot and Artificial Intelligence Competition (CRAIC) · Autonomous Cruise · Merit Award, National Finals' },
    kind: 'award',
    level: 'national',
    href: '/works/dual-rover',
    verified: true,
  },
  {
    date: same('2025.08'),
    title: { zh: '全国大学生电子设计竞赛（四川赛区）· 二等奖', en: 'National Undergraduate Electronics Design Contest (Sichuan Division) · Second Prize' },
    detail: { zh: 'E 题 简易瞄准装置，负责视觉与核心控制', en: 'Problem E, Simple Aiming Device; responsible for vision and core control' },
    kind: 'award',
    level: 'provincial',
    href: '/works/aim-k230',
    verified: true,
  },
  {
    date: same('2026.06'),
    title: { zh: '中国大学生服务外包创新创业大赛 · 西部区域赛三等奖', en: 'China Collegiate Service Outsourcing Innovation and Entrepreneurship Competition · Third Prize, Western Regional Round' },
    detail: { zh: 'A14 学生学业风险预警（企业命题类）', en: 'Problem A14, early warning for student academic risk (enterprise-problem track)' },
    kind: 'award',
    level: 'regional',
    href: '/works/student-risk',
    verified: true,
  },
  {
    date: same('2026.08'),
    title: { zh: '四川省大学生电子设计竞赛（本科组）· 三等奖', en: 'Sichuan Provincial Undergraduate Electronics Design Contest (Undergraduate Group) · Third Prize' },
    detail: { zh: 'H 题 钢球位置视觉检测', en: 'Problem H, steel-ball position tracking' },
    kind: 'award',
    level: 'provincial',
    href: '/works/steel-ball-2026',
    verified: true,
  },
  {
    date: same('2026'),
    title: { zh: '全国大学生数学建模竞赛 · 四川省三等奖', en: 'China Undergraduate Mathematical Contest in Modeling (CUMCM) · Third Prize, Sichuan Province' },
    detail: { zh: 'B 题 无线电干扰源定位与清除，正式测试 6 局全部清除', en: 'Problem B, locating and clearing radio interference sources; all 6 official rounds fully cleared' },
    kind: 'award',
    level: 'provincial',
    href: '/works/cumcm-2026-b',
    verified: true,
  },
  {
    date: { zh: '在任', en: 'Current' },
    title: { zh: 'AI 机器人创新协会 · 副会长', en: 'AI Robotics Innovation Association · Vice President' },
    detail: { zh: '组织 YOLO 训练、K230 视觉教学和寻迹小车活动', en: 'Organises YOLO training, K230 vision teaching and line-following car activities' },
    kind: 'role',
    verified: true,
  },
  { date: { zh: '校级', en: 'University' }, title: { zh: '校级三等奖学金 × 3', en: 'University Third-Class Scholarship × 3' }, kind: 'award', level: 'university', verified: true },
  { date: { zh: '校级', en: 'University' }, title: { zh: '优秀团干部', en: 'Outstanding Youth League Cadre' }, kind: 'award', level: 'university', verified: true },
  { date: { zh: '证书', en: 'Certificate' }, title: { zh: 'NCRE 三级（Linux 应用与开发技术）', en: 'NCRE Level 3 (Linux Application and Development)' }, kind: 'certificate', verified: true },
]

export const visibleTimeline = () => TIMELINE.filter((t) => t.verified)
