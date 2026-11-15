/**
 * 经历与荣誉。verified=false 的条目不渲染，等本人确认后再改为 true。
 * 冲突项的说明只写在注释里，不出现在页面上。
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
  { date: '2026.09', title: '全国大学生数学建模竞赛 B 题提交', detail: '无线电干扰源定位与清除，正式测试 6 局全部清除', kind: 'milestone', href: '/works/cumcm-2026-b', verified: true },
  { date: '在任', title: 'AI 机器人创新协会 · 副会长', detail: '组织 YOLO 训练、K230 视觉教学和寻迹小车活动', kind: 'role', verified: true },
  { date: '校级', title: '校级三等奖学金 × 3', kind: 'award', level: '校级', verified: true },
  { date: '校级', title: '优秀团干部', kind: 'award', level: '校级', verified: true },
  { date: '证书', title: '全国计算机等级考试三级（Linux）', kind: 'certificate', verified: true },

  // —— 待确认：来源之间有冲突或缺证书，暂不公开 ——
  // 数模 B 题获奖：简历写省三，备忘写"等待成绩"
  { date: '2026', title: '全国大学生数学建模竞赛 · 获奖', kind: 'award', verified: false },
  // 服务外包 A14：仅简历脚本写西部赛区三等奖
  { date: '2026', title: '服务外包创新创业大赛 A14 · 获奖', kind: 'award', verified: false },
  // 机器人及人工智能大赛：优秀奖 ×2 / 省二 ×2 vs 国家二等奖，需按证书统一
  { date: '2025', title: '中国机器人及人工智能大赛 · 获奖', kind: 'award', verified: false },
]

export const visibleTimeline = () => TIMELINE.filter((t) => t.verified)
