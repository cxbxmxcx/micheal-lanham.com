import { useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import type { CourseView } from '@/data/courseView'
import { lessonName } from '@/data/courseView'
import { useCourseProgress } from '@/lib/useCourseProgress'
import { usePageHash } from '@/lib/usePageHash'
import { BackLink } from '@/components/helix/CollectionHero'
import LessonList from './LessonList'
import LessonPlayer, { CourseProgress } from './LessonPlayer'

interface PageProps {
  view: CourseView
  /** Shown in the player's place until the first lesson is out. */
  opening: ReactNode
  aside: ReactNode
  children: ReactNode
}

/** The page every course shares: the player, the lessons, then the course's own sections. */
export default function CoursePage({ view, opening, aside, children }: PageProps) {
  const { course, lessons, playable, moduleId } = view
  const hash = usePageHash()
  const { completed, resume, toggle } = useCourseProgress(view)
  // A section link changes the fragment too. Keep the selected video mounted
  // across those jumps and when the learner changes their completion status.
  const [held,setHeld] = useState<string>()
  const requested = lessons.find(lesson => '#lesson-'+lesson.code === hash)
  if (requested?.links.youtube && requested.code !== held) setHeld(requested.code)
  const current = playable.find(lesson=>lesson.code===held) ?? resume
  const moduleTarget = course.modules.some(module => hash === '#'+moduleId(module))
  const name = requested && lessonName(requested)
  return <article className="hx-wrap film-page film-detail pb-20">
    <header className="course-mast">
      <BackLink to="/courses/">Courses</BackLink>
      <h1>{course.title}</h1>
      {playable.length>0 && <CourseProgress view={view} />}
    </header>
    {requested && name && !requested.links.youtube && <p className="lesson-pending" id={'lesson-'+requested.code}>{name === requested.title ? name : 'Lesson '+requested.code+' · '+requested.title} is scheduled for {requested.date}. <Link className="text-link" to={'#'+moduleId(requested.module)}>See the schedule →</Link></p>}
    {current ? <LessonPlayer view={view} lesson={current} complete={completed.includes(current.code)} onToggle={()=>{setHeld(current.code);toggle(current.code)}} /> : opening}
    <div className="course-workspace">
      <LessonList key={moduleTarget ? hash : 'lessons'} view={view} current={current} completed={completed} />
      {aside}
    </div>
    {children}
  </article>
}
