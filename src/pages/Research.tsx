import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { TOPICS, type Intent } from '@/data/guideTopics'
import { answerQuestion, type Answer } from '@/lib/helix'
import { createMemory } from '@/lib/guide/brain'
import policy from '@/data/guidePolicy.json'
import GuideRoute from '@/components/helix/GuideRoute'
import Experiments from '@/components/helix/Experiments'
import { IDEAS } from '@/data/ideas'

const examples = ['I know Python. Where do I begin?', 'Which lessons are live?', 'Can you audit our architecture?']
const label = (intent:string) => intent==='clarify'?'Ask a question':TOPICS[intent as Intent][0]

function GuideExample() {
  const [choices] = useState(createMemory)
  const [answer,setAnswer]=useState<Answer>()
  const [pending,setPending]=useState(false)
  const request = useRef(0)
  const field = useRef<HTMLInputElement>(null)
  useEffect(()=>{
    let active=true
    answerQuestion(examples[0],{path:'/research/',choices}).then(result=>{
      if (active && !request.current) setAnswer(result)
    })
    return ()=>{active=false}
  },[choices])
  async function run(query:string, preference?:Intent | 'clear') {
    if (!query.trim()) return
    if (preference==='clear') choices.remove(query)
    else if (preference) choices.set(query,preference)
    const id=++request.current
    setPending(true)
    if(field.current) field.current.value=query
    const reply=await answerQuestion(query.trim(),{path:'/research/',prior:preference ? undefined : answer,choices})
    if(id===request.current) {setAnswer(reply);setPending(false)}
  }

  return <section className="research-hero">
    <div>
      <p className="hx-tag">Research &amp; ideas · Micheal Lanham</p>
      <h1>How does this <br/>site <em>learn?</em></h1>
      <p className="research-intro research-live">Build agents or make games? Correct the guide and ask again. It remembers until you leave this page.</p>
      <noscript>The interactive guide needs JavaScript. You can read the four experiments and their results below.</noscript>
      <form className="research-query" onSubmit={e=>{e.preventDefault();void run(field.current?.value ?? '')}}>
        <input ref={field} maxLength={280} autoComplete="off" required defaultValue={examples[0]} aria-label="Ask the research guide" />
        <button type="submit">Ask <span aria-hidden="true">↗</span></button>
      </form>
      <div className="research-presets">{examples.map((q,i)=><button type="button" onClick={()=>run(q)} key={q}>{['First book','Latest lesson','Team review'][i]}</button>)}</div>
      <div className="research-output" aria-live="polite">
        {pending ? <p>Checking the site…</p> : answer ? <>
          <p>{answer.text}</p>
          {answer.links[0] && (answer.links[0].path.startsWith('https://')
            ? <a className="text-link" href={answer.links[0].path}>{answer.links[0].title} ↗</a>
            : <Link className="text-link" to={answer.links[0].path}>{answer.links[0].title} →</Link>)}
          {answer.route.method==='memory' ? <button className="try-choice" onClick={()=>run(answer.question,'clear')}>Forget this choice</button>
            : answer.question===examples[0] && <button className="try-choice" onClick={()=>run(answer.question,'pythonGame')}>I meant game development</button>}
          {answer.options?.map(i=><button className="try-choice" key={i} onClick={()=>run(answer.question,i)}>{label(i)} →</button>)}
        </> : <p>The guide compares your question to examples from this site and checks the catalogue for an answer.</p>}
      </div>
    </div>
    <div className="research-figure">
      {answer ? <GuideRoute answer={answer}/> : <div className="research-placeholder"><img src="/helix/metacognition-1.webp" width="980" height="700" alt="Two possible paths through a decision" /></div>}
      {answer && <div className="match-strip">
        {answer.route.matches.length ? answer.route.matches.slice(0,2).map(m=>
          <span key={m.intent}><b>{m.score.toFixed(2)}</b>{label(m.intent)}</span>)
          : <span>{answer.route.method==='memory'?'Saved choice · ':''}{answer.reason}</span>}
      </div>}
    </div>
  </section>
}

function Evidence() {
  const { history,results,size }=policy
  const before=results.filter(row=>row.before===row.target).length
  const after=results.filter(row=>row.after===row.target).length
  const end=history.at(-1)!
  return <section id="evidence" tabIndex={-1} className="research-section">
    <p className="hx-tag">Research note · Testing the guide</p>
    <h2>Did the change carry over?</h2>
    <div className="report-grid">
      <div>
        <p>Ask the old guide “Which lessons are live?” and it would tell you about privacy. The word “live” matched a question about live AI. To catch that kind of error we need to check which topic the guide picks.</p>
        <p>We held out {results.length} questions before choosing new examples. The guide sees how it scores on the first set after each change. We use the second set to check whether the improvement carries over to new wording.</p>
        <p>{before===after?'The guide got more of the first set right. Its score on the second set stayed the same. Would you ship the change on that evidence?':after>before?'The new examples also improved the score on the separate set. A larger set would give us a better estimate.':'The guide got more selection questions right and fewer new ones right. This change needs investigation.'}</p>
      </div>
      <div className="score-history">
        <p className="hx-tag">Correct topic · before and after</p>
        {([['Selection questions',history[0].hits,end.hits,size],['Held out questions',before,after,results.length]] as const).map(([name,a,b,n])=>
          <div key={name}><p>{name}<strong>{a} → {b} / {n}</strong></p>
            <div aria-hidden="true"><i style={{width:100*a/n+'%'}}/><i style={{width:100*b/n+'%'}}/></div>
          </div>)}
        <p className="guide-meta">Curated English questions. This checks topic selection only. It tells us nothing about visitor traffic or the quality of an entire answer.</p>
      </div>
    </div>
    <details className="research-audit"><summary>Inspect all {results.length} held out questions</summary>
      <ul>{results.map(row=><li key={row.question}><span>{row.question}</span><span>{row.target===row.after?'Matched':'Missed'} · {label(row.after)}{row.target!==row.after?' (expected '+label(row.target)+')':''}</span></li>)}</ul>
    </details>
    <p className="guide-meta">The guide runs a local copy of <a href="https://huggingface.co/minishlab/potion-base-4M">Potion Base 4M</a> to compare language. It uses your question to find material on this site. Your text stays in this tab. The public examples were written for this experiment.</p>
  </section>
}

export default function Research() {
  return <div className="hx-wrap research">
    <GuideExample/>
    <Experiments/>
    <Evidence/>
    <section className="research-section research-reading">
      <h2>Take the next step.</h2>
      <p className="research-intro">I started using neural networks and evolutionary algorithms in games around 2000. One question from game development still shapes my work. What did the system learn that it can use on the next problem?</p>
      <div>{IDEAS.map(idea=><article key={idea.id}>
        <p className="hx-tag">{idea.title}</p><h3>{idea.question}</h3><p>{idea.practice}</p>
        <Link className="text-link" to={idea.resource.path}>{idea.resource.title} →</Link>
      </article>)}</div>
      <div className="research-links">
        <a className="text-link" href="https://github.com/cxbxmxcx/micheal-lanham.com">Website source on GitHub ↗</a>
        <a className="text-link" href="https://github.com/cxbxmxcx/self-improving-agents">Book companion code ↗</a>
        <Link className="text-link" to="/books/self-improving-agents/">Self-Improving Agents →</Link>
        <Link className="text-link" to="/work/architecture-reviews/#sample">See a sample review →</Link></div>
    </section>
  </div>
}
