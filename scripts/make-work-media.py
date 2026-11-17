"""把 site-media/projects 里的原图裁剪、加展示框，导出到 public/images/works/<slug>/，
并生成 src/data/work-media.ts（尺寸和图注）。原图在仓库外，不进仓库。

用法：python scripts/make-work-media.py [site-media 目录，默认 ../site-media]

每一项：(slug, 原文件名, 角色, 裁剪, 中文图注, 英文图注)
  角色：cover（封面，16:10）/ shot（详情，保持比例）/ small（详情小图）
  裁剪：(左, 上, 右, 下) 百分比；或一个函数，接收原图返回处理后的图
图注只写画面里看得见的内容，数字照抄画面。
"""
import os
import sys

from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, '..', 'site-media'), 'projects')
OUT = os.path.join(ROOT, 'public', 'images', 'works')

# 展品框：鼠尾草绿到米色
SAGE, BEIGE = (150, 174, 146), (226, 216, 194)


def pct(im, box):
    l, t, r, b = box
    return im.crop((round(im.width * l / 100), round(im.height * t / 100), round(im.width * r / 100), round(im.height * b / 100)))


def rover_camera_and_map(im):
    """只留左上相机画面和右侧地图：把 Displays / Views 面板所在的区域涂成 RViz 的底色。"""
    out = pct(im, (0.8, 13.6, 99, 95.2)).copy()
    bg = im.getpixel((round(im.width * 0.39), round(im.height * 0.5)))
    d = ImageDraw.Draw(out)
    d.rectangle([0, round(out.height * 0.275), round(out.width * 0.372), out.height], fill=bg)
    d.rectangle([0, 0, round(out.width * 0.372), round(out.height * 0.045)], fill=bg)
    return out


def cover_up(im, box, colour=None):
    """把一块区域涂成它旁边的底色（box 是原图百分比）。colour 不给就取区域左上角外侧一点的像素。"""
    l, t, r, b = (round(im.width * box[0] / 100), round(im.height * box[1] / 100), round(im.width * box[2] / 100), round(im.height * box[3] / 100))
    im = im.copy()
    ImageDraw.Draw(im).rectangle([l, t, r, b], fill=colour or im.getpixel((l + 2, max(0, t - 3))))
    return im


def house_model(im):
    """沙盘和 OLED；OLED 第一行是设备的 IP，涂掉。"""
    return pct(cover_up(im, (0.9, 9.6, 11.2, 12.3), im.getpixel((round(im.width * 0.13), round(im.height * 0.11)))), (0, 3.6, 67.4, 84))


def dock_bar(im):
    """Dock 条和托盘面板；面板里有一个与项目无关的第三方软件图标，涂成面板底色。"""
    return pct(cover_up(im, (51.2, 46.8, 54.9, 53.6), im.getpixel((round(im.width * 0.5), round(im.height * 0.45)))), (0, 42.6, 100, 97))


def launcher(im):
    """启动台面板的前三行（原图 2439×1513）。第二行两端各有一个与项目无关的第三方软件，
    按行取格子外侧的像素涂掉；第四行往下和底部 Dock 条不要。"""
    im = im.copy()
    px = im.load()
    for x0, x1, ref in ((632, 815, 626),):
        for y in range(352, 505):
            c = px[ref, y]
            for x in range(x0, x1):
                px[x, y] = c
    return im.crop((313, 50, 1578, 708))  # 只留左边五列，画面在封面里够大


def risk_cards_and_sankey(im):
    """只留顶部五个数字卡片和右侧 Sankey，上下拼成一张。"""
    cards = pct(im, (5.8, 18.5, 93.4, 37))
    sankey = pct(im, (50, 42.5, 93.4, 99))
    w = 1500
    cards = cards.resize((w, round(cards.height * w / cards.width)), Image.LANCZOS)
    sankey = sankey.resize((w, round(sankey.height * w / sankey.width)), Image.LANCZOS)
    out = Image.new('RGB', (w, cards.height + sankey.height + 18), (253, 250, 242))
    out.paste(cards, (0, 0))
    out.paste(sankey, (0, cards.height + 18))
    return out


