import { useLayoutEffect, useRef } from 'react'
import { Link, useLocation, useParams } from 'react-router'
import { COURSES, lessonCount, watchUrl, lessonLinks, isReleased } from '@/data/courses'
import { TOOL_DESK } from '@/data/tool-desk'
import { BOOKS } from '@/data/books'
import { responsiveImage, loadingProps } from '@/lib/images'
import { FRAMING } from '@/data/diagrams'
import { BackLink, LessonHero } from '@/components/helix/CollectionHero'
import { usePageHash } from '@/lib/usePageHash'
import NotFound from './NotFound'

// The seven example films: name, one line, the showcase image and what that
// image honestly is — approved key art, or a frame from the finished film.
const FILMS: { title: string; line: string; image: string; label: string; alt: string }[] = [
  { title: 'No Quarter', line: 'a survival drama at sea, with pirates', image: '/courses/film-no-quarter.jpg', label: 'Key art', alt: 'Key art for No Quarter: sailors leap from a burning ship into a rough sea at dusk while a pirate ship under a skull flag fires its cannons through the smoke.' },
  { title: 'Point Last Seen', line: 'night-time horror', image: '/courses/film-point-last-seen.jpg', label: 'Key art', alt: 'Key art for Point Last Seen: a long line of searchers in red jackets sweeps a dark rain-soaked birch forest with headlamps while a helicopter searchlight cuts through the trees.' },
  { title: 'Liability', line: 'a sci-fi drama with an android narrator', image: '/courses/film-liability.jpg', label: 'Key art', alt: 'Key art for Liability: a weathered android watches astronauts run from a towering dust storm toward a tracked vehicle at a drilling rig, under a ringed planet.' },
  { title: 'Show and Tell', line: 'a clay-animation kids’ comedy', image: '/courses/film-show-and-tell.jpg', label: 'Key art', alt: 'Key art for Show and Tell: in a clay-animation classroom, a grinning green dinosaur bites a globe on the teacher’s desk while delighted children cheer and the teacher flails against the blackboard.' },
  { title: 'Burnout', line: 'a car chase and fights', image: '/courses/film-burnout.jpg', label: 'Key art', alt: 'Key art for Burnout: a battered orange hatchback leaps a broken parking-garage barrier in the rain, above a skidding motorcycle and police cars, against a neon city skyline.' },
  { title: 'Seventh in Line', line: 'a fantasy epic comedy', image: '/courses/film-seventh-in-line.jpg', label: 'Key art', alt: 'Key art for Seventh in Line: a laughing princess in a crooked crown flings her arms wide on a castle wall as a torrent of bees routs an army of besieging knights below.' },
  { title: 'The Traveler', line: 'a short made in 2024 and remade for the course in 2026; it is also the course trailer', image: '/courses/film-the-traveler.jpg', label: 'From the film', alt: 'A frame from The Traveler: a man with a leather satchel splashes through a jungle river, a tyrannosaur closing behind him through the ferns.' },
]

// Everything the poster says on its face, so the alt text carries it too.
const POSTER_ALT = 'The course one-sheet: a man runs out of a pocket watch whose face opens into a glowing blue portal, with a tyrannosaur in a jungle, a Roman arena and a desert caravan behind him. It reads “The Bearded AI Guy presents — Models make shots. You make the film. — Learn AI Filmmaking — Featuring The Traveler — a free video course, one lesson a day from 6 December 2026”, with a billing block noting the key art was made with AI.'

