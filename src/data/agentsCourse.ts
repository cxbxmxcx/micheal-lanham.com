import { COURSES, type CourseModule } from './courses'
import { courseView, type CourseArt } from './courseView'

// One still for each module, from the lessons.
const stills: (CourseArt & { question: string })[] = [
  { image: '/courses/agents-direction.jpg', label: 'From lesson 0.1', title: 'Welcome to the course', question: 'What is this course, and what do I need?',
    alt: 'You stand on a hill and point the way. The robot has reached the flag on the next hill, up a line of stepping stones. The words read: The agent takes the steps. You set the direction.' },
  { image: '/courses/agents-loop.jpg', label: 'From lesson 1.4', title: 'The agent loop', question: 'What is an AI agent?',
    alt: 'The robot sits inside a loop of arrows that joins four signs: sense, plan, act and learn.' },
  { image: '/courses/agents-key.jpg', label: 'From lesson 2.0', title: 'How agents get things done', question: 'How does an agent get things done?',
    alt: 'A hand holds out a key with a calendar on its tag. The robot reaches for it, in front of a row of closed shutters.' },
  { image: '/courses/agents-recipe-card.jpg', label: 'From lesson 3.4', title: 'Skills', question: 'What does an agent know, and why does it forget?',
    alt: 'A recipe card in a box marked Skill, next to a cake fresh from the oven. A dog licks the sugar off the top.' },
  { image: '/courses/agents-driving-test.jpg', label: 'From lesson 4.1', title: 'Test your agent before you trust it', question: 'How do you know it’s any good?',
    alt: 'Seen through a windscreen: a sheep puts its head in at the car window, over the checklist for a driving test, while the driver raises a hand.' },
  { image: '/courses/agents-team.jpg', label: 'From lesson 5.1', title: 'Three ways to run a team of agents', question: 'When are several agents better than one?',
    alt: 'Three robots side by side, each at its own bench with its own papers.' },
]

// What each video covers, as on the lesson files’ pages.
const about: Record<string, string> = {
  '0.1': 'What the course teaches, who it’s for and how it works. By the end you’ll be able to explain an AI agent, and you’ll have built one of your own.',
  '0.2': 'Choose ChatGPT, Claude or Gemini, keep private things private, and write your agent’s job in one sentence.',
  '1.0': 'An apartment search keeps going over budget. See what’s inside an agent, and why it helps to know.',
  '1.1': 'Three days in Montreal on $600. Goal, action and choice: how an agent differs from a chatbot and from automation.',
  '1.2': 'How a model writes a reply one piece at a time, and why it can be fluent and wrong. Try the same question with the page and without it.',
  '1.3': 'Instructions, tools, memory and limits: everything around the model, through a chef, a kitchen and an escape-room puzzle.',
  '1.4': 'Sense, plan, act, learn. Follow an agent around the loop, and see why “done” doesn’t mean “right”.',
  '1.5': 'From doing it all yourself to letting an agent work alone. List what yours can do without asking, and what it must ask about.',
  '1.6': 'Write instructions that can be tested, then test them. Our example: is a used electric car a sensible first car?',
  '1.Q': 'Five new situations, with a pause to choose your answer and the reason after each one.',
  '2.0': 'What you’ll do in this module: give your agent tools, connect an app, and set limits that hold.',
  '2.1': 'The model asks, the harness does it, and the result comes back. Watch your agent use web search, and find what it chose to look up.',
  '2.2': 'Give an agent permission to use another app, only as much as it needs, and decide when it has to ask you.',
  '2.3': 'What the Model Context Protocol is, how an AI app finds out what another app can do, and why a plug that fits isn’t a plug you trust.',
  '2.4': 'When to ask for a plan first, and why plans have to change. Ask your agent for one, and correct it before the work starts.',
  '2.5': 'Hidden instructions, also called prompt injection, and how to limit the harm: less access, and your yes before anything important.',
  '2.Q': 'Five new situations, with a pause to choose your answer and the reason after each one.',
  '3.0': 'What you’ll do in this module: give your agent the right information, and find out what it can and can’t remember.',
  '3.1': 'How an agent can lose track of something you told it, even in a short chat. Start a fresh one with only what the job needs.',
  '3.2': 'Is a burst pipe covered? How an agent works from your own documents, and how to check the line behind an answer.',
  '3.3': 'It still thinks you’re vegetarian. What an app keeps between chats, how an old memory can mislead, and a test to try.',
  '3.4': 'Turn a task you keep explaining into a short set of steps that you can use again anywhere.',
  '3.Q': 'Five new situations, with a pause to choose your answer and the reason after each one.',
  '4.0': 'What you’ll do in this module: find out how well your agent works, and use the results to improve it.',
  '4.1': 'Decide what a good answer looks like before you see one. Write five tests, run each one twice, and score your agent.',
  '4.2': 'Change one thing and test again. Keep it only if it helps and nothing else gets worse.',
  '4.3': 'How an agent can watch its own work and slow down when something’s off. Add one rule for when yours should stop and check.',
  '4.4': 'Use a second agent to check the first, and see why it needs fresh eyes.',
  '4.Q': 'Five new situations, with a pause to choose your answer and the reason after each one.',
  '5.0': 'What you’ll do in this module: decide when a job needs more than one agent, use agents responsibly, and finish yours.',
  '5.1': 'One agent first. Then an assembly line, a manager, or a group around a table, and how each one goes wrong.',
  '5.2': 'The same loop in one agent, in a long project and in a team. Then explain an agent to someone who’s only heard the word.',
  '5.3': 'What to hand over, what to keep doing yourself, what to keep out, and when to tell people you used AI.',
  '5.4': 'A final test, a one-page summary of your agent, and where to go next.',
  '5.Q': 'Five new situations, with a pause to choose your answer and the reason after each one.',
}

