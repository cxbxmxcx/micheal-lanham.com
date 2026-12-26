import type { CourseLesson, CourseModule } from './courses'

// The first two lessons go out on this day, then one a day. Every date on the
// site follows from it.
const START = Date.UTC(2027, 0, 11)
const DAY = 24 * 60 * 60 * 1000
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const longDate = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

const parts: [title: string, outcome: string, lessons: [code: string, title: string][]][] = [
  ['Start Here', 'Your agent gains a job', [
    ['0.1', 'Welcome to the course'],
    ['0.2', 'Set up your app and choose your agent’s job'],
  ]],
  ['What Is an AI Agent?', 'Your agent gains instructions: version 1', [
    ['1.0', 'Module 1 overview: What is an AI agent?'],
    ['1.1', 'What is an AI agent?'],
    ['1.2', 'The model: the part that reads and writes'],
    ['1.3', 'The harness: everything around the model'],
    ['1.4', 'The agent loop: sense, plan, act, learn'],
    ['1.5', 'Who decides? Four ways to work with AI'],
    ['1.6', 'Build your agent, version 1'],
    ['1.Q', 'Module 1 quiz'],
  ]],
  ['How Agents Get Things Done', 'Your agent gains tools, with clear limits', [
    ['2.0', 'Module 2 overview: How agents get things done'],
    ['2.1', 'Tools: how an agent does things'],
    ['2.2', 'Connecting your agent to your other apps'],
    ['2.3', 'MCP: one shared way to plug apps in'],
    ['2.4', 'Planning: breaking a big job into steps'],
    ['2.5', 'When a web page tries to trick your agent'],
    ['2.Q', 'Module 2 quiz'],
  ]],
  ['What Agents Know and Remember', 'Your agent gains your own documents, and a skill', [
    ['3.0', 'Module 3 overview: What agents know and remember'],
    ['3.1', 'Context: what your agent can see right now'],
    ['3.2', 'Knowledge: working from your own documents'],
    ['3.3', 'Memory: what it keeps between chats'],
    ['3.4', 'Skills: writing down how you like a task done'],
    ['3.Q', 'Module 3 quiz'],
  ]],
  ['Testing and Improving Your Agent', 'Your agent gains test results, and a change you kept or undid', [
    ['4.0', 'Module 4 overview: Testing and improving your agent'],
    ['4.1', 'Test your agent before you trust it'],
    ['4.2', 'Improve it, one change at a time'],
    ['4.3', 'Knowing when to think harder'],
    ['4.4', 'Getting a second opinion'],
    ['4.Q', 'Module 4 quiz'],
  ]],
  ['Teams, and Your Finished Agent', 'Your agent gains a final test and a one-page summary', [
    ['5.0', 'Module 5 overview: Teams, and your finished agent'],
    ['5.1', 'Three ways to run a team of agents'],
    ['5.2', 'The big picture: how it all fits together'],
    ['5.3', 'Using agents responsibly'],
    ['5.4', 'Finish your agent'],
    ['5.Q', 'Module 5 quiz'],
  ]],
]

const dayOf = (index: number) => new Date(START + Math.max(0, index - 1) * DAY)
const short = (day: Date) => day.getUTCDate() + ' ' + MONTHS[day.getUTCMonth()]

/** "12–19 Jan 2027", "27 Jan – 1 Feb 2027" or one day. */
function span(first: Date, last: Date) {
  const end = short(last) + ' ' + last.getUTCFullYear()
  if (+first === +last) return end
  return first.getUTCMonth() === last.getUTCMonth() ? first.getUTCDate() + '–' + end : short(first) + ' – ' + end
}

let count = 0
export const AGENTS_MODULES: CourseModule[] = parts.map(([title, outcome, list], index) => {
  const first = count
  const lessons: CourseLesson[] = list.map(([code, name]) => ({ code, title: name, date: short(dayOf(count++)) }))
  return { code: 'M' + index, title, outcome, dates: span(dayOf(first), dayOf(count - 1)), lessons }
})
export const AGENTS_SCHEDULE = 'Two lessons on ' + longDate.format(dayOf(0)).replace(',', '') + ', then one a day until ' + longDate.format(dayOf(count - 1)).replace(',', '') + ', at 16:00 UTC.'
export const AGENTS_START = longDate.format(dayOf(0)).replace(',', '')
