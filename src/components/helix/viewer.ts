import {
  ACESFilmicToneMapping, CanvasTexture, Group, DataTexture, DirectionalLight, EquirectangularReflectionMapping,
  FloatType, HemisphereLight, PerspectiveCamera, RGBAFormat,
  Scene, Vector3, WebGLRenderer, type Material, type BufferGeometry,
} from 'three'
import type { Diagram } from '@/data/diagrams'
import { motionAllowed } from '@/lib/motion'
import { leader } from './leaders'
import { createSculpture } from './models'
import { createStudio } from './studio'
import { createBooks, type BookDisplay } from './bookModel'
import { createLesson } from './lessonModels'
import { createRoute, type GuideDisplay } from './routeModel'

export type Subject = Diagram['id'] | BookDisplay | GuideDisplay

// A tiny studio environment, generated on demand. Wide soft boxes and two
// narrow warm strips give moving reflections without a separate HDR download.
function lighting() {
  const w = 256, h = 128
  const pixels = new Float32Array(w * h * 4)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const u = x / w, v = y / h
      const bright = (v > .78 || (v > .35 && v < .75 && Math.abs(u - .6) < .04)) ? 2.8 : .035
      const gold = ((Math.abs(u - .12) < .03 || Math.abs(u - .87) < .015) && v > .3) ? 8 : 0
      const rim = Math.abs(u - .35) < .034 && v > .35 && v < .72 ? 4 : 0
      pixels.set([bright + gold, bright + .58 * gold + .74 * rim, bright + .23 * gold + rim, 1], (y * w + x) * 4)
    }
  }
  const env = new DataTexture(pixels, w, h, RGBAFormat, FloatType)
  env.mapping = EquirectangularReflectionMapping
  env.needsUpdate = true
  return env
}

function softDisc() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const ctx = canvas.getContext('2d')!
  const disc = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  disc.addColorStop(0, '#ffffff')
  disc.addColorStop(.25, '#ffffff8c')
  disc.addColorStop(.55, '#ffffff27')
  disc.addColorStop(1, '#ffffff00')
  ctx.fillStyle = disc
  ctx.fillRect(0, 0, 128, 128)
  return new CanvasTexture(canvas)
}

export function mountViewer(canvas: HTMLCanvasElement, id: Subject, lines: SVGSVGElement | null, onLost: () => void) {
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' })
  if (!context) throw new Error('WebGL 2 is unavailable')
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true })
  renderer.setPixelRatio(Math.min(1.75, Math.max(typeof id === 'string' ? 1 : 1.5, window.devicePixelRatio)))
  renderer.toneMapping = ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.16
  const scene = new Scene()
  const camera = new PerspectiveCamera(33, 1.4, .1, 40)
  camera.position.z = 7.5
  const env = lighting()
  scene.environment = env
  scene.environmentIntensity = .72
  const key = new DirectionalLight(0xffdfa6, 3.8)
  key.position.set(-3, 3, 1.5)
  const rim = new DirectionalLight(0x47e3ff, 3.3)
  rim.position.set(4, 1, -3)
  scene.add(key, rim, new HemisphereLight(0xfff5ea, 0x445961, .65))
  const glow = softDisc()
  const root = new Group()
  const studio = createStudio(glow)
  const pose = typeof id !== 'string' ? ('scores' in id ? createRoute(root, id, studio) : createBooks(root, id, studio))
    : id === 'instinctual-learning' || id === 'agent-harnesses' || id === 'metacognition' || id === 'directed-intelligent-evolution'
      ? createSculpture(root, id, studio)
      : createLesson(root, id, studio)
  const projection = new Vector3()
  scene.add(root)
  const startX = .12, startY = -.13
  let targetX = startX, targetY = startY, distance = 0, targetSpread = 0
  let frame = 0, disposed = false
  let drag: { x: number; y: number } | undefined
  root.rotation.set(targetX, targetY, 0, 'YXZ')
  function render() {
    frame = 0
    const smooth = motionAllowed() && !drag ? .16 : 1
    const approach = (value: number, target: number) =>
      Math.abs(target - value) < .001 ? target : value + (target - value) * smooth
    root.rotation.x = approach(root.rotation.x, targetX)
    root.rotation.y = approach(root.rotation.y, targetY)
    distance = approach(distance, targetSpread)
    if (typeof id !== 'string' && 'book' in id) {
      const shelf = id.neighbors?.length ? .29 * (1 - distance) : 0
      camera.position.z = 7.5 * Math.max(1, (1.09 + shelf - .16 * distance) / camera.aspect)
    }
    const parts = pose(distance)
    renderer.render(scene, camera)
    // The overlay and camera share a 7:5 aspect ratio. Labels stay readable
    // at the edges, while their leaders follow the chosen parts in 3D.
    if (lines) parts.forEach((part, i) => {
      part.getWorldPosition(projection).project(camera)
      const x = (1 + projection.x) * 350, y = (1 - projection.y) * 250
      lines.children[i].setAttribute('d', leader(i, x, y))
      lines.children[i + 2].setAttribute('cx', String(x))
      lines.children[i + 2].setAttribute('cy', String(y))
    })
    if (root.rotation.x !== targetX || root.rotation.y !== targetY || distance !== targetSpread) redraw()
  }
  function redraw() { if (!frame) frame = requestAnimationFrame(render) }
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight
    if (!w || !h) return
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    renderer.setSize(w, h, false)
    redraw()
  }
  const resizeObserver = new ResizeObserver(resize)
  const events = new AbortController()
  const options = { signal: events.signal }
  canvas.addEventListener('webglcontextlost', onLost, options)
  canvas.addEventListener('pointerdown', e => {
    if (e.button !== 0 || !e.isPrimary) return
    canvas.setPointerCapture(e.pointerId)
    drag = { x: e.clientX, y: e.clientY }
  }, options)
  canvas.addEventListener('pointermove', e => {
    if (!drag || !canvas.hasPointerCapture(e.pointerId)) return
    targetY += (e.clientX - drag.x) * .013
    targetX = Math.max(-1, Math.min(1, targetX + (e.clientY - drag.y) * .01))
    drag = { x: e.clientX, y: e.clientY }
    redraw()
  }, options)
  canvas.addEventListener('lostpointercapture', () => { drag = undefined }, options)
  function reset() { targetX = startX; targetY = startY; redraw() }
  function dispose() {
    disposed = true
    cancelAnimationFrame(frame)
    events.abort()
    resizeObserver.disconnect()
    const assets = new Set<Material | BufferGeometry>()
    scene.traverse(object => {
      if ('geometry' in object) assets.add(object.geometry as BufferGeometry)
      if ('material' in object) assets.add(object.material as Material)
    })
    assets.forEach(asset => asset.dispose())
    studio.dispose()
    glow.dispose()
    env.dispose()
    renderer.dispose()
  }
  try {
    resizeObserver.observe(canvas)
    resize()
    cancelAnimationFrame(frame)
    render()
  } catch (error) {
    dispose()
    throw error
  }
  return {
    dispose, reset,
    ready: studio.ready().then(() => {
      if (disposed) return
      cancelAnimationFrame(frame)
      render()
    }),
    turn(amount: number) { targetY += amount; redraw() },
    showStep(step: number) {
      targetSpread = step
      if (typeof id !== 'string') reset()
      redraw()
    },
  }
}

export type Viewer = ReturnType<typeof mountViewer>
