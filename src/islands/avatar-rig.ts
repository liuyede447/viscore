import * as THREE from 'three'

/**
 * 探测模型里可驱动的结构。Blender 导出的模型按 docs/avatar-model-spec.md 命名即可被识别。
 */
export type Rig = {
  head: THREE.Object3D | null
  headRest: THREE.Quaternion | null
  eyes: { obj: THREE.Object3D; rest: THREE.Quaternion }[]
  /** 形态键：名称 → [网格, 索引] 列表（左右眼可能是两个键） */
  morphs: Record<'blink' | 'smile' | 'surprised' | 'focus', { mesh: THREE.Mesh; index: number }[]>
  clips: { idle?: THREE.AnimationClip; wave?: THREE.AnimationClip }
}

const MORPH_ALIASES: Record<keyof Rig['morphs'], RegExp> = {
  blink: /^(blink|eyeblink(left|right|_l|_r)?|eyes?_?closed?)$/i,
  smile: /^(smile|happy|joy|mouthsmile(left|right)?)$/i,
  surprised: /^(surprised?|eyewide(left|right)?|wide)$/i,
  focus: /^(focus|squint|eyesquint(left|right)?)$/i,
}

export function detectRig(root: THREE.Object3D, animations: THREE.AnimationClip[]): Rig {
  let head: THREE.Object3D | null = null
  const eyes: Rig['eyes'] = []
  const morphs: Rig['morphs'] = { blink: [], smile: [], surprised: [], focus: [] }

  root.traverse((o) => {
    const name = o.name.toLowerCase()
    const isBone = (o as THREE.Bone).isBone
    if (!head && isBone && /(^|[_.:\s])head($|[_.\s])|^head$/.test(name) && !/end|top/.test(name)) head = o
    if (/eye/.test(name) && !/brow|lash|lid|glass/.test(name) && (isBone || (o as THREE.Mesh).isMesh)) {
      // 只取左右两只：骨骼优先
      if (eyes.length < 2 && (isBone || !eyes.some((e) => (e.obj as THREE.Bone).isBone))) {
        eyes.push({ obj: o, rest: o.quaternion.clone() })
      }
    }
    const mesh = o as THREE.Mesh
    if (mesh.isMesh && mesh.morphTargetDictionary) {
      for (const [key, idx] of Object.entries(mesh.morphTargetDictionary)) {
        for (const k of Object.keys(MORPH_ALIASES) as (keyof Rig['morphs'])[]) {
          if (MORPH_ALIASES[k].test(key)) morphs[k].push({ mesh, index: idx })
        }
      }
    }
  })

  const find = (re: RegExp) => animations.find((a) => re.test(a.name))
  const h = head as THREE.Object3D | null
  return {
    head: h,
    headRest: h ? h.quaternion.clone() : null,
    eyes,
    morphs,
    clips: { idle: find(/idle|breath/i), wave: find(/wave|hello|greet/i) },
  }
}

export function setMorph(list: Rig['morphs'][keyof Rig['morphs']], v: number) {
  for (const { mesh, index } of list) {
    if (mesh.morphTargetInfluences) mesh.morphTargetInfluences[index] = v
  }
}

/* ------------------------------------------------------------------ */
/* 着色器：扫描线 + 头部软绑定（没有头骨时用）                          */
/* ------------------------------------------------------------------ */

export type ShaderUniforms = {
  uScan: { value: number }
  uReveal: { value: number }
  uHead: { value: THREE.Matrix3 }
  uPivot: { value: THREE.Vector3 }
  uBlend: { value: THREE.Vector2 }
}

const RIG_GLSL = /* glsl */ `
uniform mat3 uHead;
uniform vec3 uPivot;
uniform vec2 uBlend;
uniform mat4 uL2R;
uniform mat4 uR2L;
varying float vScanY;
float rigW(vec3 p) { return smoothstep(uBlend.x, uBlend.y, (uL2R * vec4(p, 1.0)).y); }
vec3 rigP(vec3 p) {
  vec3 r = (uL2R * vec4(p, 1.0)).xyz;
  float w = smoothstep(uBlend.x, uBlend.y, r.y);
  r = mix(r, uHead * (r - uPivot) + uPivot, w);
  return (uR2L * vec4(r, 1.0)).xyz;
}
vec3 rigN(vec3 n, vec3 p) {
  vec3 r = mat3(uL2R) * n;
  r = normalize(mix(r, uHead * r, rigW(p)));
  return normalize(mat3(uR2L) * r);
}
`

/**
 * @param l2r 网格局部坐标 → 模型根坐标（AI 模型的节点带 90° 旋转和缩放，必须换算）
 * @param softRig 是否启用头部软绑定
 */
export function patchMaterial(mat: THREE.Material, u: ShaderUniforms, l2r: THREE.Matrix4, softRig: boolean) {
  const r2l = l2r.clone().invert()
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, u, { uL2R: { value: l2r }, uR2L: { value: r2l } })
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${RIG_GLSL}`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\n${softRig ? 'objectNormal = rigN(objectNormal, position);' : ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${softRig ? 'transformed = rigP(position);' : ''}`)
      .replace('#include <project_vertex>', '#include <project_vertex>\nvScanY = (modelMatrix * vec4(transformed, 1.0)).y;')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vScanY;\nuniform float uScan;\nuniform float uReveal;')
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif (vScanY > uReveal) discard;')
      .replace(
        '#include <dithering_fragment>',
        `#include <dithering_fragment>
        float band = 1.0 - smoothstep(0.0, 0.014, abs(vScanY - uScan));
        float trail = smoothstep(0.14, 0.0, uScan - vScanY) * step(vScanY, uScan) * 0.18;
        gl_FragColor.rgb += vec3(0.498, 0.82, 0.757) * (band * 0.85 + trail);`,
      )
  }
  mat.customProgramCacheKey = () => (softRig ? 'viscore-softrig' : 'viscore-scan')
  mat.needsUpdate = true
}
