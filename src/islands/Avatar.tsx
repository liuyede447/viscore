import { Component, Suspense, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Environment, Html, Lightformer, Line, Sparkles, useGLTF, useProgress } from '@react-three/drei'
import * as THREE from 'three'
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js'
import { AVATAR } from '@/config/avatar'
import { detectRig, patchMaterial, setMorph, type ShaderUniforms } from './avatar-rig'
import './avatar.css'

/* ================================================================== */
/* 能力探测：加载哪一档模型，或者只显示海报                              */
/* ================================================================== */

type Tier = 'hi' | 'lo' | 'poster'

function detectTier(): Tier {
  if (typeof window === 'undefined') return 'poster'
  try {
    const c = document.createElement('canvas')
    if (!(c.getContext('webgl2') || c.getContext('webgl'))) return 'poster'
  } catch {
    return 'poster'
  }
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } }
  if (nav.connection?.saveData) return 'poster'
  const small = matchMedia('(max-width: 760px)').matches || matchMedia('(pointer: coarse)').matches
  const weak = (nav.deviceMemory ?? 8) <= 4 || (nav.hardwareConcurrency ?? 8) <= 4
  return small || weak ? 'lo' : 'hi'
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    const mq = matchMedia('(prefers-reduced-motion: reduce)')
    setReduced(mq.matches)
    const on = () => setReduced(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return reduced
}

const damp = (a: number, b: number, k: number, dt: number) => a + (b - a) * (1 - Math.exp(-k * dt))

/* ================================================================== */
/* 行为状态机                                                          */
/* ================================================================== */

type Mood = 'idle' | 'notice' | 'focus' | 'happy' | 'drowsy'

type Brain = {
  mood: Mood
  moodUntil: number
  headYaw: number
  headPitch: number
  headRoll: number
  bodyYaw: number
  eyeX: number
  eyeY: number
  blink: number
  blinkT: number
  nextBlink: number
  smile: number
  surprised: number
  focus: number
  saccade: { x: number; y: number; until: number }
  lastInput: number
  nod: number
}

const newBrain = (): Brain => ({
  mood: 'idle',
  moodUntil: 0,
  headYaw: 0,
  headPitch: 0,
  headRoll: 0,
  bodyYaw: 0,
  eyeX: 0,
  eyeY: 0,
  blink: 0,
  blinkT: -1,
  nextBlink: 2,
  smile: 0,
  surprised: 0,
  focus: 0,
  saccade: { x: 0, y: 0, until: 0 },
  lastInput: 0,
  nod: -1,
})

/* ================================================================== */
/* 人物                                                                */
/* ================================================================== */

type Input = { x: number; y: number; scroll: number; moved: number }

/** 拖动旋转：yaw 为用户转出的角度，rect 为人物在屏幕上的投影区域（每帧更新） */
type Spin = {
  yaw: number
  vel: number
  dragging: boolean
  lastX: number
  lastT: number
  releasedAt: number
  rect: [number, number, number, number] | null
}
const newSpin = (): Spin => ({ yaw: 0, vel: 0, dragging: false, lastX: 0, lastT: 0, releasedAt: 0, rect: null })

type FigureProps = {
  url: string
  reduced: boolean
  hover: boolean
  pokeRequest: number
  input: React.RefObject<Input>
  spin: React.RefObject<Spin>
  onBounds: (b: THREE.Box3) => void
}

