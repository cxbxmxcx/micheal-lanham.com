export type IdeaId = 'instinctual-learning' | 'agent-harnesses' | 'metacognition' | 'directed-intelligent-evolution'
export interface IdeaView {
  label: string
  pins: [string, string]
  caption: string
}

export interface Idea {
  id: IdeaId
  title: string
  question: string
  summary: string
  practice: string
  views: [IdeaView, IdeaView]
  resource: { path: string; title: string }
}

export const IDEAS: Idea[] = [
  {
    id: 'instinctual-learning',
    title: 'Instinctual learning',
    question: 'How can an agent know something on day one?',
    practice: 'Give the agent a new task in two fresh sessions. In one session, let it use a procedure it saved earlier. Does it still solve the task? How many attempts does it need each time?',
    summary: 'An agent can write Python in its first session thanks to earlier training. I use the term instinctual learning for the way a system acquires abilities through its lineage or prior learning.',
    views: [
      { label: 'Starting skills', pins: ['Prior learning', 'Starting skills'], caption: 'The gold strands carry prior learning into the agent. Those starting skills give it a way to tackle a problem it’s never seen.' },
      { label: 'New experience', pins: ['Starting skills', 'New procedure'], caption: 'The blue branch represents a procedure the agent saved after a success. Give it a similar task later. Can it reuse that procedure and get a better result?' },
    ],
    resource: { path: '/demos/instinct-engine/', title: 'Play The Instinct Engine' },
  },
  {
    id: 'agent-harnesses',
    title: 'Agent harnesses',
    question: 'What turns a model into an agent?',
    practice: 'Trace a failed test from the command the model wrote to the error it sees on the next turn. Which details did the harness pass along? Which did it leave out?',
    summary: 'A model can write a command to run a test. The harness is the software that runs the command, reads the result and decides what the model needs to see next.',
    views: [
      { label: 'Working together', pins: ['Harness', 'Model'], caption: 'The rings connect the model to memory and tools. If the test fails, the harness can pass the error back to the model for another attempt.' },
      { label: 'Open the harness', pins: ['Memory', 'Tools'], caption: 'The upper stack holds context from earlier steps. The sockets below connect tools. You can change either part while keeping the same model in the middle.' },
    ],
    resource: { path: '/books/ai-agents-in-action-second-edition/', title: 'Explore AI Agents in Action' },
  },
  {
    id: 'metacognition',
    title: 'Metacognition for agents',
    question: 'When should an agent think harder?',
    practice: 'Compare both routes on a mix of familiar and unfamiliar tasks. Record errors, time and cost. Where did the extra reasoning make a difference?',
    summary: 'Metacognition lets an agent monitor how it’s solving a problem and change its approach. Is a familiar procedure reliable here? Is more reasoning worth the time and cost?',
    views: [
      { label: 'Reuse a skill', pins: ['Monitor', 'Familiar route'], caption: 'The monitor recognizes a task that a tested procedure can handle. The short route takes the agent straight to a result it can check.' },
      { label: 'Reason it through', pins: ['Monitor', 'Extra reasoning'], caption: 'When a check fails, the monitor redirects the task. The longer route gives the agent room to reconsider its plan before trying again.' },
    ],
    resource: { path: '/demos/difference-engine/', title: 'Play The Difference Engine' },
  },
  {
    id: 'directed-intelligent-evolution',
    title: 'Directed Intelligent Evolution',
    question: 'How can we improve the agent itself?',
    practice: 'Set aside a few tasks before proposing any designs. Once you select a variation, compare it with its parent on those unseen tasks. Does the improvement hold up?',
    summary: 'We set the goal and decide how to measure progress. A reasoning model studies earlier results and designs variations of the harness. Tests tell us which changes are worth keeping.',
    views: [
      { label: 'Propose designs', pins: ['Parent design', 'Variations'], caption: 'Each branch is a variation on the same design. One might change how the agent chooses tools. Another might change when it checks its work.' },
      { label: 'Select a design', pins: ['Selected design', 'Next generation'], caption: 'Suppose the middle design scores highest when we test all three on the same tasks. It becomes a parent for the next round of variations.' },
    ],
    resource: { path: '/demos/selection-engine/', title: 'Play The Selection Engine' },
  },
]
