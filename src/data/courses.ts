/** 部分课程成绩。来源：教务系统成绩单截图（2026-11-15 本人提供）。只列与方向相关的课程，不写任课教师和课程代码。 */
import type { Bi } from '@/i18n'

export const COURSES: { group: Bi; items: { title: string; en: string; credit: number; score: number; term: Bi }[] }[] = [
  { group: { zh: '通信与电子', en: 'Communication and Electronics' }, items: [
    { title: '计算机网络', en: 'Computer Networks', credit: 3, score: 99, term: { zh: '2025 秋', en: 'Autumn 2025' } },
    { title: '电子技术基础课程设计', en: 'Electronics Design Project', credit: 1, score: 94, term: { zh: '2026 春', en: 'Spring 2026' } },
    { title: '电路分析与电子线路（1）', en: 'Circuit Analysis & Electronics I', credit: 4, score: 91, term: { zh: '2025 春', en: 'Spring 2025' } },
    { title: '数字逻辑与系统设计', en: 'Digital Logic & System Design', credit: 4, score: 87, term: { zh: '2026 春', en: 'Spring 2026' } },
    { title: '信号与系统', en: 'Signals & Systems', credit: 4, score: 84, term: { zh: '2026 春', en: 'Spring 2026' } },
  ] },
  { group: { zh: '编程', en: 'Programming' }, items: [
    { title: '程序设计课程设计', en: 'Programming Project', credit: 1, score: 88, term: { zh: '2025 秋', en: 'Autumn 2025' } },
    { title: '面向对象程序设计', en: 'Object-Oriented Programming', credit: 3, score: 85, term: { zh: '2025 春', en: 'Spring 2025' } },
    { title: '计算机基础及高级语言程序设计', en: 'Intro to Computing & Programming', credit: 4, score: 84, term: { zh: '2024 秋', en: 'Autumn 2024' } },
  ] },
  { group: { zh: '数理基础', en: 'Mathematics and Physics' }, items: [
    { title: '大学物理（一）2', en: 'University Physics I-2', credit: 3.5, score: 96, term: { zh: '2025 秋', en: 'Autumn 2025' } },
    { title: '高等数学（1）', en: 'Advanced Mathematics I', credit: 4, score: 90, term: { zh: '2024 秋', en: 'Autumn 2024' } },
    { title: '高等数学（2）', en: 'Advanced Mathematics II', credit: 4, score: 90, term: { zh: '2025 春', en: 'Spring 2025' } },
  ] },
  { group: { zh: '实践与研究', en: 'Practice and Research' }, items: [
    { title: '科研方法导论', en: 'Research Methods', credit: 1, score: 93, term: { zh: '2026 春', en: 'Spring 2026' } },
    { title: '电装实习', en: 'Electronics Assembly Practice', credit: 1, score: 90, term: { zh: '2025 春', en: 'Spring 2025' } },
  ] },
]
