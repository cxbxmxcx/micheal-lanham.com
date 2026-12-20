import { useLayoutEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { filmCourse, filmLessons, lessonPath, moduleId, playable, type FilmLesson } from '@/data/filmmaking'
import { isReleased } from '@/data/courses'
import { usePageHash } from '@/lib/usePageHash'

const groups = filmCourse.modules.map(module => ({
  module, lessons:filmLessons.filter(lesson => lesson.module===module),
}))

function match(lesson: FilmLesson, query: string) {
  const number = query.match(/^(?:lesson\s*)?(\d+\.\d+)$/)
  if (number) return number[1] === lesson.code
  const text = [lesson.code, lesson.title, lesson.module.title, lesson.module.code].join(' ').toLowerCase()
  return query.split(/\s+/).every(term => text.includes(term))
}

function Entry({lesson,current,complete}: {lesson: FilmLesson; current:boolean; complete:boolean}) {
  const {code, title, date, links} = lesson
  return <li id={!current && links.youtube ? 'lesson-'+code : undefined} aria-current={current ? 'step' : undefined}>
    <span className="lesson-code">{code}</span>
    {links.youtube ?
      <Link to={lessonPath(code)} className="lesson-name">{title}
        {complete && <span className="lesson-tick"><span aria-hidden="true"> ✓</span><span className="sr-only"> completed</span></span>}
      </Link> : <span className="lesson-name">{title}</span>}
    <span className="lesson-date">{date}</span>
    {(links.youtube || links.drive) && <span className="lesson-links">
      {links.youtube && <a className="lesson-link" href={links.youtube} aria-label={'Watch lesson '+code+' on YouTube'}>Watch <span aria-hidden="true">↗</span></a>}
      {links.drive && <a className="lesson-link" href={links.drive} target="_blank" rel="noopener noreferrer" aria-label={'Download lesson '+code+' files from Google Drive'}>Download <span aria-hidden="true">↗</span></a>}
    </span>}
  </li>
}

interface ListProps { current?: FilmLesson; completed: string[] }

export default function LessonList({current,completed}: ListProps) {
  const [query,setQuery] = useState('')
  const [now,setNow] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const hash = usePageHash()
  const {key} = useLocation()
  const term = query.trim().toLowerCase()
  const filtering = now || Boolean(term)
  const visible = groups.map(({module, lessons}) => ({
    module,
    rows: lessons.filter(lesson => (!now || lesson.links.youtube) && match(lesson,term)),
    total: lessons.length,
    live: lessons.filter(lesson => lesson.links.youtube).length,
  })).filter(group => group.rows.length)
  const count = visible.reduce((total, group)=>total + group.rows.length,0)

  // Native details can be closed by hand. Following the same link again
  // needs to reopen that module before the layout scrolls to its heading.
  useLayoutEffect(() => {
    const module = filmCourse.modules.find(m => hash === '#'+moduleId(m))
    if (!module) return
    const target = document.getElementById(moduleId(module))
    if (target instanceof HTMLDetailsElement) target.open = true
  }, [hash,key])

  return <div className="curriculum" id="modules" tabIndex={-1}>
    <div className="plan-heading"><h2>Course lessons</h2><span>{playable.length} of {filmLessons.length} available</span></div>
    <div className="lesson-filters film-interactive">
      <div className="lesson-search">
        <svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" fill="none" strokeWidth="2"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
        <input ref={input} type="search" aria-label="Find a lesson" placeholder="Find a lesson by title or number" value={query} onChange={e=>setQuery(e.target.value)}/>
        {query && <button aria-label="Clear search" onClick={()=>{setQuery('');input.current?.focus()}}>×</button>}
      </div>
      <button className="lesson-filter" aria-pressed={now} onClick={()=>setNow(!now)}><span aria-hidden="true">{now?'✓':'+'}</span> Available now</button>
    </div>
    <div role="status" className="lesson-stats">
      {filtering && (count ? count+' '+(count===1?'lesson':'lessons')+' found' : 'No lessons match. Try a different title or number.')}
    </div>
    <div className="module-plan">
      {visible.map(({module, rows, total, live})=>{
        const active = current?.module===module
        const id = moduleId(module)
        return <details key={id+'-'+term+'-'+now} id={id} open={filtering || active}>
          <summary>
            <span className="module-code">{module.code}</span>
            <span className="module-name"><strong>{module.title}</strong><span>{module.dates}</span></span>
            <span className={'module-meta'+(live?' is-out':'')}>{filtering ? rows.length+' found' : live === total ? total+' available' : live ? live+' of '+total+' available' : total+' scheduled'}</span>
          </summary>
          <div className="module-body">
            <p>{module.outcome}</p>
            {module.note && <p>{module.note}</p>}
            <ul className="lesson-list">{rows.map(lesson=><Entry key={lesson.code} lesson={lesson} current={current===lesson} complete={completed.includes(lesson.code)} />)}</ul>
          </div>
        </details>
      })}
    </div>
    <p className="course-download-note">Videos, captions and templates download here, from the lesson’s public Google Drive folder. {filmLessons.some(lesson=>!isReleased(lesson)) && 'Watch and download links appear on release day.'}</p>
  </div>
}
