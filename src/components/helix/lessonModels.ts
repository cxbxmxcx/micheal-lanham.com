import { BoxGeometry, type Group } from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import type { LessonId } from '@/data/diagrams'
import { tau, type Point, type Studio } from './studio'

export function createLesson(root: Group, id: LessonId, studio: Studio) {
  if (id === 'framing') return createCamera(root, studio)
  const { group, disc, ring, marks, core, bead, path, pulse, flare, print, plane, gold, trim, dark, black, ivory, cyan, enamel } = studio

  // Raised number dials keep the arithmetic attached to the inputs.
  function dial(parent: Group, point: Point, size: number, value: number) {
    const body = group(parent, point, size)
    disc(body, 1, .36, 0, enamel)
    ring(body, .95, .062, .17, trim)
    ring(body, .9, .047, -.17, gold)
    marks(body, .82, .19, 36)
    disc(body, .74, .07, .2, black)
    ring(body, .705, .018, .24, cyan)
    const face = print(128, 128, ctx => {
      ctx.fillStyle = '#fff0cd'
      ctx.font = 'bold 98px Arial'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(String(value), 64, 70)
    })
    plane(body, 1.41, 1.41, .244, face)
    return body
  }

  if (id === 'difference-row') {
    const rack = group(root)
    const columns = Array.from({ length: 4 }, (_, i) => {
      const stack = group(rack, [(i - 1.5) * 1.34, 0, 0])
      const dialFace = dial(stack, [0, -.85, .08], .58, (i + 1) * 3)
      const axle = group(stack, [0, .53, 0])
      axle.rotation.x = Math.PI / 2
      disc(axle, .072, 2.08, 0, gold)
      ring(axle, .16, .04, -.91, trim)
      const beads = [0, 1, 2].map(j => {
        const token = group(stack, [0, j * .51 + .07, 0])
        token.rotation.x = Math.PI / 2
        disc(token, .4, .26, 0, i === 3 ? enamel : ivory)
        for (const side of [-1, 1]) ring(token, .401, .024, side * .115, trim)
        ring(token, .399, .035, 0, i === 3 ? cyan : dark)
        return token
      })
      if (i) path(stack, [[-1.03, -.85, -.08], [-.67, -.85, 0], [-.12, -.85, -.08]], .066, i === 3 ? cyan : gold)
      return { stack, value: group(dialFace, [.34, -.85, .19]), beads }
    })
    rack.rotation.x = .1
    return (t: number) => {
      rack.position.x = .67 * (1 - t)
      columns[3].stack.visible = t > .001
      columns[3].stack.scale.setScalar(t)
      return [columns[0].beads[2], columns[t < .5 ? 2 : 3].value]
    }
  }

  if (id === 'perceptron') {
    const inputs = [1, 2, 1].map((n, i) => dial(root, [-1.91, (1 - i) * 1.15, -.05], .46, n))
    const inputPin = group(inputs[0], [.41, .82, .17])
    const neuron = core(root, [.11, 0, .04], .68)
    const halo = ring(neuron, 1.27, .045, 0, trim)
    halo.rotation.set(.96, .33, .5)
    const first = dial(root, [2.08, 0, 0], .56, 4)
    const second = dial(root, [2.08, 0, 0], .56, 6)
    const sumPin = group(first, [-.3, -.9, .17])
    const changedPin = group(second, [-.3, -.9, .17])
    inputs.forEach((node, i) => {
      const y = node.position.y
      path(root, [[-1.8, y, 0], [-1.05, y * .78, -.08], [0, 0, -.1]], i === 1 ? .047 : .032, gold)
    })
    const weight = group(root, [-.98, 0, 0])
    weight.rotation.y = Math.PI / 2
    disc(weight, .164, .43, 0, dark)
    for (const z of [-.19, -.09, 0, .09, .19]) ring(weight, .17, .028, z, z === 0 ? cyan : trim)
    const link = path(root, [[.11, 0, 0], [1.1, 0, 0], [2.03, 0, 0]], .04, cyan)
    const focus = group(root)
    path(focus, [[-1.65, 0, 0], [-.98, 0, 0], [0, 0, 0]], .07, cyan)
    flare(focus, [-.98, 0, .1], 1.68)
    return (t: number) => {
      focus.visible = second.visible = t >= .5
      first.visible = !second.visible
      link.scale.y = 1 + t
      weight.scale.set(1 + .65 * t, 1 + .65 * t, 1 + .36 * t)
      halo.rotation.z = .5 + t * Math.PI
      return [first.visible ? inputPin : weight, first.visible ? sumPin : changedPin]
    }
  }

  // The Unity demos show two inputs and two hidden or code units.
  // The autoencoder reconstructs two outputs, the classifier produces one.
  const layers = [2, 2, id === 'autoencoder' ? 2 : 1].map((count, layer) =>
    Array.from({ length: count }, (_, i) => {
      const pos: Point = [(layer - 1) * 2.04, count === 1 ? 0 : (i ? -.9 : .9), layer === 1 ? .12 : -.18]
      const unit = core(root, pos, .43, layer === 1 ? trim : ivory)
      unit.rotation.y = (1 - layer) * .37
      if (layer === 1) {
        const halo = ring(unit, 1.27, .038, .1, trim)
        halo.rotation.set(.6, .14, -.53)
      }
      return unit
    }))
  const links = [0, 1].map(layer => layers[layer].flatMap(left => layers[layer + 1].map(right => {
    const a = left.position, b = right.position
    const middle: Point = [(a.x + b.x) / 2, (a.y + b.y) / 2, a.y > 0 ? .26 : -.28]
    const wire = path(root, [a.toArray(), middle, b.toArray()], .032, gold)
    const light = group(root)
    pulse(light, middle, .085)
    for (const dx of [-.13, .13]) bead(light, [middle[0] + dx, middle[1] + dx * (b.y - a.y) / 2, middle[2]], .05, trim)
    return { wire, light }
  })))
  return (t: number) => {
    const phase = t < .5 ? 0 : 1
    links.forEach((set, layer) => set.forEach(({ wire, light }) => {
      wire.material = layer === phase ? cyan : gold
      light.visible = layer === phase
    }))
    layers.forEach((nodes, layer) => nodes.forEach(node => {
      node.scale.setScalar(layer === 1 ? .51 : layer === 2 ? .34 + t * .19 : .53 - t * .19)
    }))
    return [layers[phase][0], layers[phase + 1].at(-1)!]
  }
}

