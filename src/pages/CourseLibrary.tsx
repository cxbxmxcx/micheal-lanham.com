import { Link } from 'react-router'
import { COURSES, lessonCount, watchUrl } from '@/data/courses'
import { FRAMING } from '@/data/diagrams'
import { responsiveImage, loadingProps } from '@/lib/images'
import { LessonHero } from '@/components/helix/CollectionHero'

export default function CourseLibrary() {
  const film = COURSES[0]
  return <div className="hx-wrap pb-20">
    <LessonHero diagram={FRAMING} after={<Link className="text-link mt-2" to={'/courses/' + film.slug + '/#shot-design'}>Shot design lessons <span aria-hidden="true">→</span></Link>}>
      <p className="hx-tag">Free video course · {lessonCount(film)} lessons</p>
      <h1>Learn AI <em>Filmmaking.</em></h1>
      <p className="catalog-lede">Make a short film of your own, from the first line of the script to the final cut. I’ll show you how I made seven films with AI along the way.</p>
      <div className="catalog-links">
        <Link className="btn-primary" to={'/courses/' + film.slug + '/'}>Explore the course <span aria-hidden="true">→</span></Link>
        {film.trailerUrl && <a className="text-link" href={film.trailerUrl}>Watch the trailer <span aria-hidden="true">↗</span></a>}
      </div>
    </LessonHero>
    <div className="catalog-heading"><h2 className="hx-tag">Course details</h2></div>
    <div className="course-grid">
      {COURSES.map((course, index) => <article key={course.slug} className="course-card">
        <img className="course-card-poster" alt="The Learn AI Filmmaking one-sheet, featuring The Traveler; its key art was made with AI" {...responsiveImage('/courses/course-poster.jpg', '(min-width: 640px) 150px, 110px')} {...loadingProps(index === 0 ? 'high' : 'lazy')} />
        <div className="course-card-copy">
          <p className="kicker">Free video course · {lessonCount(course)} videos · 6 Dec 2026 – 25 Feb 2027</p>
          <h3 className="mt-3 text-2xl font-semibold">{course.motto}</h3>
          <p className="mt-3 leading-relaxed text-muted">{course.tagline} One lesson a day on the YouTube channel {course.channelName}, and the free companion to the book of the same name.</p>
          <div className="mt-4 flex flex-wrap gap-x-7">
            <a className="text-link" href={watchUrl(course)}>Watch on YouTube <span aria-hidden="true">↗</span></a>
            <Link to={'/courses/' + course.slug + '/#modules'} className="text-link">Browse the modules <span aria-hidden="true">→</span></Link>
          </div>
        </div>
      </article>)}
    </div>
    <p className="mt-8 max-w-3xl text-sm leading-relaxed text-muted">The videos are free to watch. Some lessons use paid generation services. Check the course requirements and estimated costs before you spend anything.</p>
  </div>
}
