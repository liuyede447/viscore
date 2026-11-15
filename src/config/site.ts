export const SITE = {
  name: 'VISCORE',
  owner: '刘烨德',
  ownerEn: 'Liu Yede',
  url: 'https://viscore.top',
  description:
    '刘烨德的工程作品集：计算机视觉、嵌入式与物联网、ROS / Linux、深度学习、Agent 开发与数学建模。按能力浏览项目、实测结果和技术复盘。',
  locale: 'zh-CN',
  links: [
    { label: 'GitHub', href: 'https://github.com/liuyede447' },
    { label: 'ORCID', href: 'https://orcid.org/0009-0004-1760-860X' },
    { label: '邮箱', href: 'mailto:liuyede0718@gmail.com' },
  ],
  resume: '/resume/liu-yede.pdf',
  portrait: '/images/liu-yede.webp',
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

export const DOMAIN_LABEL = {
  vision: { zh: '视觉与部署', en: 'Vision' },
  embedded: { zh: '嵌入式', en: 'Embedded' },
  iot: { zh: '物联网', en: 'IoT' },
  robotics: { zh: 'ROS · Linux', en: 'Robotics' },
  ai: { zh: '深度学习', en: 'Deep Learning' },
  software: { zh: 'AI 应用与 Agent', en: 'AI & Agents' },
  modeling: { zh: '数学建模', en: 'Modeling' },
} as const
export type Domain = keyof typeof DOMAIN_LABEL
