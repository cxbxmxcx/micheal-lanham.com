import { useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { answerQuestion, pageResource, suggestions, type Answer } from '@/lib/helix'
import type { Idea } from '@/data/ideas'

export default function SiteGuide({ idea, step = 0 }: { idea?: Idea; step?: number }) {
  const { pathname } = useLocation()
  const dialog = useRef<HTMLDialogElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const [result, setResult] = useState<{ question: string; answer: Answer } | null>(null)
  const answer = result?.answer
  const close = () => dialog.current?.close()

  function ask(question: string) {
    if (!question.trim()) return
    setResult({ question: question.trim(), answer: answerQuestion(question, pathname, idea, step) })
    if (input.current) input.current.value = ''
    dialog.current?.scrollTo(0, 0)
  }

  function open() {
    setResult(null)
    if (input.current) input.current.value = ''
    dialog.current?.showModal()
    input.current?.focus({ preventScroll: true })
  }

  return <>
    <button className="hx-ask" aria-label="Site guide" aria-haspopup="dialog" onClick={open}>
      <img src="/helix/orbit.svg" width="34" height="25" alt="" /><span>Site guide</span>
    </button>
    <dialog ref={dialog} className="hx-dialog" aria-label="Site guide" onClick={event => {
      if (event.target === dialog.current) close()
    }}>
      <div className="hx-sheet">
        <div className="hx-run-top">
          <p className="hx-dialog-title"><img src="/helix/orbit.svg" width="36" height="26" alt="" /> Site guide</p>
          <button className="hx-close" onClick={close} aria-label="Close guide">×</button>
        </div>
        <div className="hx-context">
          <div>
            <p className="hx-tag">Exploring{idea && ' · ' + idea.views[step].label}</p>
            <p>{idea?.title ?? pageResource(pathname)?.title ?? 'Micheal Lanham'}</p>
          </div>
        </div>
        <div aria-live="polite" aria-atomic="true">
          {result && answer ? <>
            <p className="hx-question">{result.question}</p>
            <p>{answer.text}</p>
            {answer.practice && <p className="mt-4">{answer.practice}</p>}
            {answer.links?.map(link => <Link to={link.path} className="hx-follow" key={link.path} onClick={close}>{link.title} →</Link>)}
          </> : <p className="hx-question">What would you like to explore?</p>}
        </div>
        {!result ? suggestions(pathname, idea).map(q => <button key={q} className="hx-follow" onClick={() => ask(q)}>{q}</button>)
          : <button className="hx-text" onClick={() => setResult(null)}>More questions</button>}
        <form onSubmit={event => { event.preventDefault(); ask(input.current?.value ?? '') }}>
          <input ref={input} maxLength={280} autoComplete="off" required aria-label="Ask a question" placeholder={idea ? 'Ask about this idea or the site' : 'Ask about this page or the site'} />
          <button aria-label="Send question">↑</button>
        </form>
        <p className="hx-privacy">Searches this site using written answers and resource descriptions. Questions stay in your browser.</p>
      </div>
    </dialog>
  </>
}