ITEMS = [
    ('aim-k230', 'aim-k230__01-rect-target-touch-ui', 'cover', (0, 1, 100, 98.6),
     'K230 板端矩形靶识别，右侧为触屏调参', 'On-device shape detection with touch tuning'),
    ('aim-k230', 'aim-k230__02-k230-vision-platform-menu', 'shot', (4.6, 7.6, 93.4, 91.4),
     '板端触屏菜单：形状识别、YOLO 识别、巡线导航等 12 个入口', 'Touch menu on the board with 12 entries'),
    ('steel-ball-2026', 'steel-ball-2026__01-yolo-multi-ball', 'cover', (0, 24.6, 100, 95.6),
     '板端 YOLO 同时框出三颗钢球，画面上置信度均为 0.886', 'Three steel balls detected on the board, each labelled 0.886'),
    ('steel-ball-2026', 'steel-ball-2026__02-k230-yolo-touch-ui', 'shot', (0, 0, 97.6, 94.6),
     'K230 触屏调参界面：YOLOv8 输入 320×320，CONF 0.70，NMS 0.15', 'Touch tuning UI on the K230'),
    ('steel-ball-2026', 'steel-ball-2026__03-rtsp-pc-hud', 'small', (6, 10.6, 97, 93.4),
     '调试画面：左上叠加 PE、VE、LD 等读数，右侧是 CONF 与 PICK X 按钮', 'Debug view with the overlay readouts at top left'),
    ('ros-shooter', 'ros-shooter__01-rviz-lidar-and-camera', 'cover', (1.6, 11, 97.8, 91),
     'RViz：左侧激光雷达点云，右侧相机画面里标出靶标 ID', 'Lidar scan and camera view with target IDs in RViz'),
    ('ros-shooter', 'ros-shooter__03-rotating-target-ar', 'shot', None,
     '旋转靶上的 AR 标签被逐个识别并标号', 'AR markers on the rotating target, each with its ID'),
    ('ros-shooter', 'ros-shooter__02-ar-markers-lock', 'small', None,
     '三个靶位上的 AR 标签：ID 6、7、8', 'Three targets, IDs 6, 7 and 8'),
    ('dual-rover', 'dual-rover__02-rviz-slam-2d-map', 'cover', None,
     'RViz 里的二维栅格地图，青色方块是小车位姿', '2D occupancy map in RViz with the rover pose'),
    ('dual-rover', 'dual-rover__01-rviz-slam-and-camera', 'shot', rover_camera_and_map,
     '车载相机画面与 SLAM 地图，地图上方是当前位姿读数', 'Onboard camera and the SLAM map with the live pose readout'),
    ('dual-rover', 'dual-rover__03-board-math-ocr-view', 'shot', None,
     '车载相机视角下的题板', 'The question board through the onboard camera'),
    ('openhomeguard', 'openhomeguard__02-3d-printed-house-esp32', 'cover', house_model,
     '3D 打印的户型沙盘，各房间装有传感器和执行器；左上是 OLED 状态屏', '3D-printed house model with sensors; OLED status at top left'),
    ('openhomeguard', 'openhomeguard__01-harmonyos-app-simulator', 'shot', (37.6, 17.6, 57.5, 87.4),
     '鸿蒙模拟器里的 App 首页：场景模式与智能空间', 'App home screen in the HarmonyOS simulator'),
    ('jetson-industrial', 'jetson-industrial__01-hikrobot-cpp-vision', 'cover', (59.2, 34.6, 95.4, 90),
     'C++ 视觉程序的边缘调试窗口（Native Canny）', 'Edge-debug window of the C++ vision program'),
    ('deskdock', 'deskdock__03-launcher', 'cover', launcher,
     'DeskDock 启动台：左侧按类型分类，当前选中"程序"一栏', 'The DeskDock launcher with its category sidebar'),
    ('knowflow', 'knowflow__02-knowledge-graph', 'cover', None,
     '文档与关键词构成的知识图谱', 'Knowledge graph of documents and keywords'),
    ('novel-lora', 'novel-lora__01-chapter-agent-ui', 'cover', (0.4, 2.6, 98.4, 98),
     '「重新生成本章」面板：目标章节、大纲与改进方向', 'The regenerate-chapter panel'),
    ('student-risk', 'student-risk__01-behavior-dashboard', 'cover', risk_cards_and_sankey,
     '仪表盘顶部的五项汇总与风险演化 Sankey 图', 'Dashboard summary cards and the risk-flow Sankey'),
    ('student-risk', 'student-risk__02-shap-feature-importance', 'shot', None,
     '风险贡献度（SHAP Top），排第一的是不及格次数', 'SHAP feature contributions; failed-course count ranks first'),
    ('student-risk', 'student-risk__03-correlation-matrix', 'shot', None,
     '多维行为相关性矩阵', 'Correlation matrix of behaviour features'),
]