export default function CourseDetail() {
  const { slug } = useParams()
  const hash = usePageHash()
  const { key } = useLocation()
  const shotDesign = useRef<HTMLDetailsElement>(null)
  // A visitor can close the disclosure and follow the same link again.
  useLayoutEffect(() => {
    if (hash === '#shot-design' && shotDesign.current) shotDesign.current.open = true
  }, [hash, key])
  const course = COURSES.find(item => item.slug === slug)
  if (!course) return <NotFound />
  const book = BOOKS.find(item => item.slug === course.bookSlug)
  // The Tool Desk keeps this course's tool prices current; the lessons name November 2026 prices.
  const toolDesk = TOOL_DESK.coursePath === `/courses/${course.slug}/`
  return <article className="hx-wrap pb-20">
    <LessonHero diagram={FRAMING} after={<Link className="text-link mt-2" to="#shot-design">Shot design lessons <span aria-hidden="true">↓</span></Link>}>
      <BackLink to="/courses/">All courses</BackLink>
      <p className="hx-tag">Free video course · YouTube</p>
      <h1>{course.title}</h1>
      <p className="catalog-lede">Direct a 45–60 second film. You’ll write a script, design the shots, generate footage and edit it into a finished story with sound, effects and colour.</p>
      <div className="catalog-links">
        <a className="btn-primary" href={watchUrl(course)}>Watch on YouTube <span aria-hidden="true">↗</span></a>
        <Link className="text-link" to="#modules">Browse all {course.modules.length} modules <span aria-hidden="true">↓</span></Link>
      </div>
    </LessonHero>
    <div className="course-top max-w-6xl">
      <div className="reading-copy">
        <p className="course-motto">{course.motto}</p>

        <h2>How it runs</h2>
        <p>{lessonCount(course)} videos, {course.runtime}, in 12 modules. {course.schedule} It is free on the YouTube channel <a className="inline-link" href={course.channelUrl}>{course.channelName}</a>, and it is the companion to the book <Link className="inline-link" to={`/books/${course.bookSlug}/`}><em>Learn AI Filmmaking</em> (BPB)</Link>.</p>
        <div className="my-7 flex flex-wrap gap-4">
          {course.trailerUrl && <a className="btn-secondary" href={course.trailerUrl}>Watch the trailer <span aria-hidden="true">↗</span></a>}
          <a className="btn-secondary" href={course.resourcesUrl}>Get the course resources <span aria-hidden="true">↗</span></a>
          {toolDesk && <Link className="btn-secondary" to={TOOL_DESK.path}>Tool Desk: current tools and prices</Link>}
        </div>
      </div>
      {/* The one-sheet links to the trailer once it is published, and to the channel until then. */}
      <figure className="onesheet">
        <a className="onesheet-link" href={course.trailerUrl ?? course.channelUrl}>
          <img alt={POSTER_ALT} {...responsiveImage('/courses/course-poster.jpg', '(min-width: 900px) 272px, min(70vw, 272px)')} {...loadingProps('high')} />
          <span className="onesheet-cta">{course.trailerUrl ? 'Watch the trailer' : 'Watch on YouTube'} <span aria-hidden="true">↗</span></span>
        </a>
        <figcaption>The course one-sheet, built on The Traveler’s key art. Made with AI, like the films.</figcaption>
      </figure>
    </div>
    <div className="reading-copy max-w-4xl">
      <h2 id="modules" tabIndex={-1}>The modules</h2>
      <p>Each module ends with something you post. Open a module for its lessons and release dates. December dates are in 2026 and January and February dates are in 2027.</p>
      <p>Each lesson’s files — the video, its captions and its templates — download here, from the lesson’s public Google Drive folder, once the lesson is out. The prompt templates are also in the <a className="inline-link" href={course.resourcesUrl}>course resources on GitHub</a>.</p>
      <div className="module-plan">
        {course.modules.map(module => <details key={module.code} id={module.code === 'M3' ? 'shot-design' : undefined}
          ref={module.code === 'M3' ? shotDesign : undefined}>
          <summary><span className="module-code">{module.code}</span><strong>{module.title}</strong><span className="module-meta">{module.dates} · {module.lessons.length} lessons</span></summary>
          <div className="module-body">
            <p>You post: {module.outcome}.</p>
            {module.note && <p>{module.note}</p>}
            <ul className="lesson-list">{module.lessons.map(lesson => {
              const links = isReleased(lesson) ? lessonLinks(lesson) : {}
              return <li key={lesson.code}>
                <span className="lesson-date">{lesson.date}</span>
                <span className="lesson-code">{lesson.code}</span>
                <span>{lesson.title}</span>
                {(links.youtube || links.drive) && <span className="lesson-links">
                  {links.youtube && <a className="lesson-link" href={links.youtube} aria-label={`Watch lesson ${lesson.code} on YouTube`}>Watch <span aria-hidden="true">↗</span></a>}
                  {links.drive && <a className="lesson-link" href={links.drive} aria-label={`Download lesson ${lesson.code} files from Google Drive`}>Download <span aria-hidden="true">↗</span></a>}
                </span>}
              </li>
            })}</ul>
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
        <li>Generation credits: roughly $25–45 on a budget path, $100–170 on the standard path.{toolDesk && <> Current tool prices are on the <Link className="inline-link" to={TOOL_DESK.path}>Tool Desk</Link>.</>}</li>
      </ul>

      <h2>The example films</h2>
      <p>Seven example films show each step done first. All are original stories, and all were made with AI — the pictures below included: six films are shown by their key art, The Traveler by a frame from the finished film.</p>
      <ul className="film-showcase">
        {FILMS.map(film => <li key={film.title}>
          <img alt={film.alt} {...responsiveImage(film.image, '(min-width: 768px) 420px, calc(100vw - 2 * clamp(20px, 5vw, 48px))')} {...loadingProps('lazy')} />
          <p className="film-title"><strong>{film.title}</strong> — {film.line}.</p>
          <p className="film-label">{film.label}</p>
        </li>)}
      </ul>

      <h2>The book</h2>
      <div className="notice">
        <h3>Learn AI Filmmaking (BPB)</h3>
        <p>This course is the free companion to Micheal’s book <em>Learn AI Filmmaking</em>, in development with BPB Publications. The book goes deeper on each stage; the course shows the work done on screen.</p>
        {book && <p className="mt-3"><Link className="text-link" to={`/books/${book.slug}/`}>About the book <span aria-hidden="true">→</span></Link></p>}
      </div>

      <h2>Resources</h2>
      <ul>
        {toolDesk && <li><Link className="inline-link" to={TOOL_DESK.path}>The Tool Desk</Link> — the course’s current tools and prices, checked and dated. The lessons name November 2026 prices; this page keeps them current.</li>}
        <li><a className="inline-link" href={course.resourcesUrl}>Course resources on GitHub</a> — prompt templates and files for every lesson, plus the captions.</li>
        <li><a className="inline-link" href={course.channelUrl}>{course.channelName} on YouTube</a> — where the lessons are released.</li>
        <li><a className="inline-link" href={course.articlesUrl}>The earlier article series</a> — seven single-prompt films that led to this course (<a className="inline-link" href={course.articlesRepoUrl}>its repository</a>).</li>
      </ul>
    </div>
  </article>
}
