import DOWNLOADS from './course-downloads.json'
import AGENTS_LINKS from './agents-course-links.json'
import { AGENTS_MODULES, AGENTS_SCHEDULE } from './agentsLessons'

export interface CourseLesson {
  /** The lesson's number in the course, e.g. "7.3". */
  code: string
  title: string
  /** Release day. December is 2026; the other months are 2027. */
  date: string
}

/** A released lesson's links: its files and, when it exists, the lesson on
 * YouTube. A folder on GitHub (`files`) has no video in it, so it can open before
 * release day. A Google Drive folder (`drive`) holds the video too, so only Learn
 * AI Filmmaking has them: the agents course doesn't offer its videos for download. */
export interface LessonLinks {
  files?: string
  drive?: string
  youtube?: string
}

// Each course's links file maps lesson code → { "files": …, "youtube": … }, or
// { "drive": …, "youtube": … } for a public Drive folder, or just that folder's URL.
// It is filled in as lessons are released; a lesson without an entry shows no links.
export function lessonLinks(course: Course, lesson: CourseLesson): LessonLinks {
  const entry = course.links[lesson.code]
  if (!entry) return {}
  return typeof entry === 'string' ? { drive: entry } : entry
}

const MONTHS: Record<string, [year: number, month: number]> = { Dec: [2026, 11], Jan: [2027, 0], Feb: [2027, 1], Mar: [2027, 2], Apr: [2027, 3] }
/** When a lesson goes out: its release day at 9:00 a.m. Mountain (16:00 UTC). */
export function lessonReleaseTime(lesson: CourseLesson): number {
  const [day, month] = lesson.date.split(' ')
  const [year, monthIndex] = MONTHS[month]
  return Date.UTC(year, monthIndex, Number(day), 16, 0, 0)
}
/** Decided against the build timestamp, not the visitor's clock, so the
 * prerendered HTML and the hydrated page always agree. The site rebuilds
 * daily just after release time (deploy.yml's schedule). */
export const isReleased = (lesson: CourseLesson) => lessonReleaseTime(lesson) <= Date.parse(__BUILD_TIME__)
/** A link that exists from a set time: null until a build made at or after it,
 * the rule isReleased uses. Outside a Vite build there is no build time, so the clock decides. */
function liveFrom(time: string, url: string): string | null {
  const built = typeof __BUILD_TIME__ === 'string' ? Date.parse(__BUILD_TIME__) : Date.now()
  return Date.parse(time) <= built ? url : null
}

export interface CourseModule {
  code: string
  title: string
  /** First and last release dates, as shown on the page. */
  dates: string
  /** What the learner posts at the end of the module. */
  outcome: string
  note?: string
  lessons: CourseLesson[]
}

export interface Course {
  slug: string
  title: string
  /** One line for cards and descriptions. */
  tagline: string
  /** The line the course repeats. */
  motto: string
  /** How many videos and modules, as said in the course itself. */
  size: string
  runtime: string
  schedule: string
  channelName: string
  channelUrl: string
  /** The course playlist. Until it exists, links fall back to the channel. */
  playlistUrl: string | null
  /** The course trailer. Until it exists, the trailer link is not shown. */
  trailerUrl: string | null
  /** Prompt templates and files for every lesson, plus the captions. */
  resourcesUrl: string
  /** The earlier article series and its seven single-prompt films. */
  articlesUrl?: string
  articlesRepoUrl?: string
  /** The course one-sheet (2:3), also the cover on its social card. */
  poster: string
  /** The companion book on this site, and how that book's page introduces the course. */
  bookSlug: string
  bookNote: string
  modules: CourseModule[]
  links: Record<string, string | LessonLinks>
}