def gradient(w, h):
    g = Image.linear_gradient('L').resize((w, h))
    return Image.composite(Image.new('RGB', (w, h), BEIGE), Image.new('RGB', (w, h), SAGE), g)


def frame(shot, canvas=None):
    """canvas=(w,h) 时把截图放进固定画布（封面）；否则画布跟着截图走，四周留 7%。"""
    if canvas:
        cw, ch = canvas
        box = (cw * 0.86, ch * 0.84)
        k = min(box[0] / shot.width, box[1] / shot.height)
    else:
        k = min(1, 1600 * 0.86 / shot.width)
        cw, ch = round(shot.width * k / 0.86), round(shot.height * k + shot.width * k / 0.86 * 0.14)
    shot = shot.resize((max(1, round(shot.width * k)), max(1, round(shot.height * k))), Image.LANCZOS)
    r = max(6, round(cw * 0.0065))
    mask = Image.new('L', shot.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, shot.width - 1, shot.height - 1], r, fill=255)
    x, y = (cw - shot.width) // 2, (ch - shot.height) // 2
    out = gradient(cw, ch)
    shadow = Image.new('L', (cw, ch), 0)
    off = round(cw * 0.012)
    ImageDraw.Draw(shadow).rounded_rectangle([x, y + off, x + shot.width, y + shot.height + off], r, fill=120)
    shadow = shadow.filter(ImageFilter.GaussianBlur(cw * 0.018))
    out = Image.composite(Image.new('RGB', (cw, ch), (38, 46, 38)), out, shadow)
    out.paste(shot, (x, y), mask)
    return out


def main():
    manifest = {}
    count = {}
    for slug, name, role, crop, zh, en in ITEMS:
        im = Image.open(os.path.join(SRC, name + '.png')).convert('RGB')
        im = crop(im) if callable(crop) else pct(im, crop) if crop else im
        os.makedirs(os.path.join(OUT, slug), exist_ok=True)
        if role == 'cover':
            out, fn = frame(im, (1600, 1000)), 'cover.webp'
        else:
            count[slug] = count.get(slug, 0) + 1
            out, fn = frame(im), f'{count[slug]:02d}.webp'
        out.save(os.path.join(OUT, slug, fn), 'WEBP', quality=80, method=6)
        manifest.setdefault(slug, []).append((fn, role, out.width, out.height, zh, en))
        print(f'{slug}/{fn}', out.size, os.path.getsize(os.path.join(OUT, slug, fn)) // 1024, 'KB')

    lines = [
        '// 由 scripts/make-work-media.py 生成，不要手改。图注只写画面里看得见的内容。',
        "export type MediaItem = { src: string; role: 'cover' | 'shot' | 'small'; width: number; height: number; zh: string; en: string }",
        'export const WORK_MEDIA: Record<string, MediaItem[]> = {',
    ]
    for slug, items in manifest.items():
        lines.append(f"  '{slug}': [")
        for fn, role, w, h, zh, en in items:
            q = lambda t: t.replace('\\', '\\\\').replace("'", "\\'")
            lines.append(f"    {{ src: '/images/works/{slug}/{fn}', role: '{role}', width: {w}, height: {h}, zh: '{q(zh)}', en: '{q(en)}' }},")
        lines.append('  ],')
    lines.append('}')
    with open(os.path.join(ROOT, 'src', 'data', 'work-media.ts'), 'w', encoding='utf-8', newline='\n') as f:
        f.write('\n'.join(lines) + '\n')


main()