function createCamera(root: Group, studio: Studio) {
  const { group, mesh, disc, ring, marks, plane, bead, pulse, flare, picture, gold, trim, dark, black, ivory, cyan, enamel } = studio
  const camera = group(root, [-1.41, -.24, .15])
  const box = (parent: Group, dims: Point, at: Point, material: typeof gold, radius = .036) =>
    mesh(parent, new RoundedBoxGeometry(...dims, 3, radius), material, at)
  box(camera, [1.99, 1.39, .83], [0, 0, 0], ivory, .17)
  box(camera, [1.91, 1.3, .87], [0, 0, 0], gold, .15)
  box(camera, [1.83, 1.22, .91], [0, 0, 0], enamel, .15)
  box(camera, [1.04, .15, .69], [0, -.73, 0], trim)
  box(camera, [.67, .23, .67], [0, -.89, 0], dark)
  for (const side of [-1, 0, 1]) {
    const leg = box(camera, [.116, .66, .116], [side * .38, -1.16, .05], gold)
    leg.rotation.z = .61 * side
  }
  const reels = [-1, 1].map((side) => {
    const reel = group(camera, [.59 * side, 1.06, .02])
    disc(reel, .6, .34, 0, dark)
    disc(reel, .58, .072, .2, trim)
    ring(reel, .58, .03, .23, gold)
    disc(reel, .518, .036, .244, ivory)
    ring(reel, .511, .017, .269, gold)
    for (let i = 0; i < 5; i++) {
      const at = group(reel, [Math.sin(tau * i / 5) * .32, Math.cos(tau * i / 5) * .32, .27])
      disc(at, .125, .02, 0, black)
      ring(at, .127, .014, .01, gold)
    }
    disc(reel, .123, .08, .3, enamel)
    ring(reel, .122, .012, .34, trim)
    disc(reel, .064, .06, .34, cyan)
    return reel
  })
  const plate = group(camera, [-.16, 0, .47])
  disc(plate, .44, .044, 0, black)
  ring(plate, .432, .021, .03, trim)
  marks(plate, .358, .031, 44)
  ring(plate, .244, .033, .03, gold)
  pulse(plate, [0, 0, .06], .14)
  for (const y of [-.46, .46]) for (const x of [-.73, .73]) bead(camera, [x, y, .46], .042, trim)
  const lens = group(camera, [.94, 0, .04])
  lens.rotation.y = Math.PI / 2
  disc(lens, .55, .4, .16, gold)
  disc(lens, .47, .59, .4, black)
  for (let i = 0; i < 8; i++) ring(lens, .463, .021, .36 + i * .048, trim)
  const barrel = group(lens)
  disc(barrel, .52, .3, .52, enamel)
  ring(barrel, .53, .042, .655, trim)
  ring(barrel, .42, .021, .68, cyan)
  disc(barrel, .38, .044, .68, black)
  for (let i = 1; i <= 4; i++) ring(barrel, i * .082, .015, .71, i === 2 ? cyan : gold)
  flare(barrel, [0, 0, .74], 1.22)
  pulse(barrel, [0, 0, .74], .103)

  const film = group(root, [1.27, .22, -.26])
  film.rotation.set(-.08, -.09, .042)
  const frame = picture('/img/courses/film-the-traveler-960.webp')
  box(film, [3.12, 2.023, .107], [0, 0, 0], gold, .057)
  box(film, [3.08, 1.976, .125], [0, 0, 0], black)
  for (const y of [-.89, .89]) for (let i = -7; i <= 7; i++) {
    mesh(film, new BoxGeometry(.107, .064, .03), i % 2 ? trim : ivory, [i * .196, y, .063])
  }
  plane(film, 2.8, 1.575, .068, frame)
  const subject = group(film, [.3, .18, .08])
  return (t: number) => {
    camera.rotation.y = -.63 - .17 * t
    barrel.position.z = .037 + .26 * t
    reels.forEach(reel => { reel.rotation.z = -2.1 * t })
    const zoom = .74 * t
    frame.map?.repeat.setScalar(1 - zoom)
    frame.map?.offset.set(.643 * zoom, .688 * zoom)
    subject.position.set(.2 + .11 * t, -.33 + .16 * t, .08)
    return [t < .5 ? reels[0] : barrel, subject]
  }
}
