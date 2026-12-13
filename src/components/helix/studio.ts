import {
  AdditiveBlending, CanvasTexture, PlaneGeometry, SRGBColorSpace, TextureLoader, BoxGeometry, CatmullRomCurve3, CylinderGeometry, DoubleSide, Group,
  Mesh, MeshBasicMaterial, MeshStandardMaterial, SphereGeometry, Sprite, SpriteMaterial,
  TorusGeometry, TubeGeometry, Vector3, type BufferGeometry, type Material, type Texture,
} from 'three'

export type Point = [number, number, number]
export const tau = Math.PI * 2

// Materials, lighting accents and reusable parts for a single WebGL scene.
export function createStudio(glow: Texture) {
  const pending: Promise<void>[] = []
  const textures = new Set<Texture>()
  function surface(map: Texture) {
    map.colorSpace = SRGBColorSpace
    map.anisotropy = 4
    textures.add(map)
    return new MeshBasicMaterial({ map, toneMapped: false, transparent: true })
  }
  function picture(url: string) {
    const material = new MeshBasicMaterial({ toneMapped: false })
    pending.push(new TextureLoader().loadAsync(url).then(map => {
      if (disposed) { map.dispose(); return }
      map.colorSpace = SRGBColorSpace
      map.anisotropy = 4
      textures.add(map)
      material.map = map
      material.needsUpdate = true
    }))
    return material
  }
  function print(width: number, height: number, draw: (ctx: CanvasRenderingContext2D) => void) {
    const sheet = document.createElement('canvas')
    sheet.width = width
    sheet.height = height
    draw(sheet.getContext('2d')!)
    return surface(new CanvasTexture(sheet))
  }
  function plane(parent: Group, w: number, h: number, z: number, material: Material) {
    return mesh(parent, new PlaneGeometry(w, h), material, [0, 0, z])
  }
  const metal = (color: number, metalness: number, roughness: number) =>
    new MeshStandardMaterial({ color, metalness, roughness, side: DoubleSide })
  const gold = metal(0xefae58, .89, .26)
  const trim = metal(0xffdb92, .88, .21)
  const dark = metal(0x193641, .82, .29)
  const black = metal(0x06151d, .51, .38)
  const ivory = metal(0xffedd1, .37, .32)
  const enamel = metal(0x026272, .72, .22)
  const light = (color: number) => new MeshBasicMaterial({ color, toneMapped: false })
  const cyan = light(0x54f9ff), white = light(0xecffff)
  function group(parent: Group, point: Point = [0, 0, 0], scale = 1) {
    const object = new Group()
    object.position.set(...point)
    object.scale.setScalar(scale)
    parent.add(object)
    return object
  }
  function mesh(parent: Group, shape: BufferGeometry, material: Material, point: Point) {
    const part = new Mesh(shape, material)
    part.position.set(...point)
    parent.add(part)
    return part
  }
  function ring(parent: Group, radius: number, thickness: number, z: number, material: Material, arc = tau) {
    return mesh(parent, new TorusGeometry(radius, thickness, 10, 96, arc), material, [0, 0, z])
  }
  function disc(parent: Group, radius: number, depth: number, z: number, material: Material) {
    const item = mesh(parent, new CylinderGeometry(radius, radius, depth, 72), material, [0, 0, z])
    item.rotation.x = Math.PI / 2
    return item
  }
  const sphere = new SphereGeometry(1, 40, 28)
  function bead(parent: Group, position: Point, radius: number, material: Material) {
    const item = mesh(parent, sphere, material, position)
    item.scale.setScalar(radius)
    return item
  }
  function path(parent: Group, points: Point[], size: number, material: Material) {
    const line = new CatmullRomCurve3(points.map(p => new Vector3(...p)))
    return mesh(parent, new TubeGeometry(line, Math.max(points.length, 40), size, 8), material, [0, 0, 0])
  }
  function flare(parent: Group, point: Point, size: number, opacity = .8, color = 0x00eaff) {
    const item = new Sprite(new SpriteMaterial({ color, map: glow, opacity, transparent: true, depthWrite: false, blending: AdditiveBlending, toneMapped: false }))
    item.position.set(...point)
    item.scale.setScalar(size)
    parent.add(item)
  }
  function pulse(parent: Group, position: Point, size: number) {
    bead(parent, position, size, cyan)
    flare(parent, position, size * 8)
  }
  function marks(parent: Group, r: number, z: number, count: number) {
    const tick = new BoxGeometry(.019, .069, .022)
    for (let i = 0; i < count; i++) {
      const a = tau * i / count
      const item = mesh(parent, tick, i % 4 ? gold : ivory, [r * Math.sin(a), r * Math.cos(a), z])
      item.rotation.z = -a
      if (i % 4) item.scale.y = .55
    }
  }

  // A repeated optical core distinguishes the same model across diagrams.
  function core(parent: Group, point: Point, scale: number, face: Material = ivory) {
    const body = group(parent, point, scale)
    bead(body, [0, 0, 0], .94, dark)
    ring(body, .94, .044, 0, gold)
    for (const side of [-1, 1]) ring(body, .9, .024, .285 * side, trim)
    for (let i = 0; i < 8; i++) {
      const shape = new SphereGeometry(1, 18, 32, 0, tau / 8 - .045, .75, 1.76)
      const plate = mesh(body, shape, i === 3 || i === 7 ? enamel : face, [0, 0, 0])
      plate.rotation.set(Math.PI / 2, -i * tau / 8, 0)
    }
    disc(body, .685, .29, .68, black)
    ring(body, .681, .035, .743, trim)
    ring(body, .632, .041, .83, gold)
    ring(body, .528, .02, .85, trim)
    marks(body, .576, .851, 44)
    const glass = bead(body, [0, 0, .84], .48, enamel)
    glass.scale.z = .22
    ring(body, .39, .02, .97, dark)
    ring(body, .342, .012, 1, cyan)
    ring(body, .279, .027, 1.018, black)
    ring(body, .209, .02, 1.048, trim)
    disc(body, .135, .035, 1.072, white)
    flare(body, [0, 0, 1.11], 1.45)
    flare(body, [0, 0, 1.12], .88)
    return body
  }

  let disposed = false
  return {
    gold, trim, dark, black, ivory, enamel, cyan, white, metal,
    mesh, plane, group, disc, path, ring, bead, pulse, marks, flare, core, print, picture,
    ready: () => Promise.all(pending), dispose() { disposed = true; textures.forEach(texture => texture.dispose()) },
  }
}

export type Studio = ReturnType<typeof createStudio>