function Figure({ url, reduced, hover, pokeRequest, input, spin, onBounds }: FigureProps) {
  const { scene, animations } = useGLTF(url, false, true)
  const group = useRef<THREE.Group>(null)
  const brain = useRef<Brain>(newBrain())
  const scan = useRef({ active: !reduced, t: 0, intro: !reduced })
  const invalidate = useThree((s) => s.invalidate)
  const hoverRef = useRef(hover)
  hoverRef.current = hover

  const uniforms = useMemo<ShaderUniforms>(
    () => ({
      uScan: { value: -10 },
      uReveal: { value: reduced ? 10 : -0.05 },
      uHead: { value: new THREE.Matrix3() },
      uPivot: { value: new THREE.Vector3(...AVATAR.headPivot) },
      uBlend: { value: new THREE.Vector2(...AVATAR.headBlend) },
    }),
    [reduced],
  )

  const { model, rig } = useMemo(() => {
    const root = cloneSkinned(scene)
    root.position.set(0, 0, 0)
    root.updateMatrixWorld(true)
    // 不同来源的模型身高不一（AI 3D Factory 导出 1.7 m），统一缩放到 AVATAR.height，机位不用跟着改
    const size = new THREE.Box3().setFromObject(root).getSize(new THREE.Vector3())
    if (size.y > 0 && Math.abs(size.y - AVATAR.height) > 0.01) {
      root.scale.setScalar(AVATAR.height / size.y)
      root.updateMatrixWorld(true)
    }
    const r = detectRig(root, animations)
    const softRig = !r.head
    root.traverse((o) => {
      const mesh = o as THREE.Mesh
      if (!mesh.isMesh) return
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
      const patched = mats.map((m) => {
        const mat = (m as THREE.MeshStandardMaterial).clone()
        if ('metalness' in mat) mat.metalness = Math.min(mat.metalness, 0.15)
        if ('envMapIntensity' in mat) mat.envMapIntensity = 0.9
        patchMaterial(mat, uniforms, mesh.matrixWorld.clone(), softRig)
        return mat
      })
      mesh.material = Array.isArray(mesh.material) ? patched : patched[0]
      mesh.frustumCulled = false
    })
    return { model: root, rig: r }
  }, [scene, animations, uniforms])

  // 动画片段（Blender 模型才有）
  const mixer = useMemo(() => new THREE.AnimationMixer(model), [model])
  const waveAction = useMemo(() => (rig.clips.wave ? mixer.clipAction(rig.clips.wave) : null), [mixer, rig])
  useEffect(() => {
    if (rig.clips.idle && !reduced) mixer.clipAction(rig.clips.idle).play()
    if (waveAction) {
      waveAction.setLoop(THREE.LoopOnce, 1)
      waveAction.clampWhenFinished = false
    }
    if (import.meta.env.DEV) {
      console.info('[avatar] rig', {
        head: rig.head?.name ?? '(shader soft rig)',
        eyes: rig.eyes.map((e) => e.obj.name),
        morphs: Object.fromEntries(Object.entries(rig.morphs).map(([k, v]) => [k, v.length])),
        clips: Object.keys(rig.clips).filter((k) => rig.clips[k as 'idle' | 'wave']),
      })
    }
    return () => {
      mixer.stopAllAction()
    }
  }, [mixer, rig, waveAction, reduced])

  useEffect(() => {
    onBounds(new THREE.Box3().setFromObject(model))
  }, [model, onBounds])

  // 点击：扫描 + 专注 → 开心点头（有挥手动画就挥手）
  useEffect(() => {
    if (pokeRequest === 0 || reduced) return
    scan.current = { active: true, t: 0, intro: false }
    const b = brain.current
    b.mood = 'focus'
    b.moodUntil = performance.now() / 1000 + 1.1
    if (waveAction) waveAction.reset().play()
    invalidate()
  }, [pokeRequest, reduced, invalidate, waveAction])

  const prevHover = useRef(false)
  const q = useMemo(() => new THREE.Quaternion(), [])
  const e = useMemo(() => new THREE.Euler(0, 0, 0, 'YXZ'), [])
  const m4 = useMemo(() => new THREE.Matrix4(), [])

  useFrame((state, rawDt) => {
    const g = group.current
    if (!g) return
    const dt = Math.min(rawDt, 0.05)
    const t = state.clock.elapsedTime
    const now = performance.now() / 1000
    const b = brain.current
    const inp = input.current ?? { x: 0, y: 0, scroll: 0, moved: 0 }
    mixer.update(reduced ? 0 : dt)

    // ---- 情绪 ----
    if (inp.moved > b.lastInput) {
      if (b.mood === 'drowsy') {
        b.mood = 'notice'
        b.moodUntil = now + 0.7
      }
      b.lastInput = inp.moved
    }
    if (hoverRef.current && !prevHover.current && b.mood === 'idle') {
      b.mood = 'notice'
      b.moodUntil = now + 0.6
    }
    prevHover.current = hoverRef.current
    if (b.mood !== 'idle' && b.mood !== 'drowsy' && now > b.moodUntil) {
      if (b.mood === 'focus') {
        b.mood = 'happy'
        b.moodUntil = now + 1.0
        b.nod = 0
      } else b.mood = 'idle'
    }
    const idleFor = now - b.lastInput
    if (!reduced && b.mood === 'idle' && idleFor > 18) b.mood = 'drowsy'

    // ---- 拖动旋转：松手后惯性衰减，静止 4 秒后转回最近的正面 ----
    const sp = spin.current
    if (sp && !sp.dragging) {
      if (Math.abs(sp.vel) > 0.01 && !reduced) {
        sp.yaw += sp.vel * dt
        sp.vel *= Math.exp(-3.2 * dt)
      } else {
        sp.vel = 0
        if (now - sp.releasedAt > 4) {
          const front = Math.round(sp.yaw / (Math.PI * 2)) * Math.PI * 2
          sp.yaw = damp(sp.yaw, front, reduced ? 60 : 1.6, dt)
        }
      }
    }
    const spinYaw = sp?.yaw ?? 0
    // 转到侧面、背面时，头不再追鼠标
    const facing = Math.max(0, Math.cos(spinYaw))

    // ---- 视线目标 ----
    let gx = inp.x * facing
    let gy = inp.y * facing
    if (idleFor > 5 && b.mood !== 'drowsy') {
      if (now > b.saccade.until) {
        b.saccade = { x: (Math.random() - 0.5) * 1.2, y: (Math.random() - 0.5) * 0.5, until: now + 1.2 + Math.random() * 2 }
      }
      gx = b.saccade.x
      gy = b.saccade.y
    }
    if (inp.scroll > 0.15) {
      // 页面往下滚时，人物低头看向正文
      gy = Math.min(1, gy + inp.scroll * 1.2)
      gx *= 1 - inp.scroll * 0.5
    }
    if (b.mood === 'drowsy') {
      gx = 0
      gy = 0.5
    }

    // ---- 头与身体 ----
    const k = reduced ? 60 : 4
    b.bodyYaw = damp(b.bodyYaw, gx * AVATAR.maxBodyYaw, k * 0.6, dt)
    b.headYaw = damp(b.headYaw, gx * AVATAR.maxHeadYaw, k, dt)
    b.headPitch = damp(b.headPitch, gy * AVATAR.maxHeadPitch, k, dt)
    const tilt = b.mood === 'notice' ? 0.07 : b.mood === 'drowsy' ? 0.1 : 0
    b.headRoll = damp(b.headRoll, tilt + (reduced ? 0 : Math.sin(t * 0.37) * 0.015), 3, dt)
    let nodPitch = 0
    if (b.nod >= 0) {
      b.nod += dt / 0.7
      nodPitch = Math.sin(Math.min(1, b.nod) * Math.PI * 2) * 0.12 * (1 - b.nod)
      if (b.nod >= 1) b.nod = -1
    }

    g.rotation.y = AVATAR.baseYaw + b.bodyYaw + spinYaw
    if (!reduced) {
      g.position.y = Math.sin(t * 1.05) * 0.01
      const breathe = 1 + Math.sin(t * 1.7) * 0.003
      const s = damp(g.scale.x, hoverRef.current ? 1.01 : 1, 6, dt)
      g.scale.set(s, s * breathe, s)
    }

    e.set(b.headPitch + nodPitch, b.headYaw - b.bodyYaw * 0.5, b.headRoll)
    if (rig.head && rig.headRest) {
      q.setFromEuler(e)
      rig.head.quaternion.copy(rig.headRest).multiply(q)
    } else {
      m4.makeRotationFromEuler(e)
      uniforms.uHead.value.setFromMatrix4(m4)
    }

    // ---- 眼球（有才驱动）----
    b.eyeX = damp(b.eyeX, THREE.MathUtils.clamp(gx, -1, 1), reduced ? 60 : 18, dt)
    b.eyeY = damp(b.eyeY, THREE.MathUtils.clamp(gy, -1, 1), reduced ? 60 : 18, dt)
    if (rig.eyes.length) {
      e.set(b.eyeY * AVATAR.maxEyePitch, b.eyeX * AVATAR.maxEyeYaw, 0)
      q.setFromEuler(e)
      for (const eye of rig.eyes) eye.obj.quaternion.copy(eye.rest).multiply(q)
    }

    // ---- 表情形态键（有才驱动）----
    let blink = b.mood === 'drowsy' ? 0.55 + Math.sin(t * 0.8) * 0.06 : 0
    if (!reduced) {
      if (b.blinkT < 0 && t > b.nextBlink) b.blinkT = 0
      if (b.blinkT >= 0) {
        b.blinkT += dt / 0.15
        blink = Math.max(blink, Math.sin(Math.min(1, b.blinkT) * Math.PI))
        if (b.blinkT >= 1) {
          b.blinkT = -1
          b.nextBlink = t + (Math.random() < 0.2 ? 0.25 : 2.5 + Math.random() * 3.5)
        }
      }
    }
    b.blink = blink
    b.smile = damp(b.smile, b.mood === 'happy' ? 1 : 0, 8, dt)
    b.surprised = damp(b.surprised, b.mood === 'notice' ? 1 : 0, 12, dt)
    b.focus = damp(b.focus, b.mood === 'focus' ? 1 : 0, 10, dt)
    setMorph(rig.morphs.blink, b.blink)
    setMorph(rig.morphs.smile, b.smile)
    setMorph(rig.morphs.surprised, b.surprised * 0.8)
    setMorph(rig.morphs.focus, b.focus)

    // ---- 扫描 ----
    const sc = scan.current
    if (sc.active) {
      sc.t += dt / (sc.intro ? 1.6 : 1.1)
      const y = -0.05 + sc.t * (AVATAR.height + 0.15)
      uniforms.uScan.value = y
      if (sc.intro) uniforms.uReveal.value = y
      if (sc.t >= 1) {
        sc.active = false
        uniforms.uScan.value = -10
        uniforms.uReveal.value = 10
        if (sc.intro) {
          // 入场扫描结束：点头打招呼
          b.mood = 'happy'
          b.moodUntil = now + 1.1
          b.nod = 0
          b.lastInput = now
        }
      }
    }
  })

  return (
    <group ref={group}>
      <primitive object={model} />
    </group>
  )
}

