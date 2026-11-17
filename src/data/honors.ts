/**
 * 证书。图片在 public/images/honors/：<file>.webp 是 960px 缩略图，<file>.jpg 是校正并打码后的大图。
 * 他人姓名与证书编号已在图片里打码，这里不要再写进文字。
 * group：eng 工程竞赛（默认显示）；other 其他（点筛选才出现）。
 */
export type Honor = {
  date: string
  title: string
  titleEn: string
  level: '国家级' | '全国' | '省级' | '区域' | '校级' | '院级'
  prize: string
  prizeEn: string
  group: 'eng' | 'other'
  file: string
  /** 缩略图和大图的像素尺寸，防止加载时版面跳动 */
  thumb: [number, number]
  full: [number, number]
}

export const HONOR_LEVEL: Record<Honor['level'], string> = {
  国家级: 'National',
  全国: 'Nationwide',
  省级: 'Provincial',
  区域: 'Regional',
  校级: 'University-level',
  院级: 'School-level',
}

export const HONORS: Honor[] = [
  { date: '2025.05', title: '"创科升杯"电子设计竞赛暨电赛校内选拔', level: '校级', prize: '二等奖', group: 'eng', titleEn: '"Chuangkesheng Cup" Electronics Design Contest and University Selection for the National Contest', prizeEn: 'Second Prize', file: '2025-05_electronic-design_school_2nd', thumb: [960, 687], full: [1440, 1030] },
  { date: '2025.06', title: '中国机器人及人工智能大赛 · 目标射击', level: '省级', prize: '四川赛区二等奖', group: 'eng', titleEn: 'China Robot and Artificial Intelligence Competition (CRAIC) · Target Shooting', prizeEn: 'Second Prize, Sichuan Division', file: '2025-06_craic-shooting_sichuan_2nd', thumb: [960, 672], full: [1142, 799] },
  { date: '2025.06', title: '中国机器人及人工智能大赛 · 自主巡航', level: '省级', prize: '四川赛区二等奖', group: 'eng', titleEn: 'China Robot and Artificial Intelligence Competition (CRAIC) · Autonomous Cruise', prizeEn: 'Second Prize, Sichuan Division', file: '2025-06_craic-cruise_sichuan_2nd', thumb: [960, 677], full: [1463, 1031] },
  { date: '2025.08', title: '中国机器人及人工智能大赛 · 目标射击', level: '国家级', prize: '全国总决赛优秀奖', group: 'eng', titleEn: 'China Robot and Artificial Intelligence Competition (CRAIC) · Target Shooting', prizeEn: 'Merit Award, National Finals', file: '2025-08_craic-shooting_national_merit', thumb: [960, 627], full: [1233, 805] },
  { date: '2025.08', title: '中国机器人及人工智能大赛 · 自主巡航', level: '国家级', prize: '全国总决赛优秀奖', group: 'eng', titleEn: 'China Robot and Artificial Intelligence Competition (CRAIC) · Autonomous Cruise', prizeEn: 'Merit Award, National Finals', file: '2025-08_craic-cruise_national_merit', thumb: [960, 677], full: [1468, 1035] },
  { date: '2025.08', title: '全国大学生电子设计竞赛（四川赛区）', level: '省级', prize: '二等奖', group: 'eng', titleEn: 'National Undergraduate Electronics Design Contest (Sichuan Division)', prizeEn: 'Second Prize', file: '2025-08_nuedc-sichuan_2nd', thumb: [960, 639], full: [1660, 1105] },
  { date: '2025.09', title: '第六届大学生财经素养大赛', level: '全国', prize: '一等奖', group: 'other', titleEn: '6th College Student Financial Literacy Competition', prizeEn: 'First Prize', file: '2025-09_finance-literacy_1st', thumb: [960, 681], full: [1500, 1064] },
  { date: '2026.03', title: '第七届全国大学生组织管理能力大赛 · 初赛理论赛', level: '全国', prize: '一等奖', group: 'other', titleEn: '7th National College Student Organisation and Management Competition · Preliminary Theory Round', prizeEn: 'First Prize', file: '2026-03_org-management_1st', thumb: [960, 681], full: [1500, 1064] },
  { date: '2026.03', title: '第五届全国学生科学素质知识科普活动', level: '全国', prize: '大学生组一等奖', group: 'other', titleEn: '5th National Student Science Literacy Activity', prizeEn: 'First Prize, University Group', file: '2026-03_science-literacy_1st', thumb: [681, 960], full: [1500, 2114] },
  { date: '2026.06', title: '第十七届服务外包创新创业大赛 · 企业命题类', level: '区域', prize: '西部区域赛三等奖', group: 'eng', titleEn: '17th Service Outsourcing Innovation and Entrepreneurship Competition · Enterprise-Problem Track', prizeEn: 'Third Prize, Western Regional Round', file: '2026-06_service-outsourcing_west_3rd', thumb: [960, 678], full: [1080, 763] },
  { date: '2026.08', title: '四川省大学生电子设计竞赛 · 本科组', level: '省级', prize: '三等奖', group: 'eng', titleEn: 'Sichuan Provincial Undergraduate Electronics Design Contest · Undergraduate Group', prizeEn: 'Third Prize', file: '2026-08_nuedc-sichuan_3rd', thumb: [960, 634], full: [1680, 1110] },
  { date: '2026.10', title: 'AI 机器人创新协会 · 学院优秀社团', level: '院级', prize: '优秀社团', group: 'other', titleEn: 'AI Robotics Innovation Association · Outstanding Student Club of the School', prizeEn: 'Outstanding Club', file: '2026-10_ai-robot-club_outstanding', thumb: [960, 678], full: [1656, 1170] },
]