const MODULES: CourseModule[] = [
  {
    code: 'M0', title: 'Start Here', dates: '6–7 Dec 2026', outcome: 'Your film goal',
    note: 'Lessons 0.1 and 0.2 both go out on the first day.',
    lessons: [
      { code: '0.1', title: 'Welcome to the course', date: '6 Dec' },
      { code: '0.2', title: 'What each film will teach you', date: '6 Dec' },
      { code: '0.3', title: 'Set up your AI studio', date: '7 Dec' },
    ],
  },
  {
    code: 'M1', title: 'Your First Film in an Hour', dates: '8–12 Dec 2026', outcome: 'A 15–20 second micro-film',
    lessons: [
      { code: '1.0', title: 'Intro: Your first film in an hour', date: '8 Dec' },
      { code: '1.1', title: 'Idea to three shots', date: '9 Dec' },
      { code: '1.2', title: 'Generate three shots', date: '10 Dec' },
      { code: '1.3', title: 'Cut it to music', date: '11 Dec' },
      { code: '1.4', title: 'Post your first film', date: '12 Dec' },
    ],
  },
  {
    code: 'M2', title: 'Story', dates: '13–18 Dec 2026', outcome: 'A logline and a one-page script',
    lessons: [
      { code: '2.0', title: 'Intro: Story', date: '13 Dec' },
      { code: '2.1', title: 'Writing a logline', date: '14 Dec' },
      { code: '2.2', title: 'Structure for a one-minute film', date: '15 Dec' },
      { code: '2.3', title: 'Writing with AI', date: '16 Dec' },
      { code: '2.4', title: 'Writing the example film', date: '17 Dec' },
      { code: '2.5', title: 'Your script', date: '18 Dec' },
    ],
  },
  {
    code: 'M3', title: 'Shot Design', dates: '19–25 Dec 2026', outcome: 'A look book and a character sheet',
    lessons: [
      { code: '3.0', title: 'Intro: Shot design', date: '19 Dec' },
      { code: '3.1', title: 'Film language for prompts', date: '20 Dec' },
      { code: '3.2', title: 'Moving the camera', date: '21 Dec' },
      { code: '3.3', title: 'Lighting', date: '22 Dec' },
      { code: '3.4', title: 'The five-part shot prompt', date: '23 Dec' },
      { code: '3.5', title: 'Character sheet', date: '24 Dec' },
      { code: '3.6', title: 'Your look book', date: '25 Dec' },
    ],
  },
  {
    code: 'M4', title: 'Editing in Resolve', dates: '26–31 Dec 2026', outcome: 'Your first film, re-cut',
    lessons: [
      { code: '4.0', title: 'Intro: Editing in Resolve', date: '26 Dec' },
      { code: '4.1', title: 'Resolve’s edit page', date: '27 Dec' },
      { code: '4.2', title: 'Editing with an AI assistant in Resolve', date: '28 Dec' },
      { code: '4.3', title: 'Cuts and transitions in the timeline', date: '29 Dec' },
      { code: '4.4', title: 'Layering simple sound', date: '30 Dec' },
      { code: '4.5', title: 'Re-cut your first film', date: '31 Dec' },
    ],
  },
  {
    code: 'M5', title: 'Boards', dates: '1–6 Jan 2027', outcome: 'An animatic: the film exists',
    lessons: [
      { code: '5.0', title: 'Intro: Boards', date: '1 Jan' },
      { code: '5.1', title: 'Script to shot table', date: '2 Jan' },
      { code: '5.2', title: 'The storyboard', date: '3 Jan' },
      { code: '5.3', title: 'Storyboard craft', date: '4 Jan' },
      { code: '5.4', title: 'Handling difficult shots', date: '5 Jan' },
      { code: '5.5', title: 'The animatic', date: '6 Jan' },
    ],
  },
  {
    code: 'M6', title: 'Shoot', dates: '7–15 Jan 2027', outcome: 'Dailies, a cost log and one re-shot sequence',
    lessons: [
      { code: '6.0', title: 'Intro: Shoot', date: '7 Jan' },
      { code: '6.1', title: 'From frame to motion', date: '8 Jan' },
      { code: '6.2', title: 'Directing the take', date: '9 Jan' },
      { code: '6.3', title: 'Characters in motion', date: '10 Jan' },
      { code: '6.4', title: 'Budgeting a shoot', date: '11 Jan' },
      { code: '6.5', title: 'Shooting the example film', date: '12 Jan' },
      { code: '6.6', title: 'Your dailies', date: '13 Jan' },
      { code: '6.7', title: 'Several shots in one prompt', date: '14 Jan' },
      { code: '6.8', title: 'Dialogue and sound in the shot', date: '15 Jan' },
    ],
  },
  {
    code: 'M7', title: 'Editing', dates: '16–25 Jan 2027', outcome: 'A rough cut',
    lessons: [
      { code: '7.1', title: 'Editing is where the film is made', date: '16 Jan' },
      { code: '7.2', title: 'Whose scene is it?', date: '17 Jan' },
      { code: '7.3', title: 'The lean-forward moment', date: '18 Jan' },
      { code: '7.4', title: 'Why change creates focus', date: '19 Jan' },
      { code: '7.5', title: 'The Kuleshov effect', date: '20 Jan' },
      { code: '7.6', title: 'Cutting on action and continuity', date: '21 Jan' },
      { code: '7.7', title: 'Rhythm and pacing', date: '22 Jan' },
      { code: '7.8', title: 'Cross-cutting and montage', date: '23 Jan' },
      { code: '7.9', title: 'Cutting the example film', date: '24 Jan' },
      { code: '7.10', title: 'Your rough cut', date: '25 Jan' },
    ],
  },
  {
    code: 'M8', title: 'Sound', dates: '26 Jan – 3 Feb 2027', outcome: 'The First Cut Screening: your film plays with sound',
    lessons: [
      { code: '8.0', title: 'Intro: Sound', date: '26 Jan' },
      { code: '8.1', title: 'Why sound matters', date: '27 Jan' },
      { code: '8.2', title: 'Sound you can’t see', date: '28 Jan' },
      { code: '8.3', title: 'Sound across the cut', date: '29 Jan' },
      { code: '8.4', title: 'Music’s job', date: '30 Jan' },
      { code: '8.5', title: 'Voice, effects and music', date: '31 Jan' },
      { code: '8.6', title: 'Mixing: layers, levels and space', date: '1 Feb' },
      { code: '8.7', title: 'Sound for the example film', date: '2 Feb' },
      { code: '8.8', title: 'First Cut Screening', date: '3 Feb' },
    ],
  },
  {
    code: 'M9', title: 'Effects', dates: '4–14 Feb 2027', outcome: 'Your effects shots: one prompted, one composited',
    lessons: [
      { code: '9.0', title: 'Intro: Effects', date: '4 Feb' },
      { code: '9.1', title: 'Why effects look fake', date: '5 Feb' },
      { code: '9.2', title: 'The pillars of a believable effect', date: '6 Feb' },
      { code: '9.3', title: 'Prompt it, or composite it?', date: '7 Feb' },
      { code: '9.4', title: 'Layers, mattes and merges', date: '8 Feb' },
      { code: '9.5', title: 'Making a layer sit in the shot', date: '9 Feb' },
      { code: '9.6', title: 'Lab: Fusion in Resolve with your assistant', date: '10 Feb' },
      { code: '9.7', title: 'Repairing shots without regenerating', date: '11 Feb' },
      { code: '9.8', title: 'Build: a prompted effects shot', date: '12 Feb' },
      { code: '9.9', title: 'Build: compositing the example film', date: '13 Feb' },
      { code: '9.10', title: 'Your effects shots', date: '14 Feb' },
    ],
  },
  {
    code: 'M10', title: 'Finishing and Colour', dates: '15–20 Feb 2027', outcome: 'A graded master',
    lessons: [
      { code: '10.0', title: 'Intro: Finishing and Colour', date: '15 Feb' },
      { code: '10.1', title: 'Why AI footage looks like AI', date: '16 Feb' },
      { code: '10.2', title: 'Clean and sharpen without inventing', date: '17 Feb' },
      { code: '10.3', title: 'Colour grading', date: '18 Feb' },
      { code: '10.4', title: 'Grading with an AI assistant in Resolve', date: '19 Feb' },
      { code: '10.5', title: 'Your master', date: '20 Feb' },
    ],
  },
  {
    code: 'M11', title: 'Screen', dates: '21–25 Feb 2027', outcome: 'The Premiere',
    lessons: [
      { code: '11.0', title: 'Intro: Screen', date: '21 Feb' },
      { code: '11.1', title: 'Disclosure and rights', date: '22 Feb' },
      { code: '11.2', title: 'Package your film', date: '23 Feb' },
      { code: '11.3', title: 'Premiere', date: '24 Feb' },
      { code: '11.4', title: 'First film and final film compared', date: '25 Feb' },
    ],
  },
]

