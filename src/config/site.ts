export const SITE = {
  name: 'VISCORE',
  owner: '刘烨德',
  ownerEn: 'Liu Yede',
  url: 'https://viscore.top',
  description:
    '刘烨德的个人站：四川师范大学通信工程本科，方向是计算机视觉、边缘 AI 部署、嵌入式与 ROS 机器人。项目复盘、研究记录、技术笔记和可以动手的通信实验。',
  locale: 'zh-CN',
  // 只放已确认可公开的联系方式。邮箱 / 电话默认不公开。
  links: [{ label: 'GitHub', href: 'https://github.com/liuyede447' }] as { label: string; href: string }[],
}

export const NAV = [
  { href: '/works', label: '作品', en: 'Works' },
  { href: '/research', label: '研究', en: 'Research' },
  { href: '/garden', label: '笔记', en: 'Garden' },
  { href: '/lab', label: '实验室', en: 'Lab' },
  { href: '/about', label: '关于', en: 'About' },
] as const

export const STATUS_LABEL = {
  completed: '已完成',
  'in-progress': '进行中',
  paused: '已暂停',
  historical: '历史项目',
  exploration: '研究探索',
} as const

export const TRACK_LABEL = {
  vision: '边缘视觉',
  embedded: '嵌入式',
  robotics: '机器人',
  software: '软件',
  modeling: '建模',
} as const
