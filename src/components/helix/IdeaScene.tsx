import pinPositions from '@/data/idea-pins.json'
import type { Diagram } from '@/data/diagrams'
import { leader } from './leaders'
import StudioFigure from './StudioFigure'

interface Props { idea: Diagram; step: number; active?: boolean }

export default function IdeaScene({ idea, step, active = true }: Props) {
  const { pins } = idea.views[step]
  const positions = pinPositions[idea.id][step]
  return <StudioFigure subject={idea.id} title={idea.title + ' diagram'} active={active} step={step} pins={pins}>
    <img src={'/helix/' + idea.id + '-' + step + '.webp'} loading="lazy" alt={pins.join(' and ')} width="980" height="700" />
    <svg aria-hidden="true" viewBox="0 0 700 500">
      {positions.map(([x, y], i) => <g key={i}><path d={leader(i, x, y)} /><circle r="3.5" cx={x} cy={y} /></g>)}
    </svg>
  </StudioFigure>
}
