import { useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { answerQuestion, pageResource, suggestions, type Answer } from '@/lib/helix'
import { memory, prepare } from '@/lib/guide/brain'
import { TOPICS, type Intent } from '@/data/guideTopics'
import type { Idea } from '@/data/ideas'
import GuideRoute from './GuideRoute'

const methods = { model:'Topic match', offline:'Text search', tool:'Source lookup', memory:'Saved choice' }
const frequent: Intent[] = ['start','evaluate','pythonGame','games','latest','files','review','workshop']

function Evidence({answer}: {answer: Answer}) {
  const [showDiagram, setShowDiagram] = useState(false)
  const {route} = answer
  return <details className="guide-evidence" onToggle={event => setShowDiagram(event.currentTarget.open)}>
    <summary>Why this answer?</summary>
    <p>{answer.reason}</p>
    {route.matches.length > 0 && <>
      <p className="guide-meta">{route.method === 'model' ? 'Potion · semantic and word matching' : 'Model unavailable · word matching'}</p>
      <ol>{route.matches.slice(0,2).map(m=><li key={m.intent}>
        <div><span>{TOPICS[m.intent][0]}</span><strong>{m.score.toFixed(2)}</strong></div>
        <meter min={0} max={1} value={Math.min(1,m.score)} aria-label={TOPICS[m.intent][0]} />
        <span className="guide-meta">Closest example · “{m.example}”</span>
      </li>)}</ol>
      <p className="hx-privacy">These scores measure similarity. A close match can still be wrong.</p>
    </>}
    {showDiagram && <GuideRoute answer={answer} />}
    <Link className="hx-follow" to="/research/#evidence" onClick={e=>e.currentTarget.closest('dialog')?.close()}>How the guide is tested →</Link>
  </details>
}

export default function SiteGuide({ idea, step = 0, welcome = false }: { idea?: Idea; step?: number; welcome?: boolean }) {
  const { pathname } = useLocation()
  const dialog = useRef<HTMLDialogElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const ticket = useRef(0)
  const [answer, setAnswer] = useState<Answer | null>(null)
  const [pending, setPending] = useState(false)
  const [editing, setEditing] = useState(false)
  const [hasChoices, setHasChoices] = useState(false)
  const close = () => dialog.current?.close()
  const label = welcome ? 'Ask the guide' : 'Site guide'

  function reset() {
    ticket.current++
    setAnswer(null)
    setEditing(false)
    setPending(false)
    setHasChoices(memory.count() > 0)
    if (input.current) input.current.value = ''
  }

  async function ask(query: string, correction?: Intent) {
    const question = query.trim()
    if (!question) return
    if (correction) {
      memory.set(question,correction)
      setHasChoices(true)
    }
    const current = ++ticket.current
    setPending(true)
    setEditing(false)
    if (input.current) input.current.value = ''
    const reply = await answerQuestion(question, {path:pathname, idea, step, prior:answer ?? undefined})
    if (current !== ticket.current) return
    setAnswer(reply)
    setPending(false)
    dialog.current?.scrollTo(0, 0)
    dialog.current?.querySelector<HTMLElement>('.hx-run-top')?.focus({preventScroll:true})
  }

  function open() {
    reset()
    void prepare()
    dialog.current?.showModal()
    if (!window.matchMedia('(pointer: coarse)').matches) input.current?.focus({preventScroll:true})
  }

  const options = answer?.options ?? []
  const choices = [...new Set([...options,...(answer?.route.matches ?? []).map(m=>m.intent),...frequent])]
    .filter(i=>i!=='unknown' && i!==answer?.route.intent)
  const context = idea?.title ?? pageResource(pathname)?.title ?? (pathname.startsWith('/research') ? 'Research & ideas' : pathname.startsWith('/films') ? 'AI films & music videos' : 'Micheal Lanham')
  const canTeach = answer && answer.route.method !== 'tool'
  return <>
    <button className="hx-ask" aria-label={label} aria-haspopup="dialog" onClick={open}>
      <img src="/helix/orbit.svg" width="34" height="25" alt="" /><span>{label}</span>
    </button>
    <dialog ref={dialog} className="hx-dialog" aria-label="Site guide" onClose={reset} onClick={event => {
      if (event.target === dialog.current) close()
    }}>
      <div className="hx-sheet">
        <div className="hx-run-top" tabIndex={-1}>
          <p className="hx-dialog-title"><img src="/helix/orbit.svg" width="36" height="26" alt="" /> Site guide</p>
          <button className="hx-close" onClick={close} aria-label="Close guide">×</button>
        </div>
        <div className="hx-context"><div>
          <p className="hx-tag">{answer ? methods[answer.route.method] : 'Exploring'}{idea && ' · ' + idea.views[step].label}</p>
          <p>{context}</p>
        </div></div>
        <div aria-live="polite" aria-busy={pending}>
          {pending ? <p className="hx-question">Checking the site…</p> : answer ? <>
            <p className="hx-question">{answer.question}</p>
            <p>{answer.text}</p>
            {answer.practice && <p className="mt-4">{answer.practice}</p>}
            {answer.links.map(link => link.path.startsWith('https://')
              ? <a className="hx-follow" key={link.path} href={link.path}>{link.title} ↗</a>
              : <Link to={link.path} className="hx-follow" key={link.path} onClick={close}>{link.title} →</Link>)}
          </> : <p className="hx-question">What would you like to explore?</p>}
        </div>
        {!pending && (!answer ? suggestions(pathname, idea).map(q => <button key={q} className="hx-follow" onClick={() => ask(q)}>{q}</button>)
          : <>
            {(editing || options.length > 0) && <div className="guide-options">
              <p>Choose a topic for this question until you reload the page.</p>
              {(editing ? choices : options).map(i => <button key={i} className="hx-follow" onClick={()=>ask(answer.question,i)}>{TOPICS[i][0]}</button>)}
            </div>}
            <Evidence key={answer.question + answer.route.intent + answer.route.method} answer={answer}/>
            <div className="guide-tools">
              <button className="hx-text" onClick={reset}>More questions</button>
              {canTeach && <button className="hx-text" aria-expanded={editing} onClick={()=>setEditing(!editing)}>{editing ? 'Cancel change' : 'Change recommendation'}</button>}
            </div>
          </>)}
        <form onSubmit={event => { event.preventDefault(); void ask(input.current?.value ?? '') }}>
          <input ref={input} maxLength={280} autoComplete="off" required aria-label="Ask a question" placeholder={answer ? 'Ask a follow-up…' : 'Ask about this page or the site'} />
          <button aria-label="Send question">↑</button>
        </form>
        <p className="hx-privacy">Questions stay in this tab. The guide matches them to written answers and site sources. Reload to clear your choices.</p>
        {hasChoices && <button className="hx-text" onClick={()=>{memory.clear();reset()}}>Forget choices</button>}
      </div>
    </dialog>
  </>
}
