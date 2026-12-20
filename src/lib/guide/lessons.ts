import { COURSES, isReleased, lessonLinks, lessonReleaseTime } from '@/data/courses'
import { chapterLink, chapterTime, coursePath, films, lessonPath, moduleId } from '@/data/filmmaking'
import { terms } from './rank'

const course = COURSES[0]
export const schedule = course.modules.flatMap(m => m.lessons).sort((a,b) => lessonReleaseTime(a) - lessonReleaseTime(b))
export const available = schedule.filter(isReleased)
const syllabus = { path: '/courses/' + course.slug + '/#modules', title: 'Browse lesson dates' }
export const syllabusText = available.length + ' of ' + schedule.length + ' lessons released as of this build.'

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

export function lessonAnswer(kind: 'files' | 'latest', number?: string) {
  const lesson = number ? schedule.find(item => item.code === number) : available.at(-1)
  if (!lesson) return { text: number ? 'I can’t find lesson ' + number + ' in the course. Check the lesson number in the syllabus.' : 'The first lesson is scheduled for ' + schedule[0].date + '.', links: [syllabus] }
  const name = lesson.code + ' · ' + lesson.title
  const common = { lesson: lesson.code, links: [syllabus] }
  if (!isReleased(lesson)) return { ...common, text: name + ' is scheduled for ' + lesson.date + '. Check back after the release for the video and files.' }
  // Only fetch a lesson’s destinations once it is available on the course page.
  const { drive, youtube } = lessonLinks(lesson)
  const files = drive ? [{ title: 'Download files for ' + lesson.code, path: drive }] : []
  const video = youtube ? [{ title: 'Watch lesson ' + lesson.code, path: youtube }] : []
  const player = youtube ? [{ title: 'Open lesson ' + lesson.code + ' here', path: lessonPath(lesson.code) }] : []
  const prefix = number ? '' : syllabusText + ' The latest is '
  const extra = kind === 'files'
    ? drive ? ' The lesson folder holds the supporting files.' : ' The course has no download link for this lesson yet.'
    : youtube ? '' : ' The course has no video link for this lesson yet.'
  return { lesson: lesson.code, text: prefix + name + ' (' + lesson.date + ').' + extra,
    links: [...(kind === 'files' ? [...files, ...video] : [...video, ...files]), ...player, syllabus] }
}
