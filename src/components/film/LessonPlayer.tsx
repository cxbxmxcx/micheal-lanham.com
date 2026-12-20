import { useState } from 'react'
import { Link } from 'react-router'
import { filmLessons, lessonPath, moduleArt, moduleId, playable, type FilmLesson } from '@/data/filmmaking'
import { filmExercises } from '@/data/filmExercises'
import { loadingProps, responsiveImage } from '@/lib/images'
import { useFilmProgress } from '@/lib/useFilmProgress'
import { PlayIcon } from './CourseLinks'

export function CourseProgress() {
  const { completed, temporary, reset } = useFilmProgress()
  const [confirm, setConfirm] = useState(false)
  return <div className="course-progress">
    <div>
      <span role="status">{completed.length} of {filmLessons.length} complete</span>
      <progress max={filmLessons.length} value={completed.length} aria-label="Course progress" />
    </div>
    <small>{temporary ? 'Saved in this tab only' : 'On this device'}</small>
    {completed.length>0 && (confirm ? <>
      <button onClick={()=>{reset();setConfirm(false)}}>Confirm reset</button>
      <button onClick={()=>setConfirm(false)}>Cancel</button>
    </> : <button onClick={()=>setConfirm(true)}>Clear progress</button>)}
  </div>
}

function Screen({lesson}: {lesson: FilmLesson}) {
  const [playing,setPlaying] = useState(false)
  const image = moduleArt(lesson.module)
  const id = lesson.links.youtube && new URL(lesson.links.youtube).searchParams.get('v')
  const title = 'Play lesson ' + lesson.code + ' · ' + lesson.title
  return <div className="lesson-screen">
    {id && playing ?
      <iframe title={title} src={'https://www.youtube-nocookie.com/embed/'+encodeURIComponent(id)+'?autoplay=1&rel=0'}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
      : <>
        <img alt={image.alt} {...responsiveImage(image.image,'(max-width: 840px) 92vw, (max-width: 1600px) 53vw, 840px')} {...loadingProps('high')} />
        <div className="screen-credit">{image.label} · {image.title}</div>
        {id && <button className="film-interactive" aria-label={title} onClick={()=>setPlaying(true)}>
          <span className="round-play"><PlayIcon /></span>
        </button>}
      </>}
  </div>
}

interface PlayerProps { lesson:FilmLesson; onToggle:()=>void; complete:boolean }

export default function LessonPlayer({lesson, onToggle, complete}:PlayerProps) {
  const index = playable.indexOf(lesson)
  const previous = playable[index-1]
  const next = playable[index+1]
  const { module, links } = lesson
  return <div className="course-player" id={'lesson-'+lesson.code} tabIndex={-1}>
    <Screen key={lesson.code} lesson={lesson} />
    <div className="player-copy">
      <p className="hx-tag">Lesson {lesson.code} · {module.title}</p>
      <h2>{lesson.title}</h2>
      <p>{filmExercises[lesson.code] ?? module.outcome}</p>
      <div className="player-resources">
        <a className="text-link" href={links.youtube}>Watch on YouTube <span aria-hidden="true">↗</span></a>
        {links.drive && <a className="text-link" href={links.drive} target="_blank" rel="noopener noreferrer">Lesson files <span aria-hidden="true">↗</span></a>}
      </div>
      <div className="player-steps">
        <button className="btn-primary film-interactive" aria-pressed={complete} onClick={onToggle}>
          <span aria-hidden="true">{complete ? '✓' : '○'}</span> {complete ? 'Completed' : 'Mark complete'}
        </button>
        {next ? <Link to={lessonPath(next.code)} className="text-link">Next lesson <span aria-hidden="true">→</span></Link>
          : <Link to={'#'+moduleId(module)} className="text-link">Module schedule <span aria-hidden="true">↓</span></Link>}
      </div>
      <div className="player-navigation">
        {previous && <Link to={lessonPath(previous.code)} aria-label="Previous lesson"><span aria-hidden="true">←</span> Previous</Link>}
        <Link to="#modules">All lessons <span aria-hidden="true">↓</span></Link>
        <Link to="#films">Film chapters <span aria-hidden="true">↓</span></Link>
      </div>
    </div>
  </div>
}
