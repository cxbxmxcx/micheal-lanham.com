import { useMemo } from 'react'
import type { Answer } from '@/lib/helix'
import { TOPICS } from '@/data/guideTopics'
import type { GuideDisplay } from './routeModel'
import StudioFigure from './StudioFigure'

function RouteStill({scores, unresolved}:GuideDisplay) {
  const branches = scores.length ? scores : [1]
  return <svg viewBox="0 0 700 500" aria-hidden="true" className="route-still">
    <path d="M22 58H155L162 248" /><path d={'M678 442H545L524 '+(branches.length===1?250:346)} />
    {branches.map((score,i)=>{
      const y=branches.length===1?250:i===0?346:154
      const color=!i && !unresolved?'var(--hx-cyan)':'var(--hx-gold)'
      return <g key={i} style={{stroke:color}}>
        <path d={'M162 248 C355 248 350 '+y+' 524 '+y} strokeWidth="5" />
        <circle cx="524" cy={y} r="76" />
        <circle cx="524" cy={y} r="68" pathLength="1" strokeDasharray={score+' 1'} strokeWidth="9" transform={'rotate(-90 524 '+y+')'} />
        <circle cx="524" cy={y} r="49" />
        {!scores.length && <circle cx="524" cy={y} r="21" strokeWidth="5" />}
        {scores.length>0 && <text x="524" y={y+7} textAnchor="middle" style={{fill:color,stroke:'none',font:'500 20px var(--hx-mono)'}}>{score.toFixed(2)}</text>}
      </g>
    })}
    <circle cx="162" cy="248" r="84" /><circle cx="162" cy="248" r="72" strokeWidth="4" strokeDasharray="3 7" />
    <circle cx="162" cy="248" r="53" /><circle cx="162" cy="248" r="34" strokeWidth="8" />
    <circle cx="162" cy="248" r="15" style={{fill:'var(--hx-cyan)'}} />
  </svg>
}

export default function GuideRoute({answer}: {answer: Answer}) {
  const { route } = answer
  const subject = useMemo(() => ({
    scores:route.matches.slice(0,2).map(match=>match.score),
    unresolved:route.intent==='unknown'||route.intent==='clarify',
  }), [route])
  const label = subject.unresolved ? 'Ask again' : route.method === 'memory' ? 'Saved choice'
    : route.method === 'tool' ? 'Site source' : TOPICS[route.intent === 'clarify' ? 'unknown' : route.intent][0]
  const description = !subject.scores.length ? 'One route leads straight to the source.'
    : 'The dials measure how closely the topics match. ' + (subject.unresolved ? 'Neither route was selected.' : 'The cyan path leads to the first match.')
  return <div className="route-view">
    <StudioFigure title="How the guide routed this question" subject={subject} step={0} pins={['Question',label]}>
      <RouteStill {...subject}/>
    </StudioFigure>
    <p className="guide-meta">{description}</p>
  </div>
}
