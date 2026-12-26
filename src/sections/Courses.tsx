import { Link } from 'react-router'
import { filmCourse, filmView, coursePath, traveler } from '@/data/filmmaking'
import { lessonCount } from '@/data/courses'
import { responsiveImage, loadingProps } from '@/lib/images'
import AgentsFeature from '@/components/film/AgentsFeature'
import { CourseStart, PlayIcon } from '@/components/film/CourseLinks'

export default function Courses() {
  return <section id="courses" tabIndex={-1} className="section-space film-home">
    <div className="container-x" data-reveal="up">
      <div className="film-home-copy">
        <p className="hx-tag">Free video course · {lessonCount(filmCourse)} lessons</p>
        <h2>Learn AI <em>Filmmaking.</em></h2>
        <p>How much story can you tell in three shots? Cut your first scene to music, then direct a 45–60 second film of your own.</p>
        <div className="catalog-links">
          <CourseStart view={filmView} />
          <Link className="text-link" to="/courses/">Explore the course <span aria-hidden="true">→</span></Link>
        </div>
      </div>
      <a className="film-home-trailer" href={filmCourse.trailerUrl ?? coursePath}>
        <img alt="" {...responsiveImage(traveler.image,'(max-width: 760px) 92vw, (max-width: 1300px) 48vw, 640px')} {...loadingProps('lazy')} />
        <span className="trailer-caption">
          <span className="round-play"><PlayIcon /></span>
          <span><small className="hx-tag">{filmCourse.trailerUrl ? <>Watch the trailer <span aria-hidden="true">↗</span></> : 'From the film'}</small><strong>The Traveler</strong></span>
        </span>
      </a>
    </div>
    <div className="container-x course-feature" data-reveal="up"><AgentsFeature /></div>
  </section>
}
