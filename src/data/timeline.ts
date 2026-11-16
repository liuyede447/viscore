/**
 * 经历与荣誉。verified=false 的条目不渲染。
 * 2026-11-15 本人确认了数模、服务外包、机器人大赛三项奖项。
 */
export type TimelineKind = 'education' | 'award' | 'role' | 'certificate' | 'milestone'

export type TimelineItem = {
  date: string
  title: string
  detail?: string
  kind: TimelineKind
  level?: '国家级' | '省级' | '校级'
  href?: string
  verified: boolean
}

export const TIMELINE: TimelineItem[] = [
  { date: '2024.09', title: '进入四川师范大学', detail: '物理与电子工程学院 · 通信工程本科（2024.09 – 2028.06）', kind: 'education', verified: true },
  { date: '2025', title: '全国大学生电子设计竞赛 · 四川省二等奖', detail: 'E 题 简易瞄准装置，负责视觉与核心控制', kind: 'award', level: '省级', href: '/works/aim-k230', verified: true },
  { date: '2026', title: '全国大学生电子设计竞赛 · 四川省三等奖', detail: 'H 题 钢球位置视觉检测', kind: 'award', level: '省级', href: '/works/steel-ball-2026', verified: true },
  { date: '2026', title: '全国大学生数学建模竞赛 · 四川省三等奖', detail: 'B 题 无线电干扰源定位与清除，正式测试 6 局全部清除', kind: 'award', level: '省级', href: '/works/cumcm-2026-b', verified: true },
  { date: '2026', title: '中国大学生服务外包创新创业大赛 · 西部赛区三等奖', detail: 'A14 学生学业风险预警', kind: 'award', level: '省级', href: '/works/student-risk', verified: true },
  { date: '赛事', title: '中国机器人及人工智能大赛 · 全国总决赛优秀奖 ×2、省级二等奖 ×2', detail: '无人车相关赛项，奖项按赛事汇总', kind: 'award', level: '国家级', href: '/works/ros-shooter', verified: true },
  { date: '在任', title: 'AI 机器人创新协会 · 副会长', detail: '组织 YOLO 训练、K230 视觉教学和寻迹小车活动', kind: 'role', verified: true },
  { date: '校级', title: '校级三等奖学金 × 3', kind: 'award', level: '校级', verified: true },
  { date: '校级', title: '优秀团干部', kind: 'award', level: '校级', verified: true },
  { date: '证书', title: '全国计算机等级考试三级（Linux）', kind: 'certificate', verified: true },
]

export const visibleTimeline = () => TIMELINE.filter((t) => t.verified)
