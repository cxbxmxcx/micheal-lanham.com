import { useState } from 'react'
import { Link } from 'react-router'
import { AGENTS_START } from '@/data/agentsLessons'
import { agentsCourse, agentsModules, agentsView, OUTCOMES, PARTS } from '@/data/agentsCourse'
import { loadingProps, responsiveImage } from '@/lib/images'
import CoursePage from './CoursePage'

const KEY_ART = '/courses/agents-key-art.jpg'
const KEY_ART_ALT = 'A young woman with a map points up a grassy hill. Her robot, with a pink brain in its glass dome, is on the third of seven stepping stones that lead to an orange flag.'
const POSTER_ALT = 'The course poster: a young woman with a map points the way, and a smiling robot with a pink brain in its glass dome stands at the foot of a hill. Stepping stones climb to an orange flag. It reads “The Bearded AI Guy presents — AI Agents Explained for Students — The agent takes the steps. You set the direction. — A free video course”, with the start date, Micheal Lanham’s name and a note that the key art was made with AI.'

function Opening() {
  return <div className="course-player">
    <div className="lesson-screen">
      <img alt={KEY_ART_ALT} {...responsiveImage(KEY_ART,'(max-width: 840px) 92vw, (max-width: 1600px) 53vw, 840px')} {...loadingProps('high')} />
    </div>
    <div className="player-copy">
      <p className="hx-tag">Starts {AGENTS_START}</p>
      <h2>Explain an AI agent. Then build one.</h2>
      <p>Give an AI agent a goal, and it chooses its own next steps. Find out what’s inside one, then build, test and improve one of your own. No code.</p>
      <div className="player-resources">
        <a className="text-link" href={agentsCourse.resourcesUrl}>Lesson files <span aria-hidden="true">↗</span></a>
        <a className="text-link" href={agentsCourse.channelUrl}>{agentsCourse.channelName} on YouTube <span aria-hidden="true">↗</span></a>
      </div>
      <div className="player-steps">
        <Link className="btn-primary" to="#modules">See the lessons <span aria-hidden="true">↓</span></Link>
        <Link className="text-link" to="#outcomes">What you’ll learn <span aria-hidden="true">↓</span></Link>
      </div>
    </div>
  </div>
}

function ModelInHarness() {
  const [part, setPart] = useState(0)
  return <aside className="shot-practice" aria-label="What’s inside an agent">
    <p className="hx-tag">Take one apart</p>
    <h2>An agent is a model in a harness</h2>
    <div className="agent-parts">
      {PARTS.map((item, i) => <img key={item.label} alt={item.alt} aria-hidden={part !== i} data-shown={part === i} {...responsiveImage(item.image,'(max-width: 840px) 92vw, 480px')} {...loadingProps('lazy')} />)}
    </div>
    <div className="hx-toggle" role="group" aria-label="Parts of an agent">
      {PARTS.map((item, i) => <button key={item.label} type="button" aria-pressed={part === i} onClick={() => setPart(i)}>{item.label}</button>)}
    </div>
    <p aria-live="polite" className="hx-explanation">{PARTS[part].caption}</p>
    <Link to="#resources" className="resources-jump">What you need to take part <span aria-hidden="true">↓</span></Link>
  </aside>
}

function Build() {
  return <section className="film-shelf" id="build" aria-labelledby="build-title">
    <p className="hx-tag">One project all the way through</p>
    <h2 id="build-title">Your agent gains something in every module</h2>
    <p className="reel-intro">We build a research assistant that shows where every fact came from. You build yours, for a job you choose in lesson 0.2.</p>
    <ul className="module-cards">
      {agentsModules.map(({ module, art, question }) => <li key={module.code}>
        <img alt={art.alt} {...responsiveImage(art.image,'(max-width: 600px) 92vw, (max-width: 980px) 45vw, 410px')} {...loadingProps('lazy')} />
        <p className="film-label">{module.code === 'M0' ? 'First' : 'Module '+module.code.slice(1)} · {module.dates}</p>
        <h3>{module.title}</h3>
        <p>{question}</p>
        <p className="module-gain">{module.outcome}</p>
        <Link className="text-link" to={'#'+agentsView.moduleId(module)} aria-label={'Lessons in '+module.title}>Lessons <span aria-hidden="true">↑</span></Link>
      </li>)}
    </ul>
  </section>
}

function Resources() {
  return <section className="film-resources" id="resources" aria-labelledby="resources-title">
    <figure className="onesheet">
      <a className="onesheet-link" href={agentsCourse.playlistUrl ?? agentsCourse.channelUrl}>
        <img alt={POSTER_ALT} {...responsiveImage(agentsCourse.poster, '272px')} {...loadingProps('lazy')} />
        <span className="onesheet-cta">Watch on YouTube <span aria-hidden="true">↗</span></span>
      </a>
      <figcaption>Course poster. Key art made with AI.</figcaption>
    </figure>
    <div>
      <p className="hx-tag">Before you start</p>
      <h2 id="resources-title">What you need</h2>
      <p>A computer with a web browser, and an account with ChatGPT, Claude or Gemini. Each app has its own age rules, and lesson 0.2 covers them.</p>
      <p>The videos and files are free, and the main steps are planned around free accounts. You don’t need to code or know anything about AI.</p>
    </div>
    <div>
      <p className="hx-tag">Course resources</p>
      <h2>How it runs</h2>
      <p>{agentsCourse.size}, {agentsCourse.runtime}. {agentsCourse.schedule}</p>
      <div className="resource-links">
        {agentsCourse.playlistUrl && <a className="text-link" href={agentsCourse.playlistUrl}>Course playlist ↗</a>}
        <a className="text-link" href={agentsCourse.channelUrl}>{agentsCourse.channelName} on YouTube ↗</a>
        <a className="text-link" href={agentsCourse.resourcesUrl}>All the lesson files on GitHub ↗</a>
        <Link className="text-link" to={'/books/'+agentsCourse.bookSlug+'/'}>The book: AI Agents in Action, second edition →</Link>
      </div>
    </div>
  </section>
}

export default function AgentsCourse() {
  return <CoursePage view={agentsView} opening={<Opening />} aside={<ModelInHarness />}>
    <Build />
    <section className="film-essentials course-outcomes" id="outcomes" aria-labelledby="outcomes-title">
      <div>
        <p className="hx-tag">What you’ll learn</p>
        <h2 id="outcomes-title">{agentsCourse.motto}</h2>
      </div>
      <div>
        <p>By the end, you’ll be able to:</p>
        <ul>{OUTCOMES.map(outcome => <li key={outcome}>{outcome}</li>)}</ul>
      </div>
    </section>
    <Resources />
  </CoursePage>
}
