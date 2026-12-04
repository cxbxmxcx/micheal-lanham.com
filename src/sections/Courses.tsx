import { Link } from 'react-router'
import SectionShell from '@/components/SectionShell'
import { COURSES, lessonCount } from '@/data/courses'

const course = COURSES[0]

export default function Courses() {
  return <SectionShell id="courses" kicker="Free video course" title="Learn AI Filmmaking, one lesson a day." lede={`Make one short film of your own, 45–60 seconds, from logline to premiere, with AI at every stage. ${lessonCount(course)} videos on YouTube, free, from 6 December 2026. The companion to the book of the same name.`}>
    <p className="course-motto">{course.motto}</p>
    <div className="mt-6 flex flex-wrap gap-x-8 gap-y-2">
      <Link className="text-link" to={`/courses/${course.slug}/`}>Explore the course <span aria-hidden="true">→</span></Link>
      <Link className="text-link" to="/books/learn-ai-filmmaking/">About the book <span aria-hidden="true">→</span></Link>
    </div>
  </SectionShell>
}
