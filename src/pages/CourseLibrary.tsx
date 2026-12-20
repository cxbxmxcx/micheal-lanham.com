import { Link } from 'react-router'
import { lessonCount, watchUrl } from '@/data/courses'
import { filmCourse, coursePath } from '@/data/filmmaking'
import { TOOL_DESK } from '@/data/tool-desk'
import { FRAMING } from '@/data/diagrams'
import { LessonHero } from '@/components/helix/CollectionHero'
import FilmShelf from '@/components/film/FilmShelf'
import { CourseStart, ReleaseStrip } from '@/components/film/CourseLinks'

export default function CourseLibrary() {
  return <div className="hx-wrap film-page film-library pb-20">
    <LessonHero diagram={FRAMING} after={<Link className="text-link mt-2" to={coursePath+'#shot-design'}>Shot design lessons <span aria-hidden="true">→</span></Link>}>
      <p className="hx-tag">Free course · {lessonCount(filmCourse)} lessons · {filmCourse.runtime}</p>
      <h1>Learn AI <em>Filmmaking.</em></h1>
      <p className="catalog-lede">Start with three shots and a piece of music. In your first hour, you’ll cut a 15–20 second film. Then I’ll show you how to take a story of your own from script to screen.</p>
      <div className="catalog-links">
        <CourseStart />
        {filmCourse.trailerUrl && <a className="text-link" href={filmCourse.trailerUrl}>Watch the trailer <span aria-hidden="true">↗</span></a>}
      </div>
    </LessonHero>
    <ReleaseStrip />
    <FilmShelf />
    <section className="film-essentials">
      <div>
        <p className="hx-tag">Getting started</p>
        <h2>{filmCourse.motto}</h2>
      </div>
      <div>
        <p>You don’t need coding experience or film school. Bring an idea, an AI assistant and the free version of DaVinci Resolve. The videos are free. Some shots use paid generation credits.</p>
        <div className="catalog-links">
          <Link className="text-link" to={TOOL_DESK.path}>Tools and costs →</Link>
          <a className="text-link" href={watchUrl(filmCourse)}>Watch on YouTube ↗</a>
          <Link className="text-link" to={coursePath}>Full course →</Link>
          <Link className="text-link" to="/films/">Explore my films and music videos →</Link>
        </div>
      </div>
    </section>
  </div>
}
