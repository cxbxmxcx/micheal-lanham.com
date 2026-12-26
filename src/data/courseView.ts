import { isReleased, lessonLinks, type Course, type CourseLesson, type CourseModule, type LessonLinks } from './courses'

export interface CourseArt { image: string; alt: string; label: string; title: string }
export interface ViewLesson extends CourseLesson { module: CourseModule; links: LessonLinks }

/** What the lesson list, the player and the saved progress need to show one course. */
export interface CourseView {
  course: Course
  path: string
  lessons: ViewLesson[]
  /** Released lessons with a video. */
  playable: ViewLesson[]
  latest?: ViewLesson
  upcoming?: ViewLesson
  lessonPath: (code: string) => string
  moduleId: (module: CourseModule) => string
  art: (module: CourseModule) => CourseArt
  /** The lines beside the player. */
  about: (lesson: ViewLesson) => string
  /** The page's own section under the lessons, linked from the player. */
  shelf: { id: string; label: string }
  /** Under the lesson list: what the links open, and what waits for release day. */
  downloads: string
  beforeRelease: string
}

type Options = Pick<CourseView, 'art' | 'about' | 'shelf' | 'downloads' | 'beforeRelease'> & Partial<Pick<CourseView, 'moduleId'>>

export function courseView(course: Course, options: Options): CourseView {
  const path = '/courses/' + course.slug + '/'
  // Reuse the same build-time check as the guide, even for a shared lesson link.
  const lessons = course.modules.flatMap(module => module.lessons.map(lesson => {
    const { files, ...onRelease } = lessonLinks(course, lesson)
    return { ...lesson, module, links: { files, ...(isReleased(lesson) && onRelease) } }
  }))
  const playable = lessons.filter(lesson => lesson.links.youtube)
  return {
    course, path, lessons, playable, latest: playable.at(-1), upcoming: lessons.find(lesson => !isReleased(lesson)),
    lessonPath: code => path + '#lesson-' + code, moduleId: module => 'module-' + module.code.slice(1), ...options,
  }
}

const isQuiz = (lesson: CourseLesson) => lesson.code.endsWith('.Q')
/** The short label in a list: "7.3", or "Quiz". */
export const lessonTag = (lesson: CourseLesson) => isQuiz(lesson) ? 'Quiz' : lesson.code
/** The lesson in a sentence: "lesson 7.3", or "Module 1 quiz". */
export const lessonName = (lesson: CourseLesson) => isQuiz(lesson) ? lesson.title : 'lesson ' + lesson.code
