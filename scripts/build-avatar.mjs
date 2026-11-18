// 从原始模型产出两档网页模型。用法：
//   npm run model:build -- <原始模型.glb>
// 原始模型不进 git；产物写到 public/models/。
// 如果模型带骨骼/形态键（Blender 导出），gltf-transform 会保留它们；simplify 对带蒙皮的网格同样适用。
import { execFileSync } from 'node:child_process'
import { existsSync, statSync } from 'node:fs'

const src = process.argv[2]
if (!src || !existsSync(src)) {
  console.error(`找不到原始模型：${src ?? '(未指定)'}\n用法：npm run model:build -- path/to/model.glb`)
  process.exit(1)
}

// 简化比例相对原始面数。默认值按约 150 万面的原始模型定；面数少的模型用参数调：
//   npm run model:build -- model.glb --hi-ratio 1 --lo-ratio 0.5
const arg = (name, fallback) => {
  const i = process.argv.indexOf(name)
  return i > 0 && process.argv[i + 1] ? process.argv[i + 1] : fallback
}
const variants = [
  // 桌面：约 15 万面，2048 贴图
  { out: 'public/models/avatar-hoodie-hi.glb', ratio: arg('--hi-ratio', '0.1'), error: '0.0005', size: '2048' },
  // 移动 / 低性能：约 4.5 万面，1024 贴图
  { out: 'public/models/avatar-hoodie-lo.glb', ratio: arg('--lo-ratio', '0.03'), error: '0.001', size: '1024' },
]

for (const v of variants) {
  execFileSync(
    'npx',
    ['-y', '@gltf-transform/cli@4', 'optimize', src, v.out,
      '--compress', 'meshopt', '--simplify-ratio', v.ratio, '--simplify-error', v.error,
      '--texture-compress', 'webp', '--texture-size', v.size],
    { stdio: 'inherit', shell: process.platform === 'win32' },
  )
  console.log(`${v.out}: ${(statSync(v.out).size / 1024 / 1024).toFixed(2)} MB`)
}
