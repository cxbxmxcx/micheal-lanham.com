import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { IDEAS } from '@/data/ideas'
import policy from '@/data/guidePolicy.json'
import { TOPICS } from '@/data/guideTopics'
import { usePageHash } from '@/lib/usePageHash'
import { createMemory, matchWords, predict, prepare, type Prediction } from '@/lib/guide/brain'
import { lessonAnswer, schedule } from '@/lib/guide/lessons'
import { decide } from '@/lib/guide/rank'
import IdeaScene from './IdeaScene'

const python = 'I know Python. Where do I begin?'
const question = 'Which lessons are live?'

const words = matchWords(python)
function Trial({ index, active }: { index:number; active:boolean }) {
  const idea = IDEAS[index]
  const [preference] = useState(createMemory)
  const [prediction,setPrediction] = useState<Prediction>()
  const [useModel,setUseModel] = useState(false)
  const [connected,setConnected] = useState(false)
  const [cutoff,setCutoff] = useState(4)
  const [generation,setGeneration] = useState(0)
  const [status,setStatus] = useState('')
  const [run,setRun] = useState(policy.history)
  const [selected,setSelected] = useState('')
  const query = index===0 ? python : question
  useEffect(()=>{
    if (!active || (index!==0 && index!==2)) return
    let cancelled=false
    predict(query,preference).then(result=>{if (!cancelled) setPrediction(result)})
    return ()=>{cancelled=true}
  },[active,index,query,preference])
  const taught = prediction?.method === 'memory'
  const result = prediction && decide(prediction.matches,cutoff/100)
  const checking = result==='clarify'
  const gap = prediction?.matches.length ? prediction.matches[0].score - prediction.matches[1].score : 0
  const changed = [taught,connected,checking,generation>0][index]
  const match = useModel ? prediction : words
  const lesson = lessonAnswer('latest',selected||undefined)
  const hit = run[generation]
  const start = run[0].hits

  async function teach() {
    if (taught) preference.clear()
    else preference.set(python,'pythonGame')
    setPrediction(await predict(python,preference))
  }
  async function select() {
    setStatus('Comparing examples…')
    try {
      const [model, {practice,checks}, {selectExamples}] = await Promise.all([
        prepare(), import('@/data/guideCases'), import('@/lib/guide/selection'),
      ])
      if (!model) {setStatus('The model is unavailable. You can still inspect the recorded results below.'); return}
      const {history}=selectExamples(model,practice,checks)
      setRun(history)
      setGeneration(history.length-1)
      setStatus('Selection complete.')
    } catch {setStatus('Couldn’t run the comparison. Retry when the site is available.')}
  }
  const controls = [
    <>
      <p className="trial-input">“{python}”</p>
      <div className="hx-toggle" role="group" aria-label="Starting knowledge">
        <button disabled={taught} aria-pressed={!useModel || prediction?.method==='offline'} onClick={()=>setUseModel(false)}>Words only</button>
        <button disabled={taught || prediction?.method==='offline'} aria-pressed={useModel && prediction?.method!=='offline'} onClick={()=>setUseModel(true)}>With model</button>
      </div>
      <button className="btn-primary" onClick={teach} disabled={!prediction || !useModel}>{taught?'Forget the preference':'Teach a preference'}</button>
      <p className="trial-result" aria-live="polite">{!match?'Checking the guide…':taught
        ? 'You chose game development. Now the guide can reuse your choice. The underlying model stays the same.'
        : (match.intent==='unknown' || match.intent==='clarify' ? 'No clear match' : TOPICS[match.intent][0]) + ' · ' + match.matches[0].score.toFixed(2) + '. Closest example was “' + match.matches[0].example + '”. ' + (match.method==='model'?'Suppose you meant game development. Teach the guide your preference.':prediction?.method==='offline'?'The model is unavailable.':'Try the same words with the trained model.')}</p>
    </>,
    <>
      <label className="trial-select">Course question
        <select value={selected} onChange={e=>setSelected(e.target.value)}>
          <option value="">{question}</option>
          {schedule.map(item=><option key={item.code} value={item.code}>Lesson {item.code} · {item.title}</option>)}
        </select>
      </label>
      <button className="btn-primary" onClick={()=>setConnected(!connected)}>{connected?'Disconnect the schedule':'Connect the schedule'}</button>
      <p className="trial-result" aria-live="polite">{connected ? lesson.text : 'The guide knows you’re asking about a course. Without the schedule it can’t verify the release date.'}</p>
      {connected && <Link className="text-link" to="/courses/learn-ai-filmmaking/#modules">Check the syllabus →</Link>}
    </>,
    <>
      <p className="trial-input">“{question}”</p>
      <label className="trial-range">Minimum gap <output>{(cutoff/100).toFixed(2)}</output>
        <input type="range" min="0" max="30" step="1" value={cutoff} onChange={e=>setCutoff(Number(e.target.value))} />
      </label>
      <button className="btn-primary" disabled={!prediction} onClick={()=>setCutoff(checking?0:30)}>{checking?'Use the closer match':'Ask for clarification'}</button>
      <div className="trial-result" aria-live="polite">{prediction && <>
        <p>{prediction.matches.slice(0,2).map(m=>TOPICS[m.intent][0]+' '+m.score.toFixed(2)).join(' · ')}</p>
        <p>Actual gap {gap.toFixed(2)}. {checking?'Which do you need, the latest video or the lesson files?':result==='latest'?lessonAnswer('latest').text:'The text-only search needs a more specific question.'}</p>
      </>}</div>
    </>,
    <>
      <p className="trial-input">Keep a change only if it fixes a missed question and preserves every previous hit.</p>
      <button className="btn-primary" onClick={select} disabled={status.includes('…')}>{status==='Selection complete.'?'Run selection again':'Run selection'}</button>
      {status && <p role="status" className="guide-meta">{status}</p>}
      {status==='Selection complete.' && <label className="trial-range">Generation <output>{generation} / {run.length-1}</output>
        <input type="range" min="0" max={run.length-1} value={generation} onChange={e=>setGeneration(Number(e.target.value))} />
      </label>}
      <p className="trial-result" aria-live="polite">{generation===0 ? 'Starting guide' : 'Generation '+generation} · {hit.hits} of {policy.size} questions matched.
        {hit.added && <> Tested {hit.tried} {hit.tried===1?'candidate':'candidates'} in this round. The new example was “{hit.added}”</>}</p>
      {generation>0 && <Link className="text-link" to="/research/#evidence">{hit.hits-start} more matches. Did they transfer? ↓</Link>}
    </>,
  ]
  const titles = ['What does the guide already know?', 'Give the guide a tool.', 'When should it ask you?', 'Can we improve the guide?']
  const notes = [
    'Try a question with the model switched off. Now turn it on. What could the guide do on its first attempt, before you taught it anything?',
    'The model can connect “live” with “available.” It takes a course schedule to check which videos you can watch. The harness connects the two.',
    'The guide compares the two closest topics. Raise the gap it requires to accept the first match. You’ll see where a direct answer gives way to a question.',
    'In Directed Intelligent Evolution a reasoning model proposes variations. Here you can try the selection step with a fixed set of examples. Each missed question directs the search toward a topic.',
  ]
  const caption = [
    taught ? 'The blue branch is the correction you just made. It lasts for this experiment.' : 'The gold strands represent prior learning. Training gave this model a way to relate “begin” to “started” before you arrived.',
    connected ? 'The harness checks the course dates and looks for a published video or folder. Change the lesson to test another date.' : 'The model stays in the middle. Connect the schedule to see what the harness adds.',
    checking ? 'The longer route asks you to resolve the ambiguity before the guide commits to an answer.' : 'A large enough gap lets the guide take the short route straight to a result.',
    generation ? 'The highlighted design kept the new example. It becomes the starting point for the next round of tests.' : 'Each branch represents a different example the guide could add. They all face the same questions.',
  ]
  return <article className={'trial-layout'+(active?' is-active':'')} id={idea.id} tabIndex={-1}>
    <div className="trial-copy">
      <p className="hx-tag">Experiment 0{index+1} / 04</p>
      <h3>{titles[index]}</h3><p>{notes[index]}</p>
      {active && <div className="trial-controls">{controls[index]}</div>}
    </div>
    <div className="trial-figure">
      <IdeaScene idea={idea} step={changed?1:0} active={active}/>
      <p className="guide-meta">{caption[index]}</p>
    </div>
  </article>
}

export default function Experiments() {
  const hash = usePageHash()
  const index = Math.max(0,IDEAS.findIndex(idea=>hash==='#'+idea.id))
  return <section id="experiments" className="research-section">
    <h2>Change one thing.</h2>
    <p className="research-intro">Four experiments with this guide. Each runs in your browser and leaves your personal choices alone.</p>
    <nav className="hx-ideas-nav" aria-label="Guide experiments">
      {IDEAS.map((idea,i)=><Link to={'/research/#'+idea.id} key={idea.id} aria-current={index===i?'location':undefined}>
        <img src={'/helix/'+idea.id+'-0.webp'} alt="" loading="lazy" width="140" height="100" />
        <span><small aria-hidden="true">0{i+1}</small>{idea.title}</span>
      </Link>)}
    </nav>
    {IDEAS.map((idea,i)=><Trial key={idea.id + (index===i?'-active':'')} index={i} active={index===i} />)}
  </section>
}
