import { Link } from 'react-router'
import type { CourseView } from '@/data/courseView'
import { useCourseProgress } from '@/lib/useCourseProgress'
import { loadingProps, responsiveImage } from '@/lib/images'

export function PlayIcon() {
  return <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
    <path d="M6 4.5a1 1 0 0 1 1.51-.86l12.55 7.5a1 1 0 0 1 0 1.72l-12.55 7.5A1 1 0 0 1 6 19.5Z" />
  </svg>
}

export function CourseStart({ view }: { view: CourseView }) {
  const { completed, resume, caughtUp } = useCourseProgress(view)
  if (!resume) return <Link className="btn-primary" to={view.path+'#modules'}>See the schedule</Link>
  const action = caughtUp ? 'Review' : completed.length ? 'Continue' : 'Start'
  return <Link className="btn-primary" to={view.lessonPath(resume.code)}>
    <PlayIcon />{action} lesson {resume.code}
  </Link>
}

export function ReleaseStrip({ view }: { view: CourseView }) {
  const { latest, upcoming, path } = view
  const image = latest && view.art(latest.module)
  return <div className="release-strip">
    {latest && image && <Link className="release-current" to={view.lessonPath(latest.code)}>
      <img {...responsiveImage(image.image,'116px')} {...loadingProps('lazy')} alt="" />
      <span><small className="hx-tag">Latest lesson · {latest.code}</small>
        <strong>{latest.title} <span aria-hidden="true">→</span></strong></span>
    </Link>}
    <div className="release-future">
      <small className="hx-tag">{upcoming ? 'Coming '+upcoming.date : 'Full course'}</small>
      <p>{upcoming ? upcoming.title : 'All lessons released'}</p>
    </div>
    <Link className="release-total" to={path+'#modules'}>
      <span>{view.playable.length} of {view.lessons.length} available</span>
      <strong>Browse lessons <span aria-hidden="true">→</span></strong>
    </Link>
  </div>
}
