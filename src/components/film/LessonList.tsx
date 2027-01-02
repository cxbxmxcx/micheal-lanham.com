import { useLayoutEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { lessonName, lessonTag, type CourseView, type ViewLesson } from '@/data/courseView'
import { usePageHash } from '@/lib/usePageHash'
import { lessonPage } from '@/data/lessonPages'

function match(lesson: ViewLesson, query: string) {
  const number = query.match(/^(?:lesson\s*)?(\d+\.(?:\d+|q))$/)
  if (number) return number[1] === lesson.code.toLowerCase()
  const text = [lesson.code, lesson.title, lesson.module.title, lesson.module.code].join(' ').toLowerCase()
  return query.split(/\s+/).every(term => text.includes(term))
}

function Entry({lesson,path,current,complete}: {lesson: ViewLesson; path:string; current:boolean; complete:boolean}) {
  const {code, title, date, links} = lesson
  const name = lessonName(lesson)
  const page = lessonPage(lesson)
  return <li id={!current && links.youtube ? 'lesson-'+code : undefined} aria-current={current ? 'step' : undefined}>
    <span className="lesson-code">{lessonTag(lesson)}</span>
    {links.youtube ?
      <Link to={path} className="lesson-name">{title}
        {complete && <span className="lesson-tick"><span aria-hidden="true"> ✓</span><span className="sr-only"> completed</span></span>}
      </Link> : <span className="lesson-name">{title}</span>}
    <span className="lesson-date">{date}</span>
    {(links.youtube || links.files || links.drive) && <span className="lesson-links">
      {links.youtube && <a className="lesson-link" href={links.youtube} aria-label={'Watch '+name+' on YouTube'}>Watch <span aria-hidden="true">↗</span></a>}
      {links.files && <a className="lesson-link" href={links.files} aria-label={'Files for '+name+' on GitHub'}>Files <span aria-hidden="true">↗</span></a>}
      {links.drive && <a className="lesson-link" href={links.drive} target="_blank" rel="noopener noreferrer" aria-label={'Download '+name+' from Google Drive'}>Download <span aria-hidden="true">↗</span></a>}
    </span>}
    {page && <Link className="lesson-read" to={page.path} aria-label={'Notes and transcript for '+name}>Notes and transcript <span aria-hidden="true">→</span></Link>}
  </li>
}

interface ListProps { view: CourseView; current?: ViewLesson; completed: string[] }

export default function LessonList({view,current,completed}: ListProps) {
  const {course, lessons, playable, upcoming, moduleId} = view
  const [query,setQuery] = useState('')
  const [now,setNow] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const hash = usePageHash()
  const {key} = useLocation()
  const term = query.trim().toLowerCase()
  const filtering = now || Boolean(term)
  const visible = course.modules.map(module => {
    const group = lessons.filter(lesson => lesson.module===module)
    return {
      module,
      rows: group.filter(lesson => (!now || lesson.links.youtube) && match(lesson,term)),
      total: group.length,
      live: group.filter(lesson => lesson.links.youtube).length,
    }
  }).filter(group => group.rows.length)
  const count = visible.reduce((total, group)=>total + group.rows.length,0)

  // Native details can be closed by hand. Following the same link again
  // needs to reopen that module before the layout scrolls to its heading.
  useLayoutEffect(() => {
    const module = course.modules.find(m => hash === '#'+moduleId(m))
    if (!module) return
    const target = document.getElementById(moduleId(module))
    if (target instanceof HTMLDetailsElement) target.open = true
  }, [course,moduleId,hash,key])

  return <div className="curriculum" id="modules" tabIndex={-1}>
    <div className="plan-heading"><h2>Course lessons</h2><span>{playable.length || !upcoming ? playable.length+' of '+lessons.length+' available' : 'From '+upcoming.date}</span></div>
    <div className="lesson-filters film-interactive">
      <div className="lesson-search">
        <svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" fill="none" strokeWidth="2"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
        <input ref={input} type="search" aria-label="Find a lesson" placeholder="Find a lesson by title or number" value={query} onChange={e=>setQuery(e.target.value)}/>
        {query && <button aria-label="Clear search" onClick={()=>{setQuery('');input.current?.focus()}}>×</button>}
      </div>
      {playable.length>0 && <button className="lesson-filter" aria-pressed={now} onClick={()=>setNow(!now)}><span aria-hidden="true">{now?'✓':'+'}</span> Available now</button>}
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
            <ul className="lesson-list">{rows.map(lesson=><Entry key={lesson.code} lesson={lesson} path={view.lessonPath(lesson.code)} current={current===lesson} complete={completed.includes(lesson.code)} />)}</ul>
          </div>
        </details>
      })}
    </div>
    <p className="course-download-note">{view.downloads} {upcoming && view.beforeRelease}</p>
  </div>
}
