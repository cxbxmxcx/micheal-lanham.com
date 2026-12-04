import { Link } from 'react-router'
import { TOOL_DESK, START, RUNWAY_PLANS, PLAN_NOTES, VIDEO_MODELS, MODEL_NOTES, PICTURES, SOUND, EDITING, COSTS, SPENDS, CHANGELOG, SOURCES } from '@/data/tool-desk'
import PageIntro from '@/components/PageIntro'

export default function ToolDesk() {
  return <article className="container-x pb-20">
    <PageIntro back={{ to: TOOL_DESK.coursePath, label: 'Learn AI Filmmaking' }} kicker="Learn AI Filmmaking · Course website" title="Tool Desk">
      <p>The lessons name their prices as of November 2026; this page keeps the current ones. The craft the course teaches doesn’t date — the tools and their prices do.</p>
    </PageIntro>
    <div className="reading-copy max-w-4xl">
      <p className="specimen-label"><time dateTime={TOOL_DESK.checked}>Last checked {TOOL_DESK.checkedLabel}</time></p>

      <h2>What you need to start</h2>
      <ul>{START.map(item => <li key={item}>{item}</li>)}</ul>

      <h2>Runway plans</h2>
      <div className="desk-table" role="region" aria-label="Runway plans" tabIndex={0}>
        <table>
          <thead><tr><th scope="col">Plan</th><th scope="col">Monthly</th><th scope="col">Yearly (per month)</th><th scope="col">Credits</th><th scope="col">Notes</th></tr></thead>
          <tbody>{RUNWAY_PLANS.map(row => <tr key={row.plan}>
            <th scope="row">{row.plan}</th><td>{row.monthly}</td><td>{row.yearly}</td><td>{row.credits}</td><td>{row.note ?? '—'}</td>
          </tr>)}</tbody>
        </table>
      </div>
      <ul className="desk-notes">{PLAN_NOTES.map(note => <li key={note}>{note}</li>)}</ul>

      <h2>Video models: credits per second</h2>
      <div className="desk-table" role="region" aria-label="Video models: credits per second of video made" tabIndex={0}>
        <table>
          <thead><tr><th scope="col">Model</th><th scope="col">Now ({TOOL_DESK.checkedShort})</th><th scope="col">In the lessons (Nov 2026)</th><th scope="col">Used in the course for</th></tr></thead>
          <tbody>{VIDEO_MODELS.map(row => <tr key={row.model}>
            <th scope="row">{row.model}{row.flag && <span className="desk-flag">{row.flag}</span>}</th><td>{row.now}</td><td>{row.lessons}</td><td>{row.use}</td>
          </tr>)}</tbody>
        </table>
      </div>
      <ul className="desk-notes">{MODEL_NOTES.map(note => <li key={note}>{note}</li>)}</ul>

      <h2>Pictures</h2>
      <ul>{PICTURES.map(item => <li key={item}>{item}</li>)}</ul>

      <h2>Sound and music</h2>
      <ul>{SOUND.map(item => <li key={item}>{item}</li>)}</ul>

      <h2>Editing, effects and colour</h2>
      <ul>{EDITING.map(item => <li key={item}>{item}</li>)}</ul>

      <h2>What a film costs</h2>
      {COSTS.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
      <p>Real spends from the course, as the lessons state them:</p>
      <div className="desk-table" role="region" aria-label="Real spends from the course" tabIndex={0}>
        <table>
          <thead><tr><th scope="col">Shoot</th><th scope="col">What it cost</th></tr></thead>
          <tbody>{SPENDS.map(row => <tr key={row.what}><th scope="row">{row.what}</th><td>{row.spend}</td></tr>)}</tbody>
        </table>
      </div>

      <h2>What changed</h2>
      <ul>{CHANGELOG.map(entry => <li key={entry.date + entry.text}><strong className="desk-date">{entry.date}</strong> — {entry.text}</li>)}</ul>

      <h2>Sources</h2>
      <p>Checked against {SOURCES.map((source, index) => <span key={source.url}>{index > 0 && ' and '}<a className="inline-link" href={source.url}>{source.name}</a></span>)}. Prices in US dollars, before tax.</p>
      <p>Back to the course: <Link className="inline-link" to={TOOL_DESK.coursePath}>Learn AI Filmmaking</Link>.</p>
    </div>
  </article>
}
