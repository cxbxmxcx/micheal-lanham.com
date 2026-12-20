import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { useFilmProgress } from '@/lib/useFilmProgress'
import { usePageHash } from '@/lib/usePageHash'
import { filmCourse, filmLessons, moduleId, playable, upcoming } from '@/data/filmmaking'
import { watchUrl } from '@/data/courses'
import { TOOL_DESK } from '@/data/tool-desk'
import { responsiveImage, loadingProps } from '@/lib/images'
import { FRAMING } from '@/data/diagrams'
import { BackLink, LessonHero } from '@/components/helix/CollectionHero'
import FilmShelf from '@/components/film/FilmShelf'
import LessonList from '@/components/film/LessonList'
import LessonPlayer, { CourseProgress } from '@/components/film/LessonPlayer'
import NotFound from './NotFound'

const POSTER_ALT = 'The course one-sheet: a man runs out of a pocket watch whose face opens into a glowing blue portal, with a tyrannosaur in a jungle, a Roman arena and a desert caravan behind him. It reads “The Bearded AI Guy presents — Models make shots. You make the film. — Learn AI Filmmaking — Featuring The Traveler — a free video course, one lesson a day from 6 December 2026”, with a billing block noting the key art was made with AI.'

function CourseResources() {
  return <section className="film-resources" id="resources" aria-labelledby="resources-title">
    <figure className="onesheet">
      <a className="onesheet-link" href={filmCourse.trailerUrl ?? filmCourse.channelUrl}>
        <img alt={POSTER_ALT} {...responsiveImage('/courses/course-poster.jpg', '272px')} {...loadingProps('lazy')} />
        <span className="onesheet-cta">{filmCourse.trailerUrl ? 'Watch the trailer' : 'Watch on YouTube'} <span aria-hidden="true">↗</span></span>
      </a>
      <figcaption>Course poster featuring The Traveler. Key art made with AI.</figcaption>
    </figure>
    <div>
      <p className="hx-tag">Before you shoot</p>
      <h2 id="resources-title">What you need</h2>
      <p>Bring a story idea, an AI assistant and the free version of DaVinci Resolve. You can follow along without coding or film school.</p>
      <p>The videos are free. For generation credits, the course estimates $25–45 on a budget or $100–170 on the standard path. Resolve Studio is optional. Its MCP connection lets your assistant edit, composite and grade in Resolve.</p>
      <Link className="text-link" to={TOOL_DESK.path}>Tool Desk: current tools and prices <span aria-hidden="true">→</span></Link>
    </div>
    <div>
      <p className="hx-tag">Course resources</p>
      <h2>How it runs</h2>
      <p>{filmLessons.length} videos, {filmCourse.modules.length} modules, {filmCourse.runtime}. {filmCourse.schedule}</p>
      <div className="resource-links">
        <a className="text-link" href={watchUrl(filmCourse)}>Course playlist ↗</a>
        <a className="text-link" href={filmCourse.channelUrl}>{filmCourse.channelName} on YouTube ↗</a>
        <a className="text-link" href={filmCourse.resourcesUrl}>Prompt templates and files on GitHub ↗</a>
        <Link className="text-link" to={'/books/'+filmCourse.bookSlug+'/'}>Companion book in development at BPB →</Link>
        <a className="text-link" href={filmCourse.articlesUrl}>The original seven single-prompt films ↗</a>
        <a className="text-link" href={filmCourse.articlesRepoUrl}>Article series on GitHub ↗</a>
      </div>
    </div>
  </section>
}

export default function CourseDetail() {
  const { slug } = useParams()
  const hash = usePageHash()
  const { completed, resume, toggle } = useFilmProgress()
  // A section link changes the fragment too. Keep the selected video mounted
  // across those jumps and when the learner changes their completion status.
  const [held,setHeld] = useState<string>()
  if (slug !== filmCourse.slug) return <NotFound />
  const requested = filmLessons.find(lesson => '#lesson-'+lesson.code === hash)
  if (requested?.links.youtube && requested.code !== held) setHeld(requested.code)
  const current = playable.find(lesson=>lesson.code===held) ?? resume
  const moduleTarget = filmCourse.modules.some(module => hash === '#'+moduleId(module))
  return <article className="hx-wrap film-page film-detail pb-20">
    <header className="course-mast">
      <BackLink to="/courses/">Courses</BackLink>
      <h1>{filmCourse.title}</h1>
      <CourseProgress />
    </header>
    {requested && !requested.links.youtube && <p className="lesson-pending" id={'lesson-'+requested.code}>Lesson {requested.code} · {requested.title} is scheduled for {requested.date}. <Link className="text-link" to={'#'+moduleId(requested.module)}>See the schedule →</Link></p>}
    {current ? <LessonPlayer lesson={current} complete={completed.includes(current.code)} onToggle={()=>{setHeld(current.code);toggle(current.code)}} />
      : <p>The course starts {upcoming?.date}. <Link className="text-link" to="#modules">Browse the modules →</Link></p>}
    <div className="course-workspace">
      <LessonList key={moduleTarget ? hash : 'lessons'} current={current} completed={completed} />
      <aside className="shot-practice" aria-label="Framing exercise">
        <LessonHero diagram={FRAMING} after={<Link className="text-link" to="#shot-design">Shot design lessons <span aria-hidden="true">→</span></Link>}>
          <p className="hx-tag">Try it in 3D</p>
          <h2>Frame the chase</h2>
        </LessonHero>
        <Link to="#resources" className="resources-jump">Tools, costs and resources <span aria-hidden="true">↓</span></Link>
      </aside>
    </div>
    <FilmShelf />
    <CourseResources />
  </article>
}