export const agentsCourse = COURSES.find(course => course.slug === 'ai-agents-explained-for-students')!
const still = (module: CourseModule) => stills[agentsCourse.modules.indexOf(module)]
export const agentsView = courseView(agentsCourse, {
  art: still,
  about: lesson => about[lesson.code],
  shelf: { id: 'build', label: 'What you’ll build' },
  downloads: 'When a lesson says “in the resources”, it means its files on GitHub. They’re all there now, with the captions. You can download each video from Google Drive.',
  beforeRelease: 'Each video arrives on its release day.',
})
export const agentsModules = agentsCourse.modules.map(module => ({ module, art: still(module), question: still(module).question }))

export const OUTCOMES = [
  'Explain what an AI agent is, and tell one from a chatbot or ordinary automation.',
  'Describe what’s inside an agent, and how the parts work together.',
  'Write clear instructions for an agent that does a job you choose.',
  'Connect an agent to your other apps, limit what it can reach, and decide what it can do without asking.',
  'Give an agent your own documents to work from, and understand what it remembers.',
  'Test an agent, improve it using the results, and decide how far to trust it.',
]

/** "An agent is a model in a harness", one picture at a time. */
export const PARTS = [
  { label: 'Model', image: '/courses/agents-part-model.jpg', alt: 'The model, drawn as a pink brain on a stand.',
    caption: 'The model reads and writes, and chooses the next step. It can’t look at your calendar itself. It can only ask.' },
  { label: 'Harness', image: '/courses/agents-part-harness.jpg', alt: 'The harness, drawn as a robot with an empty glass dome and a dark screen.',
    caption: 'The harness is everything around the model: its instructions, tools, memory and limits. It’s the part you can change.' },
  { label: 'Agent', image: '/courses/agents-part-agent.jpg', alt: 'The agent: the brain sits in the robot’s dome, and the robot’s face lights up in a smile.',
    caption: 'Put them together and you have an agent. The model chooses the steps, and the harness carries them out.' },
]
