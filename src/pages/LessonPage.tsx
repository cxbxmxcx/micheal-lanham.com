import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router'
import { chapterTime, filmCourse, filmLessons, filmView } from '@/data/filmmaking'
import { lessonPage, lessonPageAt, lessonText, loadLessonText, type LessonPageData } from '@/data/lessonPages'
import { BackLink } from '@/components/helix/CollectionHero'
import NotFound from './NotFound'

/** A lesson's own page. The player is in the page from the start, unlike the course
 * page's: Google only lists a video it can load without a click. */
function Lesson({ page }: { page: LessonPageData }) {
  const { lesson, videoId, watch } = page
  const screen = useRef<HTMLDivElement>(null)
  const [start, setStart] = useState<number>()
  const [text, setText] = useState(() => lessonText(lesson.code))
  useEffect(() => {
    let open = true
    // The published page carries its own text, so opening it afresh always works.
    loadLessonText(lesson.code).then(loaded => { if (open) setText(loaded) }, () => { if (open) window.location.reload() })
    return () => { open = false }
  }, [lesson.code])
  const place = filmLessons.indexOf(lesson)
  const near = [filmLessons[place - 1], filmLessons[place + 1]].map(item => item?.links.youtube ? item : undefined)
  const [previous, next] = near
  const to = (item: typeof lesson) => lessonPage(item)?.path ?? filmView.lessonPath(item.code)
  const from = start === undefined ? '?rel=0' : '?rel=0&autoplay=1&start=' + start
  const stepTitle = (title: string, code?: string) => {
    const target = filmLessons.find(item => item.code === code)
    return target?.links.youtube ? <Link className="inline-link" to={to(target)}>{title}</Link> : title
  }
  return <article className="hx-wrap film-page lesson-page pb-20">
    <header className="course-mast"><BackLink to={filmView.path}>{filmCourse.title}</BackLink></header>
    <div className="lesson-watch">
      <div className="lesson-screen" ref={screen} tabIndex={-1}>
        <iframe key={start ?? 'cued'} title={'Video: ' + page.title} src={'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(videoId) + from}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
      </div>
      <div className="player-copy">
        <p className="hx-tag">Lesson {lesson.code} · {lesson.module.title}</p>
        <h1>{page.title}</h1>
        <p>{page.lede}</p>
        <div className="player-resources">
          <a className="text-link" href={watch}>Watch on YouTube <span aria-hidden="true">↗</span></a>
          {lesson.links.files && <a className="text-link" href={lesson.links.files}>Lesson files <span aria-hidden="true">↗</span></a>}
          <a className="text-link" href="#transcript">Transcript <span aria-hidden="true">↓</span></a>
        </div>
        <p className="lesson-facts">Free video, {page.length}. One of {filmLessons.length} lessons in <Link className="inline-link" to={filmView.path}>{filmCourse.title}</Link>.</p>
      </div>
    </div>
    {text && <>
      <div className="lesson-notes">
        <section aria-labelledby="steps-title">
          <h2 id="steps-title">{text.steps.title}</h2>
          <ol className="lesson-steps">{text.steps.items.map(step => <li key={step.title}><strong>{stepTitle(step.title, step.lesson)}</strong><p>{step.text}</p></li>)}</ol>
        </section>
        {text.prompts && <div className="lesson-prompts">{text.prompts.map((prompt, number) => <section key={prompt.title} aria-labelledby={'prompt-' + number}>
          <h2 id={'prompt-' + number}>{prompt.title}</h2>
          <p>{prompt.intro}</p>
          <div className="lesson-prompt">{prompt.parts.map((part, line) => <p key={line}>{part}</p>)}</div>
        </section>)}</div>}
        <section aria-labelledby="notes-title">
          <h2 id="notes-title">{text.notes.title}</h2>
          <ul>{text.notes.items.map(item => <li key={item}>{item}</li>)}</ul>
        </section>
      </div>
      <section className="lesson-transcript" id="transcript" aria-labelledby="transcript-title">
        <h2 id="transcript-title">Transcript</h2>
        <p>Choose a time to play the video from there.</p>
        {text.chapters.map(chapter => <section key={chapter.seconds}>
          <h3><a href={watch + '&t=' + chapter.seconds + 's'} aria-label={'Play from ' + chapterTime(chapter.seconds) + ', ' + chapter.title}
            onClick={event => { event.preventDefault(); setStart(chapter.seconds); screen.current?.focus({ preventScroll: true }); screen.current?.scrollIntoView({ block: 'center' }) }}>{chapterTime(chapter.seconds)}</a> {chapter.title}</h3>
          {chapter.text.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
        </section>)}
      </section>
    </>}
    <nav className="lesson-near" aria-label="More lessons">
      {previous && <Link className="text-link" to={to(previous)}><span aria-hidden="true">←</span> {previous.code} {previous.title}</Link>}
      {next && <Link className="text-link" to={to(next)}>{next.code} {next.title} <span aria-hidden="true">→</span></Link>}
      <Link className="text-link" to={filmView.path + '#modules'}>All {filmLessons.length} lessons <span aria-hidden="true">→</span></Link>
    </nav>
  </article>
}

export default function LessonPage() {
  const { slug, lesson } = useParams()
  const page = lessonPageAt('/courses/' + slug + '/' + lesson + '/')
  return page ? <Lesson key={page.path} page={page} /> : <NotFound />
}
