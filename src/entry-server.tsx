import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router'
import App from './App'
import { keepLessonText, type LessonText } from './data/lessonPages'
import { PAGE_PATHS, getMetadata, getStructuredData } from './lib/metadata'

const texts = import.meta.glob<LessonText>('./data/lesson-text/*.json', { eager: true, import: 'default' })
for (const [file, text] of Object.entries(texts)) keepLessonText(file.slice(file.lastIndexOf('/') + 1, -'.json'.length), text)

export { PAGE_PATHS }
export function render(path: string) {
  const meta = getMetadata(path)
  const schema = getStructuredData(path)
  return { html: renderToString(<StaticRouter location={path}><App /></StaticRouter>), meta, schema }
}
