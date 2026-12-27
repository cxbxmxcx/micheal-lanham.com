import { filmView } from './filmmaking'
import type { ViewLesson } from './courseView'
import PAGES from './lesson-pages.json'

/** What the rest of the site needs to know about a lesson's own page. */
interface LessonCopy {
  slug: string
  title: string
  /** The page's title in search results. */
  searchTitle: string
  description: string
  lede: string
  /** The video's length, such as "7:36". */
  length: string
}
export interface LessonPageData extends LessonCopy { lesson: ViewLesson; path: string; videoId: string; watch: string }

/** The long part of a page. The steps, prompts and notes come from the lesson and its files
 * on GitHub; the transcript is the lesson's captions, cut at its YouTube chapters. */
export interface LessonText {
  /** A step that names a lesson links to it once that lesson is out. */
  steps: { title: string; items: { title: string; text: string; lesson?: string }[] }
  prompts?: { title: string; intro: string; parts: string[] }[]
  notes: { title: string; items: string[] }
  chapters: { seconds: number; title: string; text: string[] }[]
}

const COPY: Record<string, LessonCopy> = PAGES
/** Lessons with a page of their own. A page exists only once its video is out. */
export const LESSON_PAGES: LessonPageData[] = filmView.playable.flatMap(lesson => {
  const copy = COPY[lesson.code]
  const watch = lesson.links.youtube
  const videoId = watch && new URL(watch).searchParams.get('v')
  return copy && videoId ? [{ ...copy, lesson, watch, videoId, path: filmView.path + copy.slug + '/' }] : []
})
export const lessonPage = (lesson: ViewLesson) => LESSON_PAGES.find(page => page.lesson === lesson)
export const lessonPageAt = (path: string) => LESSON_PAGES.find(page => page.path === path)

// One file per lesson, loaded only for its own page: together they would add half again to the site's script.
const files = import.meta.glob<LessonText>('./lesson-text/*.json', { import: 'default' })
const texts = new Map<string, LessonText>()
export const lessonText = (code: string) => texts.get(code)
export const keepLessonText = (code: string, text: LessonText) => { texts.set(code, text); return text }
export const loadLessonText = async (code: string) => lessonText(code) ?? keepLessonText(code, await files[`./lesson-text/${code}.json`]())
