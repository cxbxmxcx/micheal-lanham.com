import { Link } from 'react-router'
import { PUBLISHED_BOOKS } from '@/data/books'
import { DEMOS } from '@/data/demos'
import CountUp from '@/components/CountUp'
import SiteGuide from '@/components/helix/SiteGuide'
import { responsiveImage } from '@/lib/images'
import '@/helix.css'

export default function Hero() {
  return <section id="top" className="observatory">
    <div className="hx-wrap hx-intro">
      <div className="hx-copy">
        <div className="hx-author">
          <img alt="Micheal Lanham" {...responsiveImage('/micheal-lanham.png', '76px')} />
          <div>
            <p className="hx-tag">Author &amp; software developer</p>
            <div className="hero-proof">
              <dl className="hero-facts">
                <div><dt>published books</dt><dd><CountUp value={PUBLISHED_BOOKS.length} /></dd></div>
                <div><dt>years in software</dt><dd><CountUp value={20} suffix="+" /></dd></div>
                <div><dt>concept games</dt><dd><CountUp value={DEMOS.filter(demo => demo.engine).length} /></dd></div>
              </dl>
            </div>
          </div>
        </div>
        <h1>I build AI agents.<br />I teach you <em>how.</em></h1>
        <p className="hx-lede">I’m Micheal Lanham, author of <Link to="/books/ai-agents-in-action-second-edition/">AI Agents in Action</Link>. I started using neural networks in games around 2000. Today I teach developers how to build agents and test whether they’re getting better.</p>
        <div className="hx-actions">
          <Link className="hx-primary" to="/#ideas">Explore in 3D <span aria-hidden="true">↓</span></Link>
          <Link to="/books/">Browse my books <span aria-hidden="true">→</span></Link>
        </div>
        <div className="guide-entry"><SiteGuide welcome /><Link to="/research/">See how it learns <span aria-hidden="true">↗</span></Link></div>
      </div>
      <div className="hx-art">
        <img src="/helix/nautilus.webp" alt="A mechanical nautilus with a spiral shell revealing branching circuits" width="1402" height="1122" fetchPriority="high" />
      </div>
    </div>
  </section>
}