/* 识别框：hover 时出现，像视觉系统框住了一个人 */
/* 舞台模式下常显：停在首屏机位时出现，滚动运镜后淡出，并带一个类别标签 */
/** 每帧把人物包围盒投影到屏幕，供拖动旋转判断指针是否落在人物身上 */
function SpinTarget({ box, spin }: { box: THREE.Box3 | null; spin: React.RefObject<Spin> }) {
  const { camera, gl } = useThree()
  const v = useMemo(() => new THREE.Vector3(), [])
  useFrame(() => {
    const sp = spin.current
    if (!box || !sp) return
    const r = gl.domElement.getBoundingClientRect()
    let x0 = Infinity
    let y0 = Infinity
    let x1 = -Infinity
    let y1 = -Infinity
    for (let i = 0; i < 8; i++) {
      v.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).project(camera)
      const sx = r.left + ((v.x + 1) / 2) * r.width
      const sy = r.top + ((1 - v.y) / 2) * r.height
      x0 = Math.min(x0, sx)
      x1 = Math.max(x1, sx)
      y0 = Math.min(y0, sy)
      y1 = Math.max(y1, sy)
    }
    // 包围盒含张开的手臂，左右各收 15%，免得在人物旁边的空白处也能拖
    const pad = (x1 - x0) * 0.15
    sp.rect = [x0 + pad, y0, x1 - pad, y1]
  })
  return null
}

