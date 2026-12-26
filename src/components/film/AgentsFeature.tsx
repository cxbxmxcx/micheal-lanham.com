import { Link } from 'react-router'
import { AGENTS_START } from '@/data/agentsLessons'
import { agentsCourse, agentsView } from '@/data/agentsCourse'
import { loadingProps, responsiveImage } from '@/lib/images'

/** The agents course in one row, for the home page and the course list. */
export default function AgentsFeature({ titleId }: { titleId?: string }) {
  const { path, latest, upcoming } = agentsView
  return <>
    <div className="lesson-screen">
      <img alt="" {...responsiveImage('/courses/agents-key-art.jpg','(max-width: 760px) 92vw, (max-width: 1300px) 48vw, 640px')} {...loadingProps('lazy')} />
    </div>
    <div className="film-home-copy">
      <p className="hx-tag">Free video course · {latest ? '30 lessons, 5 quizzes' : 'Starts '+AGENTS_START}</p>
      <h2 id={titleId}>AI Agents <em>Explained</em> for Students</h2>
      <p>What happens between your request and the agent’s answer? Find out what’s inside an AI agent, then build, test and improve one of your own. No code.</p>
      <div className="catalog-links">
        <Link className="btn-primary" to={path}>{latest ? upcoming ? 'Start with the basics' : 'Open the full course' : 'See what’s in it'}</Link>
        <a className="text-link" href={agentsCourse.resourcesUrl}>Get the lesson files <span aria-hidden="true">↗</span></a>
      </div>
    </div>
  </>
}
