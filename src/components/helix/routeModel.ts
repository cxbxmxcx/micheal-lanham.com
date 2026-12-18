import type { Group } from 'three'
import type { Studio, Point } from './studio'
export interface GuideDisplay { scores: number[]; unresolved: boolean }

// A question goes through one lens per candidate. The lit arc around each
// lens is proportional to its actual match score. A direct lookup has one path.
export function createRoute(root: Group, data: GuideDisplay, studio: Studio) {
  const { core, group, ring, gold, ivory, enamel, dark, cyan, trim, bead, path, pulse, marks } = studio
  const input = core(root, [-1.74,0,0], .76)
  input.rotation.set(.12,.48,-.12)
  const globe = ring(input,1.22,.03,0,gold)
  globe.rotation.set(-1.14,.24,.42,'ZXY')
  const branches = data.scores.length ? data.scores.slice(0,2) : [1]
  const outputs = branches.map((score,i) => {
    const y = branches.length === 1 ? 0 : i === 0 ? -.83 : .95
    const z = i === 0 ? .1 : -.1
    const bright = !i && !data.unresolved
    const material = bright ? cyan : gold
    const origin: Point = [-1.34,0,0]
    const end: Point = [1.53,y,z]
    const cable: Point[] = [origin,[-.57,.04*y,.1],[.33,.83*y,.15],end]
    path(root,cable,.079,dark)
    path(root,cable.map(([x,h,d]) => [x,h,d+.073]),.026,material)
    for (let j=0;j<4;j++) {
      const segment = group(root,[.6+j*.11,y*(.93+j*.021),.13+(z-.15)*.14*j])
      segment.rotation.y=Math.PI/2
      ring(segment,.11,.029,0, j%2 ? ivory : trim)
    }
    const dial = group(root, end)
    dial.rotation.y = -.18
    core(dial,[0,0,0],.51,i===0 ? ivory : enamel)
    ring(dial,.65,.08,0,dark)
    ring(dial,.76,.018,0,trim)
    marks(dial,.584,.08,40)
    for (let j=0;j<40;j++) {
      const a = j*Math.PI/20
      bead(dial,[Math.sin(a)*.68,Math.cos(a)*.68,.09],.041,j < Math.round(score*40) ? material : enamel)
    }
    if (bright) {
      const track=ring(dial,.87,.022,0,gold)
      track.rotation.set(.88,.24,-.52,'ZXY')
      pulse(dial,[.03,.68,.135],.047)
    }
    return dial
  })
  const hub=group(root,[-.57,0,.07])
  for (let j=0;j<3;j++) {
    const rim=ring(hub,.46-Math.abs(j-1)*.096,.04,0,j===1?ivory:gold)
    rim.rotation.y=1.2
    rim.position.x=(j-1)*.18
  }
  pulse(hub,[0,0,.12],.085)
  return () => [input, outputs[0]]
}