function DetectionBox({ box, visible, stage }: { box: THREE.Box3 | null; visible: boolean; stage?: React.RefObject<StageState> }) {
  const ref = useRef<THREE.Group>(null)
  const tag = useRef<HTMLDivElement>(null)
  useFrame((_, dt) => {
    const g = ref.current
    if (!g) return
    const st = stage?.current
    const on = st ? visible && st.from === 'hero' && st.t < 0.3 : visible
    const n = damp(g.userData.o ?? 0, on ? 1 : 0, st ? 5 : 10, dt)
    g.userData.o = n
    g.visible = n > 0.01
    g.traverse((o) => {
      const m = (o as THREE.Mesh).material as THREE.Material | undefined
      if (m) m.opacity = n
    })
    if (tag.current) tag.current.style.opacity = String(n)
  })
  if (!box) return null
  const pad = 0.04
  const [x0, x1, y0, y1, z, c] = [box.min.x - pad, box.max.x + pad, box.min.y - pad * 0.5, box.max.y + pad, box.max.z + 0.02, 0.08]
  const corners: [number, number, number][][] = [
    [[x0, y1 - c, z], [x0, y1, z], [x0 + c, y1, z]],
    [[x1 - c, y1, z], [x1, y1, z], [x1, y1 - c, z]],
    [[x0, y0 + c, z], [x0, y0, z], [x0 + c, y0, z]],
    [[x1 - c, y0, z], [x1, y0, z], [x1, y0 + c, z]],
  ]
  return (
    <group ref={ref} visible={false}>
      {corners.map((pts, i) => (
        <Line key={i} points={pts} color="#ffd9b3" lineWidth={stage ? 2 : 1.4} transparent opacity={0} />
      ))}
      {stage && (
        <Html position={[x0, y1, z]} zIndexRange={[5, 0]}>
          <div ref={tag} className="det-label" style={{ opacity: 0 }} aria-hidden="true">
            person · 刘烨德
          </div>
        </Html>
      )}
    </group>
  )
}

/* ------------------------------------------------------------------ */
/* 全息节点：几个发光的线框多面体绕着人物缓慢公转，脚下一圈光环，       */
/* 空气里有一点浮尘。不用后期处理：每个节点后面垫一张加色的径向光斑，   */
/* 看起来像泛光，画布仍然透明（巨型名字在画布后面）。                  */
/* ------------------------------------------------------------------ */

const HOLO = [
  { kind: 'ico', r: 0.105, orbit: 0.62, y: 0.98, speed: 0.2, phase: 2.6, color: '#38bdf8' },
  { kind: 'octa', r: 0.085, orbit: 0.48, y: 0.74, speed: -0.27, phase: 0.4, color: '#7dd3fc' },
  { kind: 'box', r: 0.075, orbit: 0.72, y: 1.12, speed: 0.15, phase: 4.3, color: '#22d3ee' },
  { kind: 'dodeca', r: 0.09, orbit: 0.8, y: 0.86, speed: -0.18, phase: 5.6, color: '#ffd9b3' },
  { kind: 'knot', r: 0.05, orbit: 0.56, y: 0.5, speed: 0.24, phase: 1.5, color: '#ffd9b3' },
] as const

function holoGeometry(kind: (typeof HOLO)[number]['kind'], r: number) {
  if (kind === 'ico') return new THREE.IcosahedronGeometry(r, 1)
  if (kind === 'octa') return new THREE.OctahedronGeometry(r, 0)
  if (kind === 'box') return new THREE.BoxGeometry(r * 1.4, r * 1.4, r * 1.4)
  if (kind === 'dodeca') return new THREE.DodecahedronGeometry(r, 0)
  return new THREE.TorusKnotGeometry(r, r * 0.3, 48, 6)
}

