import { Link, useParams } from 'react-router'
import { COURSES, lessonCount, watchUrl } from '@/data/courses'
import { BOOKS } from '@/data/books'
import PageIntro from '@/components/PageIntro'
import NotFound from './NotFound'

const FILMS: [string, string][] = [
  ['No Quarter', 'a survival drama at sea, with pirates'],
  ['Point Last Seen', 'night-time horror'],
  ['Liability', 'a sci-fi drama with an android narrator'],
  ['Show and Tell', 'a clay-animation kids’ comedy'],
  ['Burnout', 'a car chase and fights'],
  ['Seventh in Line', 'a fantasy epic comedy'],
  ['The Traveler', 'a short made in 2024 and remade for the course in 2026; it is also the course trailer'],
]

export default function CourseDetail() {
  const { slug } = useParams()
  const course = COURSES.find(item => item.slug === slug)
  if (!course) return <NotFound />
  const book = BOOKS.find(item => item.slug === course.bookSlug)
  return <article className="container-x pb-20">
    <PageIntro back={{ to: '/courses/', label: 'All courses' }} kicker="Free video course · YouTube" title={course.title}>
      <p>You make one short film of your own, 45–60 seconds, from logline to premiere, using AI at every stage: writing, boards, generation, editing, sound, effects, colour and release. You direct; AI does the work you direct.</p>
    </PageIntro>
    <div className="reading-copy max-w-4xl">
      <p className="course-motto">{course.motto}</p>

      <h2>How it runs</h2>
      <p>{lessonCount(course)} videos, {course.runtime}, in 12 modules. {course.schedule} It is free on the YouTube channel <a className="inline-link" href={course.channelUrl}>{course.channelName}</a>, and it is the companion to the book <Link className="inline-link" to={`/books/${course.bookSlug}/`}><em>Learn AI Filmmaking</em> (BPB)</Link>.</p>
      <div className="my-7 flex flex-wrap gap-4">
        <a className="btn-primary" href={watchUrl(course)}>Watch on YouTube <span aria-hidden="true">↗</span></a>
        {course.trailerUrl && <a className="btn-secondary" href={course.trailerUrl}>Watch the trailer <span aria-hidden="true">↗</span></a>}
        <a className="btn-secondary" href={course.resourcesUrl}>Get the course resources <span aria-hidden="true">↗</span></a>
      </div>

      <h2>The modules</h2>
      <p>Each module ends with something you post. Open a module for its lessons and their release dates; December dates are 2026, January and February 2027.</p>
      <div className="module-plan">
        {course.modules.map(module => <details key={module.code}>
          <summary><span className="module-code">{module.code}</span><strong>{module.title}</strong><span className="module-meta">{module.dates} · {module.lessons.length} lessons</span></summary>
          <div className="module-body">
            <p>You post: {module.outcome}.</p>
            {module.note && <p>{module.note}</p>}
            <ul className="lesson-list">{module.lessons.map(lesson => <li key={lesson.code}><span className="lesson-date">{lesson.date}</span><span className="lesson-code">{lesson.code}</span><span>{lesson.title}</span></li>)}</ul>
          </div>
        </details>)}
      </div>

      <h2>Who it’s for</h2>
      <p>A creative person who wants to tell stories with AI: a filmmaker, editor, artist, writer or video maker. You don’t need coding or film school.</p>
      <p>By the end, you can:</p>
      <ol>
        <li>Turn an idea into a short script, with AI as a writing partner.</li>
        <li>Design shots in film language and turn them into prompts, boards and an animatic.</li>
        <li>Generate and direct shots and characters with current models, on a budget.</li>
        <li>Edit and sound-design the film, with AI doing the work you direct.</li>
        <li>Create believable effects and repair shots without regenerating them.</li>
        <li>Grade and finish the film with AI, and release it honestly.</li>
      </ol>

      <h2>What you need</h2>
      <ul>
        <li>An AI assistant and the free version of DaVinci Resolve.</li>
        <li>Optional: DaVinci Resolve Studio ($295, one-time). Its MCP connection lets the assistant edit, composite and grade.</li>
        <li>Generation credits: roughly $25–45 on a budget path, $100–170 on the standard path.</li>
      </ul>

      <h2>The example films</h2>
      <p>Seven example films show each step done first. All are original stories, and all were made with AI.</p>
      <ul>{FILMS.map(([title, line]) => <li key={title}><strong>{title}</strong> — {line}.</li>)}</ul>

      <h2>The book</h2>
      <div className="notice">
        <h3>Learn AI Filmmaking (BPB)</h3>
        <p>This course is the free companion to Micheal’s book <em>Learn AI Filmmaking</em>, in development with BPB Publications. The book goes deeper on each stage; the course shows the work done on screen.</p>
        {book && <p className="mt-3"><Link className="text-link" to={`/books/${book.slug}/`}>About the book <span aria-hidden="true">→</span></Link></p>}
      </div>

      <h2>Resources</h2>
      <ul>
        <li><a className="inline-link" href={course.resourcesUrl}>Course resources on GitHub</a> — prompt templates and files for every lesson, plus the captions.</li>
        <li><a className="inline-link" href={course.channelUrl}>{course.channelName} on YouTube</a> — where the lessons are released.</li>
        <li><a className="inline-link" href={course.articlesUrl}>The earlier article series</a> — seven single-prompt films that led to this course (<a className="inline-link" href={course.articlesRepoUrl}>its repository</a>).</li>
      </ul>
    </div>
  </article>
}
