import type { Domain } from '@/config/site'

type Capability = {
  domain: Domain
  claim: string
  flow: readonly [string, string, string]
  cases: readonly string[]
  evidence: { value: string; context: string }
  stack: readonly string[]
}

export const CAPABILITIES: Capability[] = [
  {
    domain: 'vision',
    stack: ['PyTorch', 'Ultralytics YOLO', 'TensorRT FP16', 'ONNX', 'OpenCV', 'C++', '海康 MVS SDK', 'Docker GPU'],
    claim: '在 Jetson 上把工业相机接到 TensorRT 推理，再把检测框还原到原图。我会拆开采集、预处理、推理和后处理看耗时，定位掉帧和坐标偏移发生在哪一步。',
    flow: ['Camera · 工业相机', 'Inference · TensorRT', 'Geometry · 坐标反算'],
    cases: ['jetson-industrial', 'qpc-yolo26'],
    evidence: { value: '7.9 ms', context: 'Jetson Orin NX Super · TensorRT FP16 纯引擎耗时' },
  },
  {
    domain: 'embedded',
    stack: ['K230 CanMV', 'MicroPython', 'YOLOv8 kmodel', '卡尔曼滤波', 'UART 协议', 'ESP32', 'STM32', 'RTSP'],
    claim: '在 K230 上实现图像采集、实时检测和串口通信。从 2025 年电赛的现场触屏调参，到 2026 年的钢球跟踪、拆粘包处理与无线视频回放。',
    flow: ['Capture · 板载采集', 'Tracking · 位置与速度', 'UART · 主控联调'],
    cases: ['steel-ball-2026', 'aim-k230'],
    evidence: { value: '省二 · 省三', context: '2025 电赛 E 题、2026 电赛 H 题 · 四川赛区' },
  },
  {
    domain: 'iot',
    stack: ['ArkTS', 'HarmonyOS', 'MQTT 3.1.1', 'EMQX', 'TLS 1.3', 'ECDH', 'SM4 / SM3', 'HUKS', 'ESP32 Arduino'],
    claim: '用 ArkTS 做智能家居设备页和交互原型，梳理从手机、EMQX 到 ESP32 的消息链路与密钥管理。项目推进到了 App 原型与交互，端到端加密联调尚未完成。',
    flow: ['App · ArkTS', 'Broker · MQTT', 'Device · ESP32'],
    cases: ['openhomeguard'],
    evidence: { value: '6 个页面', context: 'OpenHomeGuard 鸿蒙端 · 公开展示项目记录' },
  },
  {
    domain: 'robotics',
    stack: ['ROS1 Melodic', 'Ubuntu', 'Hector SLAM', 'move_base / DWA', 'ar_track_alvar', 'Bash', 'v4l2', 'NCRE 三级 Linux'],
    claim: '在 Ubuntu 上联调 ROS1 无人车，串起建图、导航、识题和语音。底盘指令经过独立安全节点，用 Bash 工具管理启动、应急停车和现场日志。',
    flow: ['Map · SLAM', 'Navigate · move_base', 'Guard · 底盘安全'],
    cases: ['dual-rover', 'ros-shooter'],
    evidence: { value: '171.4 s', context: '双车巡航项目 · 主车一次完整实车自测' },
  },
  {
    domain: 'ai',
    stack: ['PyTorch', 'Hugging Face', 'LoRA / SFT', 'CLIP / SigLIP', 'XGBoost', 'SHAP', 'A100 / CUDA'],
    claim: '用 PyTorch 做检测和视觉模型实验，也在 A100 上用自己的小说章节做 LoRA 微调。按章节隔离数据，用控制组拆清实验差异，再决定后续路线。',
    flow: ['Data · 隔离评测', 'Train · PyTorch / LoRA', 'Evaluate · 对照与消融'],
    cases: ['clip-tta', 'novel-lora'],
    evidence: { value: '11.28 pp', context: 'CLIP TTA · ImageNet-V2 两种缓存读写口径的差值' },
  },
  {
    domain: 'software',
    stack: ['Claude Code', 'MCP', 'Python / FastAPI', 'Vue 3', 'Rust + Tauri', 'C# / WinForms', 'SQLite'],
    claim: '用 Claude Code 这类 AI 编程工具把想法做成每天在用的软件：Windows Dock、多账号启动器、RAG 知识库、可撤销的文件整理器。模型负责提速，校验、测试和回滚由我来设计。',
    flow: ['Plan · 工具与任务', 'Build · C# / Python / Rust', 'Verify · 校验与回滚'],
    cases: ['deskdock', 'sentry'],
    evidence: { value: '约 25 → 14 s', context: 'Sentry · 本机 14 项启动检查的前后自测' },
  },
  {
    domain: 'modeling',
    stack: ['Python', '集合估计', '分支定界', '蒙特卡洛', 'bootstrap', 'pytest', 'LaTeX'],
    claim: '把有观测误差的测向问题写成可验证的集合估计模型，用分支定界给出数值界，并用配对仿真衡量策略改动带来的收益。',
    flow: ['Formulate · 集合估计', 'Solve · 分支定界', 'Validate · 配对仿真'],
    cases: ['cumcm-2026-b', 'student-risk'],
    evidence: { value: '6 / 6 局', context: '数模 B 题 · 赛题平台正式仿真测试全部清除' },
  },
]