function HoloNodes({ reduced, lite }: { reduced: boolean; lite: boolean }) {
  const refs = useRef<(THREE.Group | null)[]>([])
  const glow = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 128
    const g = c.getContext('2d')!
    const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64)
    grad.addColorStop(0, 'rgba(255,255,255,0.9)')
    grad.addColorStop(0.25, 'rgba(255,255,255,0.32)')
    grad.addColorStop(1, 'rgba(255,255,255,0)')
    g.fillStyle = grad
    g.fillRect(0, 0, 128, 128)
    return new THREE.CanvasTexture(c)
  }, [])
  const nodes = useMemo(
    () =>
      (lite ? HOLO.slice(0, 3) : HOLO).map((n) => {
        const edges = new THREE.EdgesGeometry(holoGeometry(n.kind, n.r), 1)
        const a = edges.getAttribute('position').array as Float32Array
        const pts: [number, number, number][] = []
        for (let i = 0; i < a.length; i += 3) pts.push([a[i], a[i + 1], a[i + 2]])
        return { ...n, pts }
      }),
    [lite],
  )
  useFrame((state) => {
    const t = reduced ? 0 : state.clock.elapsedTime
    nodes.forEach((n, i) => {
      const g = refs.current[i]
      if (!g) return
      const a = n.phase + t * n.speed
      // 节点只在人物两侧和身后来回：转到正中时在身体后面被挡住，不会从脸前经过
      g.position.set(Math.cos(a) * n.orbit, n.y + Math.sin(t * 0.9 + n.phase) * 0.03, -0.22 - Math.abs(Math.sin(a)) * n.orbit * 0.5)
      g.rotation.set(t * 0.3 + n.phase, t * 0.42, 0)
    })
  })
  return (
    <group>
      {nodes.map((n, i) => (
        <group
          key={n.kind}
          ref={(el) => {
            refs.current[i] = el
          }}
        >
          <Line points={n.pts} segments color={n.color} lineWidth={1.5} transparent opacity={0.95} toneMapped={false} />
          <mesh rotation={[Math.PI / 2.4, 0, 0]}>
            <torusGeometry args={[n.r * 1.75, 0.0022, 6, 72]} />
            <meshBasicMaterial color={n.color} transparent opacity={0.7} toneMapped={false} blending={THREE.AdditiveBlending} depthWrite={false} />
          </mesh>
          <mesh>
            <sphereGeometry args={[n.r * 0.2, 12, 12]} />
            <meshBasicMaterial color="#ffffff" toneMapped={false} />
          </mesh>
          <sprite scale={[n.r * 6.5, n.r * 6.5, 1]}>
            <spriteMaterial map={glow} color={n.color} transparent opacity={0.55} toneMapped={false} blending={THREE.AdditiveBlending} depthWrite={false} />
          </sprite>
        </group>
      ))}
      {/* 脚下的光环 */}
      {[0.34, 0.47].map((r, i) => (
        <mesh key={r} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}>
          <ringGeometry args={[r, r + (i ? 0.004 : 0.01), 96]} />
          <meshBasicMaterial color={i ? '#ffd9b3' : '#38bdf8'} transparent opacity={i ? 0.5 : 0.8} toneMapped={false} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
      ))}
      <sprite position={[0, 0.02, 0]} scale={[1.5, 0.5, 1]}>
        <spriteMaterial map={glow} color="#38bdf8" transparent opacity={0.3} toneMapped={false} blending={THREE.AdditiveBlending} depthWrite={false} />
      </sprite>
      {!reduced && <Sparkles count={lite ? 24 : 70} scale={[3.2, 2.2, 2.2]} position={[0, 0.8, -0.3]} size={1.6} speed={0.22} opacity={0.55} color="#9fdcff" />}
    </group>
  )
}

/* ------------------------------------------------------------------ */
/* 舞台模式：整页固定画布，滚动在机位之间切换（参考 sen-3d-resume 的   */
/* "滚动即运镜"，但机位由代码定义，不依赖模型里烘焙的相机动画）         */
/* ------------------------------------------------------------------ */

type Shot = { pos: [number, number, number]; look: [number, number, number]; fov: number }
// 人物站在原点，身高约 1.17 m；look 偏离人物，使人物落在画面的一侧，给文字留位置
const SHOTS: Record<string, Shot> = {
  // 首屏：人物居中，标题压在下方
  hero: { pos: [0, 0.7, 2.75], look: [0, 0.64, 0], fov: 30 },
  // 竖屏：人物缩小并上移，把下半屏让给文字
  'hero-tall': { pos: [0, 0.5, 4.5], look: [0, 0.22, 0], fov: 30 },
  // 履历：人物在画面左侧，文字在右；四个机位轮换
  'tl-a': { pos: [0.46, 0.98, 1.12], look: [0.36, 0.9, 0], fov: 32 },
  'tl-b': { pos: [1.25, 0.84, 1.95], look: [0.56, 0.68, 0], fov: 30 },
  'tl-c': { pos: [-0.1, 0.34, 1.95], look: [0.46, 0.76, 0], fov: 34 },
  'tl-d': { pos: [0.85, 1.42, 2.15], look: [0.54, 0.6, 0], fov: 30 },
  // 竖屏：成长轴的文字占满宽度，人物退到远处当背景
  'tl-tall': { pos: [0, 0.7, 4.4], look: [0, 0.5, 0], fov: 30 },
  close: { pos: [-0.2, 0.98, 1.05], look: [-0.36, 0.9, 0], fov: 32 },
  low: { pos: [0.5, 0.28, 2.9], look: [0.62, 0.74, 0], fov: 34 },
  far: { pos: [0, 1.5, 4.6], look: [0, 0.55, 0], fov: 28 },
}
type StageState = { from: string; to: string; t: number; px: number; py: number }

const smooth = (t: number) => t * t * (3 - 2 * t)

