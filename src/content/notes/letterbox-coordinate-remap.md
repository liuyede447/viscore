---
title: letterbox 坐标反算：框为什么会偏
description: 模型看到的是 640 × 640 的灰边图，相机给的是 1440 × 1080。先减 padding 再除缩放比，顺序反了或漏一步，框就整体偏。
topic: 边缘部署
tags: [TensorRT, YOLO, C++, 坐标变换]
created: 2026-05-07
updated: 2026-11-15
related: [jetson-latency-budget]
---

## 一条式子

letterbox 先等比缩放，再在短边两侧补灰边。缩放比取两个方向中较小的那个：

$$
s = \min\left(\frac{W_\text{in}}{W_\text{src}},\ \frac{H_\text{in}}{H_\text{src}}\right)
$$

1440 × 1080 进 640 × 640 时，$s = 0.4444$，缩放后是 640 × 480。左右不补，上下各补 $(640 - 480)/2 = 80$ 像素，填充值 114。

反算回原图只有一条式子：

$$
x_\text{src} = \frac{x_\text{model} - p_x}{s}
$$

**先减 padding，再除 scale。** 反算完把坐标夹到 $[0, W-1]$ 和 $[0, H-1]$，再丢掉宽或高不为正的框。

想直观看一下，可以去实验室拖动[这个交互版本](/lab/letterbox)。

## C++ 写法

```cpp
// Jetson Orin NX Super · JetPack 6.2 · TensorRT 10.3 · OpenCV 4.8
Letterbox letterbox(const cv::Mat& source, int input_w, int input_h) {
  const float scale = std::min(static_cast<float>(input_w) / source.cols,
                               static_cast<float>(input_h) / source.rows);
  const int resized_w = std::round(source.cols * scale);
  const int resized_h = std::round(source.rows * scale);
  const int left = (input_w - resized_w) / 2;
  const int top = (input_h - resized_h) / 2;
  cv::Mat resized, output(input_h, input_w, CV_8UC3, cv::Scalar(114, 114, 114));
  cv::resize(source, resized, cv::Size(resized_w, resized_h));
  resized.copyTo(output(cv::Rect(left, top, resized_w, resized_h)));
  return {output, scale, static_cast<float>(left), static_cast<float>(top)};
}
```

## 第二个坑：输出张量的排布

YOLOv8 的输出是 `[1, 5, 8400]`，**按通道排**：前四个通道是 cx、cy、w、h，第五个是置信度。第 i 个候选的置信度在 `output[4 * N + i]`，不是 `output[i * 5 + 4]`。

```cpp
const float score = output[4 * candidates + i];
if (score < conf_threshold) continue;
const float cx = output[i];
const float cy = output[candidates + i];
const float w  = output[2 * candidates + i];
const float h  = output[3 * candidates + i];
const int x1 = std::max(0, static_cast<int>((cx - w / 2.0F - lb.pad_x) / lb.scale));
const int y1 = std::max(0, static_cast<int>((cy - h / 2.0F - lb.pad_y) / lb.scale));
```

排布读错时，现象也是"框乱飞"，所以和 padding 问题很容易混在一起。

## 偏移时先查这几处

| 现象 | 先查 |
|---|---|
| 框整体往一个方向平移 | padding 没减，或减的是另一个轴的 padding |
| 框大小不对，越靠边偏得越多 | 没除 scale，或宽高各用了一个 scale |
| 框位置完全随机 | 输出张量排布读反了 |
| 上下偏、左右正常 | 相机是 4:3，只有上下有灰边，`pad_y` 被当成 0 |
| 窗口里偏、保存的图不偏 | 画框用了原图坐标，但窗口显示的是缩放后的图 |

这张表是按代码结构整理的排查顺序，不是某一次故障的定量复盘。
