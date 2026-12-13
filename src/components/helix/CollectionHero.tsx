import { useMemo, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import type { Diagram } from '@/data/diagrams'
import type { Book } from '@/data/books'
import { BookArtwork } from '@/components/BookPreview'
import IdeaScene from './IdeaScene'
import StudioFigure from './StudioFigure'

interface PagerProps {
  index: number
  total: number
  name: 'book' | 'demo'
  select: (index: number) => void
}

export function Pager({ index, total, name, select }: PagerProps) {
  if (total < 2) return null
  return <div className="catalog-pager">
    <button type="button" aria-label={'Previous ' + name} onClick={() => select((index + total - 1) % total)}>←</button>
    <span>{String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}</span>
    <button type="button" aria-label={'Next ' + name} onClick={() => select((index + 1) % total)}>→</button>
  </div>
}

export function BookStage({ book, previous, next }: { book: Book; previous?: Book; next?: Book }) {
  const [back, setBack] = useState(false)
  const display = useMemo(() => ({ book, neighbors: previous && next ? [previous, next] : undefined }), [book, previous, next])
  return <div className="book-display">
    <StudioFigure title={book.title + ' in 3D'} subject={display} step={back ? 1 : 0}
      action={<button className="turn-book" type="button" onClick={() => setBack(!back)}>{back ? 'Show front cover' : 'Turn book over'}</button>}>
      {back ? <div className="book-back">
        <p className="hx-tag">Reading guide</p><strong>{book.title}</strong><p>{book.audience}</p>
      </div> : <BookArtwork book={book} large priority="high" />}
    </StudioFigure>
    {back && <p className="reading-note" aria-live="polite">{book.audience}</p>}
  </div>
}

export function LessonHero({ diagram, children, after }: { diagram: Diagram; children: ReactNode; after?: ReactNode }) {
  return <div className="catalog-hero">
    <div className="catalog-copy">{children}</div>
    <Comparison key={diagram.id} diagram={diagram} after={after} />
  </div>
}

function Comparison({ diagram, after }: { diagram: Diagram; after?: ReactNode }) {
  const [step, setStep] = useState(0)
  return <>
    <IdeaScene idea={diagram} step={step} />
    <div className="catalog-compare">
      <div className="hx-toggle" role="group" aria-label="Compare views">
        {diagram.views.map((view, i) => <button key={view.label} type="button" aria-pressed={step === i} onClick={() => setStep(i)}>{view.label}</button>)}
      </div>
      <p aria-live="polite" className="hx-explanation">{diagram.views[step].caption}</p>
      {after}
    </div>
  </>
}

export function BackLink({ to, children }: { to: string; children: ReactNode }) {
  return <Link className="catalog-back" to={to}><span aria-hidden="true">←</span> {children}</Link>
}
