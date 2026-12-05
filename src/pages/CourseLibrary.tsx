import { Link } from 'react-router'
import { COURSES, lessonCount } from '@/data/courses'
import { responsiveImage, loadingProps } from '@/lib/images'
import PageIntro from '@/components/PageIntro'

export default function CourseLibrary() {
  return <div className="container-x pb-20">
    <PageIntro kicker="The courses" title="Learn by making."><p>Free video courses on YouTube that pair with the books. Each one ends with something you made yourself.</p></PageIntro>
    <div className="course-grid">
      {COURSES.map((course, index) => <article key={course.slug} className="course-card">
        <img className="course-card-poster" alt="The Learn AI Filmmaking one-sheet, featuring The Traveler; its key art was made with AI" {...responsiveImage('/courses/course-poster.jpg', '(min-width: 640px) 150px, 110px')} {...loadingProps(index === 0 ? 'high' : 'lazy')} />
        <div className="course-card-copy">
          <p className="kicker">Free video course · {lessonCount(course)} videos · 6 Dec 2026 – 25 Feb 2027</p>
          <h2 className="font-display text-2xl font-semibold">{course.title}</h2>
          <p className="mt-3 leading-relaxed text-muted">{course.tagline} One lesson a day on the YouTube channel {course.channelName}, and the free companion to the book of the same name.</p>
          <p className="mt-3 text-sm leading-relaxed text-ink">{course.motto}</p>
          <Link to={`/courses/${course.slug}/`} className="text-link mt-auto pt-6">Explore the course <span aria-hidden="true">→</span></Link>
        </div>
      </article>)}
    </div>
    <p className="mt-10 max-w-3xl text-sm leading-relaxed text-muted">Courses are free to watch. Some lessons use paid generation services; each course says what it needs and what the options cost before you spend anything.</p>
  </div>
}
