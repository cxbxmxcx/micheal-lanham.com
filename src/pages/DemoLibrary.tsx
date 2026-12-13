import { useState } from 'react'
import { Link } from 'react-router'
import { LessonHero, Pager } from '@/components/helix/CollectionHero'
import { DEMO_DIAGRAMS } from '@/data/diagrams'
import DemoPreview from '@/components/DemoPreview'
import { DEMOS } from '@/data/demos'

export default function DemoLibrary() {
  const [index, select] = useState(0)
  const featured = DEMOS[index]
  const others = DEMOS.filter(demo => demo !== featured)
  return <div className="hx-wrap lab-library">
    <section className="demo-preview-featured" aria-label="Featured demo">
      <LessonHero diagram={DEMO_DIAGRAMS[featured.slug]}>
        <div className="catalog-row">
          <p className="hx-tag">Interactive demos</p>
          <Pager name="demo" index={index} total={DEMOS.length} select={select} />
        </div>
        <div aria-live="polite" aria-atomic="true">
          <h1>{featured.title}</h1>
          <p className="catalog-lede">{featured.description}</p>
          <p className="catalog-meta">{featured.duration} · {featured.device}</p>
        </div>
        <div className="catalog-links">
          {featured.kind === 'Browser' && <a className="btn-primary" href={featured.playUrl}>Play {featured.title}</a>}
          <Link className={featured.kind === 'Browser' ? 'text-link' : 'btn-primary'} to={'/demos/' + featured.slug + '/'}>Explore {featured.title} <span aria-hidden="true">→</span></Link>
        </div>
      </LessonHero>
    </section>
    <div className="catalog-heading"><h2 className="hx-tag">More interactive demos</h2></div>
    <div className="lab-library-grid" data-reveal="stagger">
      {others.map(demo => <DemoPreview key={demo.slug} demo={demo} />)}
    </div>
  </div>
}
