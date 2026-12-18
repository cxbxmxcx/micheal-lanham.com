import { useState } from 'react'
import { Link } from 'react-router'
import { IDEAS, type Idea } from '@/data/ideas'
import IdeaScene from '@/components/helix/IdeaScene'
import SiteGuide from '@/components/helix/SiteGuide'
import { usePageHash } from '@/lib/usePageHash'

function IdeaPanel({ idea, active }: { idea: Idea; active: boolean }) {
  const [step, setStep] = useState(0)
  return <article id={idea.id} tabIndex={-1} className={'hx-panel' + (active ? ' is-active' : '')} aria-label={idea.title}>
    <div className="hx-introduction">
      <p className="hx-tag">{idea.title}</p>
      <h3>{idea.question}</h3>
      <p className="hx-summary">{idea.summary}</p>
    </div>
      <div className="hx-toggle" role="group" aria-label="Compare views">
        {idea.views.map((view, index) => <button key={view.label} type="button" aria-pressed={step === index} onClick={() => setStep(index)}>{view.label}</button>)}
      </div>
    <IdeaScene idea={idea} active={active} step={step} />
    <div className="hx-details">
      <p className="hx-explanation" aria-live="polite">{idea.views[step].caption}</p>
      <div className="hx-go">
        <Link className="hx-resource" to={idea.resource.path}>{idea.resource.title} <span aria-hidden="true">→</span></Link>
        <Link className="trial-link" to={'/research/#' + idea.id}>Try the experiment <span aria-hidden="true">↗</span></Link>
        {active && <SiteGuide idea={idea} step={step} />}
      </div>
      <Link to="/#ideas" className="hx-back">All four ideas <span aria-hidden="true">↑</span></Link>
    </div>
  </article>
}

export default function Ideas() {
  const hash = usePageHash()
  const current = IDEAS.find(idea => hash === '#' + idea.id) ?? IDEAS[0]
  return <section id="ideas" className="observatory hx-ideas" aria-labelledby="ideas-title">
    <div className="hx-wrap" id="lab">
      <h2 id="ideas-title" className="hx-tag">Four ideas behind my work</h2>
      <nav aria-label="Four ideas" className="hx-ideas-nav">
        {IDEAS.map((idea, index) => <Link key={idea.id} to={'/#' + idea.id} aria-current={idea === current ? 'location' : undefined}>
          <img src={'/helix/' + idea.id + '-0.webp'} alt="" width="140" height="100" loading="lazy" />
          <span><small aria-hidden="true">0{index + 1}</small>{idea.title}</span>
        </Link>)}
      </nav>
      {IDEAS.map(idea => <IdeaPanel key={idea.id + (idea === current ? '-active' : '')} idea={idea} active={idea === current} />)}
    </div>
  </section>
}
