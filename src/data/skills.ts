/** 能力清单。每一组都链接到能证明它的作品，不做百分比进度条。 */
export const SKILLS: { group: string; items: string[]; evidence: string[] }[] = [
  { group: '边缘部署', items: ['TensorRT FP16', 'C++', 'CUDA 环境', 'ONNX', 'Docker GPU', '海康 MVS SDK'], evidence: ['jetson-industrial', 'qpc-yolo26'] },
  { group: '视觉与学习', items: ['PyTorch', 'Ultralytics YOLO', 'OpenCV', 'mAP / PR 评估', '双目标定'], evidence: ['qpc-yolo26', 'tinylens', 'o2o-audit'] },
  { group: '嵌入式', items: ['K230 CanMV', 'MicroPython', 'STM32', 'ESP32', 'UART 协议设计', 'Verilog', 'PCB'], evidence: ['aim-k230', 'steel-ball-2026'] },
  { group: '机器人', items: ['ROS1', '激光雷达 SLAM', 'DWA', 'AprilTag', 'TCP 多机通信'], evidence: ['dual-rover'] },
  { group: '软件与数据', items: ['Python / FastAPI / Flask', 'TypeScript', 'Vue 3 / React', 'Rust + Tauri', 'SQLite', 'XGBoost / SHAP'], evidence: ['orbitfiles', 'knowflow', 'student-risk'] },
]