function StageRig({ stage, reduced }: { stage: React.RefObject<StageState>; reduced: boolean }) {
  const { camera } = useThree()
  const look = useRef(new THREE.Vector3(...SHOTS.hero.look))
  const goalPos = useRef(new THREE.Vector3())
  const goalLook = useRef(new THREE.Vector3())
  const first = useRef(true)
  useFrame((_, rawDt) => {
    const st = stage.current
    if (!st) return
    const tall = (camera as THREE.PerspectiveCamera).aspect < 0.8
    const pick = (name: string) => SHOTS[tall && name === 'hero' ? 'hero-tall' : tall && name.startsWith('tl-') ? 'tl-tall' : name]
    const a = pick(st.from) ?? SHOTS.hero
    const b = pick(st.to) ?? a
    // st.t 已经是"离下一个停靠点还有多远"换算出的 0 → 1（见 updateStage），这里只做缓动
    const k = smooth(st.t)
    goalPos.current.set(...a.pos).lerp(new THREE.Vector3(...b.pos), k)
    goalLook.current.set(...a.look).lerp(new THREE.Vector3(...b.look), k)
    // 鼠标视差：绕注视点小幅偏移
    goalPos.current.x += st.px * 0.12
    goalPos.current.y += -st.py * 0.06
    const cam = camera as THREE.PerspectiveCamera
    const fov = a.fov + (b.fov - a.fov) * k
    const dt = Math.min(rawDt, 0.05)
    if (first.current || reduced) {
      cam.position.copy(goalPos.current)
      look.current.copy(goalLook.current)
      first.current = false
    } else {
      cam.position.x = damp(cam.position.x, goalPos.current.x, 3.2, dt)
      cam.position.y = damp(cam.position.y, goalPos.current.y, 3.2, dt)
      cam.position.z = damp(cam.position.z, goalPos.current.z, 3.2, dt)
      look.current.x = damp(look.current.x, goalLook.current.x, 3.2, dt)
      look.current.y = damp(look.current.y, goalLook.current.y, 3.2, dt)
      look.current.z = damp(look.current.z, goalLook.current.z, 3.2, dt)
    }
    if (Math.abs(cam.fov - fov) > 0.01) {
      cam.fov = fov
      cam.updateProjectionMatrix()
    }
    cam.lookAt(look.current)
  })
  return null
}

function CameraRig({ variant }: { variant: 'hero' | 'compact' }) {
  const { camera } = useThree()
  useEffect(() => {
    if (variant === 'hero') {
      camera.position.set(0, 0.68, 2.55)
      camera.lookAt(0, 0.6, 0)
    } else {
      camera.position.set(0.12, 0.92, 1.25)
      camera.lookAt(-0.02, 0.84, 0)
    }
  }, [camera, variant])
  return null
}

function Lights({ hover }: { hover: boolean }) {
  const rim = useRef<THREE.DirectionalLight>(null)
  useFrame((_, dt) => {
    if (rim.current) rim.current.intensity = damp(rim.current.intensity, hover ? 2.6 : 1.5, 5, dt)
  })
  return (
    <>
      {/* 深色舞台：暖色主光 + 冷色轮廓光 + 一点天蓝补光 */}
      <hemisphereLight args={['#ffffff', '#33405a', 1.0]} />
      <directionalLight position={[1.6, 2.4, 2.6]} intensity={2.3} color="#ffe2cf" />
      <directionalLight ref={rim} position={[-2.2, 1.6, -1.8]} intensity={1.5} color="#9fc6ff" />
      <directionalLight position={[-2.0, 1.0, 1.6]} intensity={0.9} color="#9fc6ff" />
      <directionalLight position={[2.2, 1.2, -2.2]} intensity={1.6} color="#38bdf8" />
      {/* 程序化环境光：不依赖外部 HDR，避免授权和网络问题 */}
      <Environment resolution={64} frames={1}>
        <Lightformer form="rect" intensity={1.6} position={[2, 2, 3]} scale={[3, 2, 1]} color="#ffffff" />
        <Lightformer form="rect" intensity={0.8} position={[-3, 1, -2]} scale={[2, 3, 1]} color="#9fc6ff" />
        <Lightformer form="ring" intensity={0.5} position={[0, 4, 0]} scale={2} color="#ffe8d2" />
      </Environment>
    </>
  )
}

function Progress({ onDone }: { onDone: () => void }) {
  const { progress, active } = useProgress()
  useEffect(() => {
    if (!active && progress === 100) onDone()
  }, [active, progress, onDone])
  return null
}

class Boundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(err: unknown) {
    console.warn('[avatar] 3D 加载失败，已切换为静态图', err)
    this.props.onError()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

/* ================================================================== */
/* 对外组件                                                            */
/* ================================================================== */

type Props = { variant?: 'hero' | 'compact' | 'stage'; label?: string; loadingText?: string }

export default function Avatar({ variant = 'hero', label = '刘烨德的卡通 3D 形象', loadingText = '载入模型' }: Props) {
  const [tier, setTier] = useState<Tier | null>(null)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const [hover, setHover] = useState(false)
  const [poke, setPoke] = useState(0)
  const [box, setBox] = useState<THREE.Box3 | null>(null)
  const input = useRef<Input>({ x: 0, y: 0, scroll: 0, moved: 0 })
  const spin = useRef<Spin>(newSpin())
  const host = useRef<HTMLDivElement>(null)
  const stage = useRef<StageState>({ from: 'hero', to: 'hero', t: 0, px: 0, py: 0 })
  const isStage = variant === 'stage'
  const reduced = useReducedMotion()
  const progress = useProgress((s) => s.progress)
  const onReady = useCallback(() => setReady(true), [])
  const onError = useCallback(() => setFailed(true), [])

  useEffect(() => setTier(detectTier()), [])

  // 拖动旋转。舞台模式的画布在内容背后、不接收事件，所以在 window 上监听，
  // 再用人物的屏幕投影区域判断是否按在人物身上；按在链接、按钮上时不拦截
  useEffect(() => {
    const SPEED = 0.012 // 每像素转多少弧度
    const sp = spin.current
    let downX = 0
    let downY = 0
    let moved = 0
    let touching = false
    let touchAxis: 'x' | 'y' | null = null
    const onFigure = (x: number, y: number, target: EventTarget | null) => {
      // 舞台模式下往下滚后人物在正文背后，只在首屏允许拖，免得抢走选中文字
      if (isStage && scrollY > innerHeight * 0.5) return false
      const r = sp.rect
      if (!r || x < r[0] || x > r[2] || y < r[1] || y > r[3]) return false
      const el = target as HTMLElement | null
      return !el?.closest?.('a, button, input, textarea, select, label, summary, [role="button"], [role="tab"], [contenteditable="true"]')
    }
    const start = (x: number, y: number) => {
      sp.dragging = true
      sp.vel = 0
      sp.lastX = x
      sp.lastT = performance.now()
      downX = x
      downY = y
      moved = 0
    }
    const drag = (x: number) => {
      const now = performance.now()
      const dx = x - sp.lastX
      sp.yaw += dx * SPEED
      const dt = Math.max(1, now - sp.lastT) / 1000
      sp.vel = sp.vel * 0.6 + ((dx * SPEED) / dt) * 0.4
      sp.lastX = x
      sp.lastT = now
      moved = Math.max(moved, Math.abs(x - downX))
    }
    const end = () => {
      if (!sp.dragging) return
      sp.dragging = false
      sp.releasedAt = performance.now() / 1000
      // 停顿后才松手就不给惯性
      if (performance.now() - sp.lastT > 80) sp.vel = 0
      sp.vel = Math.max(-12, Math.min(12, sp.vel))
      document.documentElement.classList.remove('avatar-grabbing')
    }
    // 鼠标、触控笔
    const onDown = (ev: PointerEvent) => {
      if (ev.pointerType === 'touch' || ev.button !== 0) return
      if (!onFigure(ev.clientX, ev.clientY, ev.target)) return
      start(ev.clientX, ev.clientY)
      document.documentElement.classList.add('avatar-grabbing')
      ev.preventDefault() // 不选中文字
    }
    const onMove = (ev: PointerEvent) => {
      if (ev.pointerType === 'touch') return
      if (sp.dragging) return drag(ev.clientX)
      document.documentElement.classList.toggle('avatar-grab', onFigure(ev.clientX, ev.clientY, ev.target))
    }
    const onUp = (ev: PointerEvent) => {
      if (ev.pointerType === 'touch' || !sp.dragging) return
      const click = moved < 5 && Math.abs(ev.clientY - downY) < 5
      end()
      if (click) setPoke((n) => n + 1) // 轻点人物：触发扫描
    }
    // 触屏：横向滑动转人物，竖向滑动照常滚动页面
    const onTouchStart = (ev: TouchEvent) => {
      const t = ev.touches[0]
      touching = ev.touches.length === 1 && onFigure(t.clientX, t.clientY, ev.target)
      if (!touching) return
      touchAxis = null
      downX = t.clientX
      downY = t.clientY
    }
    const onTouchMove = (ev: TouchEvent) => {
      const t = ev.touches[0]
      if (!t || !touching) return
      if (touchAxis === null) {
        const dx = Math.abs(t.clientX - downX)
        const dy = Math.abs(t.clientY - downY)
        if (dx < 8 && dy < 8) return
        touchAxis = dx > dy ? 'x' : 'y'
        if (touchAxis === 'x') start(downX, downY)
      }
      if (touchAxis === 'x' && sp.dragging) drag(t.clientX)
    }
    const onTouchEnd = () => {
      touching = false
      touchAxis = null
      end()
    }
    addEventListener('pointerdown', onDown)
    addEventListener('pointermove', onMove, { passive: true })
    addEventListener('pointerup', onUp)
    addEventListener('pointercancel', end)
    addEventListener('blur', end)
    addEventListener('touchstart', onTouchStart, { passive: true })
    addEventListener('touchmove', onTouchMove, { passive: true })
    addEventListener('touchend', onTouchEnd)
    addEventListener('touchcancel', onTouchEnd)
    return () => {
      removeEventListener('pointerdown', onDown)
      removeEventListener('pointermove', onMove)
      removeEventListener('pointerup', onUp)
      removeEventListener('pointercancel', end)
      removeEventListener('blur', end)
      removeEventListener('touchstart', onTouchStart)
      removeEventListener('touchmove', onTouchMove)
      removeEventListener('touchend', onTouchEnd)
      removeEventListener('touchcancel', onTouchEnd)
      document.documentElement.classList.remove('avatar-grab', 'avatar-grabbing')
    }
  }, [isStage])

  // 指针 / 键盘焦点 / 滚动 → 视线输入
  useEffect(() => {
    const aim = (clientX: number, clientY: number) => {
      const el = host.current
      if (!el) return
      const r = el.getBoundingClientRect()
      // 舞台模式下人物在画面中部偏左，视线中心取人物头部大致所在的位置
      const cx = isStage ? innerWidth * 0.42 : r.left + r.width / 2
      const cy = isStage ? innerHeight * 0.32 : r.top + r.height * 0.18
      input.current.x = Math.max(-1, Math.min(1, (clientX - cx) / (innerWidth * 0.45)))
      input.current.y = Math.max(-1, Math.min(1, (clientY - cy) / (innerHeight * 0.55)))
      input.current.moved = performance.now() / 1000
    }
    const onMove = (ev: PointerEvent) => {
      aim(ev.clientX, ev.clientY)
      stage.current.px = (ev.clientX / innerWidth) * 2 - 1
      stage.current.py = (ev.clientY / innerHeight) * 2 - 1
    }
    // 舞台模式：以视口 30% 高度为参考线，找当前所在的 [data-shot] 板块及到下一个板块的进度
    const updateStage = () => {
      const marks = [...document.querySelectorAll<HTMLElement>('[data-shot]')]
      if (!marks.length) return
      const line = innerHeight * 0.3
      let i = 0
      for (let j = 0; j < marks.length; j++) if (marks[j].getBoundingClientRect().top <= line) i = j
      const next = marks[i + 1]
      // 节点里内容很长，读的时候镜头不动；下一个停靠点离参考线不到 35vh 时才开始过渡。
      // 节点本身比 35vh 还矮时，过渡区间取节点高度，保证越过参考线的那一刻 t 从 0 连续开始
      const curTop = marks[i].getBoundingClientRect().top
      const nextTop = next?.getBoundingClientRect().top ?? 0
      const span = Math.max(1, Math.min(innerHeight * 0.35, nextTop - curTop))
      const t = next ? Math.min(1, Math.max(0, 1 - (nextTop - line) / span)) : 0
      stage.current.from = marks[i].dataset.shot ?? 'hero'
      stage.current.to = next?.dataset.shot ?? stage.current.from
      stage.current.t = t
      document.documentElement.style.setProperty('--stage-scroll', String(Math.min(1, scrollY / innerHeight)))
    }
    // 键盘用户：人物看向当前获得焦点的元素
    const onFocus = (ev: FocusEvent) => {
      const el = ev.target as HTMLElement | null
      if (!el?.getBoundingClientRect) return
      const r = el.getBoundingClientRect()
      aim(r.left + r.width / 2, r.top + r.height / 2)
    }
    const onScroll = () => {
      if (isStage) return updateStage()
      const el = host.current
      if (!el) return
      const r = el.getBoundingClientRect()
      input.current.scroll = Math.max(0, Math.min(1, -r.top / Math.max(1, r.height)))
    }
    addEventListener('pointermove', onMove, { passive: true })
    addEventListener('focusin', onFocus)
    addEventListener('scroll', onScroll, { passive: true })
    addEventListener('resize', onScroll)
    onScroll()
    return () => {
      removeEventListener('resize', onScroll)
      removeEventListener('pointermove', onMove)
      removeEventListener('focusin', onFocus)
      removeEventListener('scroll', onScroll)
    }
  }, [isStage])

  const live = tier === 'hi' || tier === 'lo'
  const showPoster = !live || failed || !ready

  return (
    <div
      ref={host}
      className={`avatar avatar--${variant}`}
      data-ready={ready && !failed ? 'true' : 'false'}
      data-tier={failed ? 'poster' : (tier ?? 'pending')}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
    >
      {showPoster && <img className="avatar-poster" src={AVATAR.poster} alt={label} width={720} height={900} decoding="async" />}
      {live && !failed && (
        <Boundary onError={onError}>
          <Canvas
            className="avatar-canvas"
            dpr={tier === 'hi' ? [1, 1.75] : [1, 1.25]}
            // 舞台模式的机位由滚动驱动，必须每帧渲染；减少动态时镜头直接到位、节点静止、不放浮尘
            frameloop={reduced && !isStage ? 'demand' : 'always'}
            gl={{ antialias: tier === 'hi', alpha: true, powerPreference: 'high-performance' }}
            camera={{ fov: 30, near: 0.05, far: 30 }}
            aria-label={label}
            role="img"
          >
            {isStage ? <StageRig stage={stage} reduced={reduced} /> : <CameraRig variant={variant} />}
            <Lights hover={hover} />
            <Suspense fallback={null}>
              <Figure url={tier === 'hi' ? AVATAR.hi : AVATAR.lo} reduced={reduced} hover={hover} pokeRequest={poke} input={input} spin={spin} onBounds={setBox} />
              <SpinTarget box={box} spin={spin} />
              {variant === 'hero' && <DetectionBox box={box} visible={hover && ready} />}
              {isStage && <DetectionBox box={box} visible={ready} stage={stage} />}
              {isStage && <HoloNodes reduced={reduced} lite={tier !== 'hi'} />}
              {tier === 'hi' && variant !== 'compact' && (
                <ContactShadows position={[0, 0, 0]} opacity={0.5} scale={2.4} blur={2.6} far={1.2} resolution={256} color="#000000" />
              )}
            </Suspense>
            <Progress onDone={onReady} />
          </Canvas>
        </Boundary>
      )}
      {live && !ready && !failed && (
        <div className="avatar-loading mono" role="status" aria-live="polite">
          <span>{loadingText}</span>
          <span className="avatar-bar">
            <i style={{ transform: `scaleX(${progress / 100})` }} />
          </span>
          <span>{Math.round(progress)}%</span>
        </div>
      )}
      {variant === 'hero' && ready && !failed && (
        <p className="avatar-tag mono" aria-hidden="true" data-on={hover ? 'true' : 'false'}>
          person · 刘烨德 <span>点击扫描</span>
        </p>
      )}
    </div>
  )
}
