// 由 scripts/make-work-media.py 生成，不要手改。图注只写画面里看得见的内容。
export type MediaItem = { src: string; role: 'cover' | 'shot' | 'small'; width: number; height: number; zh: string; en: string }
export const WORK_MEDIA: Record<string, MediaItem[]> = {
  'aim-k230': [
    { src: '/images/works/aim-k230/cover.webp', role: 'cover', width: 1600, height: 1000, zh: 'K230 板端矩形靶识别，右侧为触屏调参', en: 'On-device shape detection with touch tuning' },
    { src: '/images/works/aim-k230/01.webp', role: 'shot', width: 1426, height: 922, zh: '板端触屏菜单：形状识别、YOLO 识别、巡线导航等 12 个入口', en: 'Touch menu on the board with 12 entries' },
  ],
  'steel-ball-2026': [
    { src: '/images/works/steel-ball-2026/cover.webp', role: 'cover', width: 1600, height: 1000, zh: '板端 YOLO 同时框出三颗钢球，画面上置信度均为 0.886', en: 'Three steel balls detected on the board, each labelled 0.886' },
    { src: '/images/works/steel-ball-2026/01.webp', role: 'shot', width: 1259, height: 832, zh: 'K230 触屏调参界面：YOLOv8 输入 320×320，CONF 0.70，NMS 0.15', en: 'Touch tuning UI on the K230' },
    { src: '/images/works/steel-ball-2026/02.webp', role: 'small', width: 927, height: 609, zh: '调试画面：左上叠加 PE、VE、LD 等读数，右侧是 CONF 与 PICK X 按钮', en: 'Debug view with the overlay readouts at top left' },
  ],
  'ros-shooter': [
    { src: '/images/works/ros-shooter/cover.webp', role: 'cover', width: 1600, height: 1000, zh: 'RViz：左侧激光雷达点云，右侧相机画面里标出靶标 ID', en: 'Lidar scan and camera view with target IDs in RViz' },
    { src: '/images/works/ros-shooter/01.webp', role: 'shot', width: 863, height: 959, zh: '旋转靶上的 AR 标签被逐个识别并标号', en: 'AR markers on the rotating target, each with its ID' },
    { src: '/images/works/ros-shooter/02.webp', role: 'small', width: 698, height: 545, zh: '三个靶位上的 AR 标签：ID 6、7、8', en: 'Three targets, IDs 6, 7 and 8' },
  ],
  'dual-rover': [
    { src: '/images/works/dual-rover/cover.webp', role: 'cover', width: 1600, height: 1000, zh: 'RViz 里的二维栅格地图，青色方块是小车位姿', en: '2D occupancy map in RViz with the rover pose' },
    { src: '/images/works/dual-rover/01.webp', role: 'shot', width: 1600, height: 1048, zh: '车载相机画面与 SLAM 地图，地图上方是当前位姿读数', en: 'Onboard camera and the SLAM map with the live pose readout' },
    { src: '/images/works/dual-rover/02.webp', role: 'shot', width: 1305, height: 858, zh: '车载相机视角下的题板', en: 'The question board through the onboard camera' },
  ],
  'openhomeguard': [
    { src: '/images/works/openhomeguard/cover.webp', role: 'cover', width: 1600, height: 1000, zh: '3D 打印的户型沙盘，各房间装有传感器和执行器；左上是 OLED 状态屏', en: '3D-printed house model with sensors; OLED status at top left' },
    { src: '/images/works/openhomeguard/01.webp', role: 'shot', width: 579, height: 1132, zh: '鸿蒙模拟器里的 App 首页：场景模式与智能空间', en: 'App home screen in the HarmonyOS simulator' },
  ],
  'jetson-industrial': [
    { src: '/images/works/jetson-industrial/cover.webp', role: 'cover', width: 1600, height: 1000, zh: 'C++ 视觉程序的边缘调试窗口（Native Canny）', en: 'Edge-debug window of the C++ vision program' },
  ],
  'deskdock': [
    { src: '/images/works/deskdock/cover.webp', role: 'cover', width: 1600, height: 1000, zh: 'DeskDock 启动台：左侧按类型分类，当前选中"程序"一栏', en: 'The DeskDock launcher with its category sidebar' },
  ],
  'knowflow': [
    { src: '/images/works/knowflow/cover.webp', role: 'cover', width: 1600, height: 1000, zh: '文档与关键词构成的知识图谱', en: 'Knowledge graph of documents and keywords' },
  ],
  'novel-lora': [
    { src: '/images/works/novel-lora/cover.webp', role: 'cover', width: 1600, height: 1000, zh: '「重新生成本章」面板：目标章节、大纲与改进方向', en: 'The regenerate-chapter panel' },
  ],
  'student-risk': [
    { src: '/images/works/student-risk/cover.webp', role: 'cover', width: 1600, height: 1000, zh: '仪表盘顶部的五项汇总与风险演化 Sankey 图', en: 'Dashboard summary cards and the risk-flow Sankey' },
    { src: '/images/works/student-risk/01.webp', role: 'shot', width: 1309, height: 832, zh: '风险贡献度（SHAP Top），排第一的是不及格次数', en: 'SHAP feature contributions; failed-course count ranks first' },
    { src: '/images/works/student-risk/02.webp', role: 'shot', width: 1337, height: 777, zh: '多维行为相关性矩阵', en: 'Correlation matrix of behaviour features' },
  ],
}
