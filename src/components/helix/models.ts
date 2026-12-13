import type { Group } from 'three'
import type { IdeaId } from '@/data/ideas'
import { tau, type Point, type Studio } from './studio'

// Named parts supply the projected labels when readers rotate a model.
export function createSculpture(root: Group, id: IdeaId, studio: Studio) {
  const { group, core, disc, ring, path, pulse, bead, marks, flare, gold, trim, cyan, ivory, enamel, dark } = studio
  if (id === 'instinctual-learning') {
    // Paired prior-learning strands feed the core. Its later experience
    // adds a distinct branch without replacing the inherited abilities.
    const helix = group(root, [-.97, .04, -.14])
    helix.rotation.z = -.68
    function strand(t: number, phase: number): Point {
      const a = t * tau * 1.62 + phase
      const r = (.48 + .11 * Math.sin(Math.PI * t)) * (1 - Math.pow(t, 6) * .76)
      return [(t - .5) * 3.05, r * Math.sin(a), r * Math.cos(a)]
    }
    for (let side = 0; side < 2; side++) {
      const points = Array.from({ length: 101 }, (_, i) => strand(i / 100, Math.PI * side))
      path(helix, points, .082, side ? ivory : gold)
      for (let i = 0; i <= 16; i++) {
        const point = strand(i / 16, Math.PI * side)
        bead(helix, point, .097, side ? gold : trim)
        if (!side) path(helix, [point, strand(i / 16, Math.PI)], .021, i % 3 ? trim : cyan)
      }
    }
    const model = core(root, [.69, -.26, .04], .92)
    model.rotation.set(.12, -.36, .07)
    const orbit = ring(model, 1.28, .026, 0, trim)
    orbit.rotation.set(1.19, .1, -.6, 'ZXY')
    const growth = group(root, [1.02, .2, -.03])
    for (let j = 0; j < 3; j++) {
      const x = .25 + j * .57
      const y = 1.21 - j * .37
      const node: Point = [x, y, j === 1 ? .46 : -.21]
      path(growth, [[0, 0, 0], [.32, .43, .1], node], .029, cyan)
      bead(growth, node, .126, gold)
      pulse(growth, [x, y, node[2] + .11], .065)
      for (const k of [-1, 1]) {
        const bud: Point = [x + .24 + k * .13, y + .27 * k, node[2] - .25]
        path(growth, [node, bud], .016, trim)
        pulse(growth, bud, .054)
      }
    }
    const origin = group(helix, strand(.13, 0))
    const skill = group(model, [.5, -.32, .85])
    const method = group(growth, [1.39, .47, -.2])
    return (t: number) => {
      growth.visible = t > .001
      growth.scale.setScalar(t)
      helix.rotation.x = .16 + .34 * t
      model.rotation.y = -.36 + t * .66
      return t < .5 ? [origin, skill] : [model, method]
    }
  }

  if (id === 'agent-harnesses') {
    const model = core(root, [0, 0, 0], .725)
    model.rotation.set(-.1, -.36, .1)
    const cage = group(root)
    cage.rotation.set(.34, -.04, -.23, 'ZXY')
    const decks = [-1, 1].map(side => {
      const deck = group(cage)
      deck.rotation.x = -Math.PI / 2
      disc(deck, 1.08, .095, 0, dark)
      ring(deck, 1.07, .042, .04, gold)
      ring(deck, .82, .024, .057, cyan)
      marks(deck, .94, .059, 56)
      if (side > 0) {
        for (let i = 0; i < 3; i++) {
          disc(deck, .76, .095, .13 + i * .129, i === 1 ? enamel : ivory)
          ring(deck, .747, .018, .175 + i * .129, trim)
        }
      } else {
        for (let i = 0; i < 6; i++) {
          const a = i * tau / 6
          const tool = group(deck, [Math.cos(a) * .72, Math.sin(a) * .72, .12])
          disc(tool, .2, .26, 0, gold)
          ring(tool, .168, .026, .13, dark)
          disc(tool, .112, .04, .13, cyan)
        }
      }
      return deck
    })
    const band = group(cage)
    band.rotation.x = -Math.PI / 2
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2
      const shell = group(band)
      shell.rotation.z = a
      ring(shell, 1.48, .074, 0, ivory, 1.4)
      for (const s of [-1, 1]) ring(shell, 1.47, .025, s * .093, gold, 1.4)
      pulse(shell, [1.48, 0, 0], .083)
    }
    const wires = group(cage)
    for (const s of [-1,1]) {
      path(wires, [[0, .84, 0], [s * 1.03, .63, 0], [s * 1.48, 0, 0], [s * 1.03, -.63, 0], [0, -.84, 0]], .021, cyan)
    }
    const harness = group(band, [-1.37, -.47, 0])
    const memory = group(decks[1], [-.72, 0, .24])
    const tools = group(decks[0], [.72, 0, .28])
    return (t: number) => {
      for (let i = 0; i < 2; i++) decks[i].position.y = (i ? 1 : -1) * (.86 + .54 * t)
      wires.scale.set(1 + t * .28, 1 + .62 * t, 1)
      band.scale.setScalar(1 + t * .28)
      decks[0].rotation.x = -Math.PI / 2 + .2 * t
      cage.rotation.z = -.23 + .62 * t
      return t < .5 ? [harness, model] : [memory, tools]
    }
  }
  if (id === 'metacognition') {
    const monitor = core(root, [0, .99, -.16], .57)
    monitor.rotation.set(.27, -.1, -.35)
    const halo = ring(monitor, 1.45, .034, 0, trim)
    halo.rotation.set(1.18, 0, -.26, 'ZXY')
    const entry = core(root, [-1.98, -.03, 0], .48)
    const exit = core(root, [1.98, -.03, 0], .48)
    entry.rotation.y = .5
    exit.rotation.y = -.5
    const route = group(root)
    const direct = path(route, [[-1.93,0,0],[0,0,.15],[1.93,0,0]], .055, cyan)
    const curves: Point[] = [[-1.94,0,0],[-1.52,-.98,.1],[-.7,-1.28,.24],[0,-.89,.27],[.7,-1.28,.24],[1.52,-.98,.1],[1.94,0,0]]
    const detour = path(route, curves, .052, gold)
    const junctions: Group[] = []
    for (const s of [-1, 1]) {
      const node = core(route, curves[s === -1 ? 2 : 4], .35, trim)
      node.rotation.y = -.22 * s
      junctions.push(node)
      path(root, [[0, .88, -.22],[1.24 * s, .83, -.18],[1.98 * s, 0, 0]], .028, gold)
      for (let k = 0; k < 4; k++) {
        const hoop = ring(route, .102, .022, 0, trim)
        hoop.rotation.y = Math.PI / 2
        hoop.position.set(s * (.63 + k * .12),0,.12)
      }
    }
    const routeLight = group(route)
    for (let i = -3; i <= 3; i++) pulse(routeLight, [i * .405, 0, .146 - .009 * i*i], .07)
    const checked = group(route)
    for (const pt of [curves[1],curves[3],curves[5]]) pulse(checked,pt,.105)
    const quick = group(route, [1.1,0,.14])
    return (t: number) => {
      direct.material = t < .5 ? cyan : dark
      detour.material = t < .5 ? gold : cyan
      routeLight.visible = t < .5
      checked.visible = t >= .5
      for (const part of junctions) part.scale.setScalar(.23 + .16 * t)
      route.rotation.x = -.09 + .32 * t
      monitor.rotation.x = .22 + t * .51
      return [monitor, t < .5 ? quick : junctions[1]]
    }
  }

  // A parent and its candidate designs occupy distinct levels. In the
  // selected pose only one of the candidates branches into a new generation.
  const family = group(root)
  const parent = core(family, [-1.89, .18, 0], .55)
  parent.rotation.y = .38
  const children = [-1, 0, 1].map((index,i) => {
    const position: Point = [-.1, index * 1.13, index === 0 ? .3 : -.2]
    const branch = group(family)
    path(branch,[[-1.84,.18,0],[-1.1,.08,.03],[-.59,.86 * index,.07],position], .04, index ? gold : cyan)
    const node = core(branch, position, .39, [trim, ivory, enamel][i])
    node.rotation.y = -.13 * index
    const ringlet = ring(node,1.32,.033,0,trim)
    ringlet.rotation.set(.4 + i * .4, .6, -.65 + i*.5, 'ZXY')
    return node
  })
  const generation = group(family, [-.1,0,.3])
  for (const i of [-1, 0, 1]) {
    const pos: Point = [1.92 - .18 * Math.abs(i), .98 * i, i * .46 - .2]
    path(generation,[[0,0,0],[.83,0,0],[1.18,.69 * i,i * .24],pos],.026,cyan)
    const child = core(generation,pos,.312,i ? ivory : trim)
    child.rotation.set(.06,-.42, i*.43)
  }
  const next = group(generation, [1.74,-.98,-.66])
  const accent = ring(family, .64, .018, .31, cyan)
  accent.position.x = -.1
  const aura = group(family, [-.1,0,.22])
  flare(aura,[0,0,0],2.8,.42)
  return (t: number) => {
    family.position.x = .81 * (1 - t)
    family.rotation.y = -.19 + .31 * t
    children.forEach((child,i) => child.scale.setScalar(.42 + t * (i === 1 ? .1 : -.19)))
    generation.visible = accent.visible = aura.visible = t > .002
    generation.scale.setScalar(t)
    accent.scale.setScalar(t)
    return t < .5 ? [parent, children[0]] : [children[1], next]
  }
}