export const COURSES: Course[] = [
  {
    slug: 'learn-ai-filmmaking',
    title: 'Learn AI Filmmaking',
    tagline: 'Make one short film of your own, from logline to premiere, with AI at every stage.',
    motto: 'Models make shots. You make the film.',
    size: '83 videos over 12 modules',
    runtime: 'about 7 hours',
    schedule: 'One lesson a day at 9:00 a.m. Mountain, from Sunday 6 December 2026 to Thursday 25 February 2027, with two on the first day.',
    channelName: 'The Bearded AI Guy',
    channelUrl: 'https://www.youtube.com/@bearded-ai-guy',
    // The trailer (The Traveler) goes public on Sat 5 Dec 2026 at 16:00 UTC and is the
    // playlist's first video, so both links switch on with that day's 16:10 UTC rebuild.
    playlistUrl: liveFrom('2026-12-05T16:00:00Z', 'https://www.youtube.com/playlist?list=PLaEojn8AVF1g'),
    trailerUrl: liveFrom('2026-12-05T16:00:00Z', 'https://www.youtube.com/watch?v=6GJxndCxHZM'),
    resourcesUrl: 'https://github.com/cxbxmxcx/learn-ai-filmmaking-course',
    articlesUrl: 'https://cxbxmxcx.github.io/learn-ai-filmmaking/',
    articlesRepoUrl: 'https://github.com/cxbxmxcx/learn-ai-filmmaking',
    poster: '/courses/course-poster.jpg',
    bookSlug: 'learn-ai-filmmaking',
    bookNote: 'Learn AI Filmmaking is also a free video course on YouTube: 83 lessons, one a day from 6 December 2026, in which you make one short film of your own with AI at every stage.',
    modules: MODULES,
    links: DOWNLOADS,
  },
  {
    slug: 'ai-agents-explained-for-students',
    title: 'AI Agents Explained for Students',
    tagline: 'Find out how AI agents work, then build, test and improve one of your own. No code.',
    motto: 'The agent takes the steps. You set the direction.',
    size: '30 lessons and 5 quizzes in 5 modules',
    runtime: 'about two and a half hours',
    schedule: AGENTS_SCHEDULE,
    channelName: 'The Bearded AI Guy',
    channelUrl: 'https://www.youtube.com/@bearded-ai-guy',
    // Lessons 0.1 and 0.2 go public then; before that the playlist has nothing to play.
    playlistUrl: liveFrom('2027-01-01T16:00:00Z', 'https://www.youtube.com/playlist?list=PLAkneQiW2kE8'),
    trailerUrl: null,
    resourcesUrl: 'https://github.com/cxbxmxcx/ai-agents-explained-course',
    poster: '/courses/course-poster-agents.jpg',
    bookSlug: 'ai-agents-in-action-second-edition',
    bookNote: 'New to agents, or not a programmer? AI Agents Explained for Students covers the ideas without code. In about two and a half hours of short lessons, you build, test and improve an agent of your own.',
    modules: AGENTS_MODULES,
    links: AGENTS_LINKS,
  },
]

export const lessonCount = (course: Course) => course.modules.reduce((count, module) => count + module.lessons.length, 0)
/** Where "watch the course" points: the playlist once it exists, the channel until then. */
export const watchUrl = (course: Course) => course.playlistUrl ?? course.channelUrl
