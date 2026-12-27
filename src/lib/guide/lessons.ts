import { COURSES, isReleased, lessonLinks, lessonReleaseTime, type Course } from '@/data/courses'
import { chapterLink, chapterTime, coursePath, films, moduleId } from '@/data/filmmaking'
import { terms } from './rank'

function plan(course: Course) {
  const path = '/courses/' + course.slug + '/'
  const schedule = course.modules.flatMap(m => m.lessons).sort((a,b) => lessonReleaseTime(a) - lessonReleaseTime(b))
  const available = schedule.filter(isReleased)
  return {
    course, path, schedule, available, syllabus: { path: path + '#modules', title: 'Browse lesson dates' },
    syllabusText: available.length + ' of ' + schedule.length + ' lessons released as of this build.',
  }
}
const plans = COURSES.map(plan)
export const { schedule, available, syllabusText } = plans[0]

// A visitor can ask about a film by name, or ask which film teaches a craft.
export function filmAnswer(question: string) {
  const words = terms(question)
  const phrase = ' ' + question.toLowerCase().replace(/[^a-z0-9]+/g, ' ') + ' '
  const film = films.find(f => phrase.includes(' ' + f.title.toLowerCase() + ' '))
    ?? films.find(f => terms(f.craft).every(word => words.includes(word)))
  if (!film) return
  const chapter = chapterLink(film.seconds)
  const links = [{ title: 'Module ' + film.module.code.slice(1) + ' · ' + film.craft, path: coursePath + '#' + moduleId(film.module) }]
  if (chapter) links.unshift({ title: 'Watch lesson 0.2 at ' + chapterTime(film.seconds), path: chapter })
  return { text: film.title + ' · ' + film.craft + '. ' + film.description, links }
}

// On a course’s own page, a lesson number means that course.
export function lessonAnswer(kind: 'files' | 'latest', number?: string, page = '') {
  const { course, path, schedule, available, syllabus, syllabusText } = plans.find(item => page.startsWith(item.path)) ?? plans[0]
  const openFiles = course.links[schedule[0].code]
  if (kind === 'files' && !number && typeof openFiles === 'object' && openFiles.files) return { text: 'Every lesson’s files are on GitHub: messages to copy, practice material, quizzes as text and the captions.', links: [{ title: 'Lesson files on GitHub', path: course.resourcesUrl }, syllabus] }
  const lesson = number ? schedule.find(item => item.code === number) : available.at(-1)
  if (!lesson) return { text: number ? 'I can’t find lesson ' + number + ' in the course. Check the lesson number in the syllabus.' : 'The first lesson is scheduled for ' + schedule[0].date + '.', links: [syllabus] }
  const name = lesson.code + ' · ' + lesson.title
  const common = { lesson: lesson.code, links: [syllabus] }
  const { files: folder, drive, youtube } = lessonLinks(course, lesson)
  const files = folder ? [{ title: 'Files for ' + lesson.code, path: folder }] : drive ? [{ title: 'Download files for ' + lesson.code, path: drive }] : []
  // A lesson’s video waits for its release day, and so does a Drive folder, as on the course page.
  if (!isReleased(lesson)) return folder ? { ...common, text: name + ' is scheduled for ' + lesson.date + '. Its files are open now.', links: [...files, syllabus] }
    : { ...common, text: name + ' is scheduled for ' + lesson.date + '. Check back after the release for the video and files.' }
  const video = youtube ? [{ title: 'Watch lesson ' + lesson.code, path: youtube }] : []
  const player = youtube ? [{ title: 'Open lesson ' + lesson.code + ' here', path: path + '#lesson-' + lesson.code }] : []
  const prefix = number ? '' : syllabusText + ' The latest is '
  const extra = kind === 'files'
    ? files.length ? ' The lesson folder holds the supporting files.' : ' The course has no download link for this lesson yet.'
    : youtube ? '' : ' The course has no video link for this lesson yet.'
  return { lesson: lesson.code, text: prefix + name + ' (' + lesson.date + ').' + extra,
    links: [...(kind === 'files' ? [...files, ...video] : [...video, ...files]), ...player, syllabus] }
}
