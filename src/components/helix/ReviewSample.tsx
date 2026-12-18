import { useState } from 'react'
import { Link } from 'react-router'
import { createMemory } from '@/lib/guide/brain'
import { answerQuestion, type Answer } from '@/lib/helix'

const examples = [
  {question:'Which lessons are live?', old:'The guide explained how it handled private questions.', diagnosis:'A rule matched the word “live” before the guide had checked the subject of the question.', change:'Match the question to a course topic, then check the release schedule before returning any links.', expected:'latest'},
  {question:'I know Python. Where do I begin?', old:'The guide suggested a Python game development book.', diagnosis:'The search gave a word in a title more weight than the reader’s goal. It had no way to remember a correction.', change:'Compare the question with examples for both audiences and let the visitor change the recommendation.', expected:'start'},
]
export default function ReviewSample() {
  const [index,setIndex] = useState(0)
  const [reply,setReply] = useState<Answer>()
  const [pending,setPending] = useState(false)
  const item = examples[index]
  async function check() {
    setPending(true)
    setReply(await answerQuestion(item.question,{path:'/work/architecture-reviews/', choices:createMemory()}))
    setPending(false)
  }
  return <section className="review-example" id="sample" tabIndex={-1}>
    <p className="hx-tag">Sample review · This site’s guide</p>
    <h2>Can you reproduce the failure?</h2>
    <p>These two questions exposed problems in an earlier version of the guide. Pick a finding and test it with a fresh copy of the guide, free of any saved choices.</p>
    <div className="hx-toggle" role="group" aria-label="Review finding">
      {['Lesson lookup','Book choice'].map((name,i)=><button type="button" key={name} disabled={pending} aria-pressed={i===index} onClick={()=>{setIndex(i);setReply(undefined)}}>{name}</button>)}
    </div>
    <h3>“{item.question}”</h3>
    <dl>
      <dt>Observed</dt><dd>{item.old}</dd>
      <dt>Cause</dt><dd>{item.diagnosis}</dd>
      <dt>Change</dt><dd>{item.change}</dd>
    </dl>
    <button className="btn-primary" type="button" disabled={pending} onClick={check}>{pending?'Testing…':'Test the current guide'}</button>
    <div aria-live="polite">{reply && <div className="trial-result">
      <strong>{reply.route.intent===item.expected?'Expected topic matched':'Different topic selected'}</strong>
      <p>{reply.text}</p>
    </div>}</div>
    <Link className="text-link" to="/research/#evidence">Read the full comparison →</Link>
  </section>
}
