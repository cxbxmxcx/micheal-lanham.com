import type { IdeaId, IdeaView } from './ideas'

export type LessonId = 'difference-row' | 'perceptron' | 'multilayer-perceptron' | 'autoencoder' | 'framing'
export interface Diagram {
  id: IdeaId | LessonId
  title: string
  views: [IdeaView, IdeaView]
}

// Two poses illustrate one decision in each game. Keep the actual games
// separate so that a preview never starts a session or downloads Unity.
export const DEMO_DIAGRAMS: Record<string, Diagram> = {
  'selection-engine': {
    id: 'directed-intelligent-evolution', title: 'Selecting a design',
    views: [
      { label: 'Propose designs', pins: ['Parent', 'Candidates'], caption: 'Three variations start from the same design. In the game, you decide which evidence counts when you compare them.' },
      { label: 'Select a design', pins: ['Selected design', 'Next generation'], caption: 'The winning design seeds another round. If your scoring rule rewards the wrong thing, each generation can get better at fooling the judge.' },
    ],
  },
  'instinct-engine': {
    id: 'instinctual-learning', title: 'Skills and experience',
    views: [
      { label: 'Starting skills', pins: ['Prior learning', 'Starting skills'], caption: 'The model brings skills from training. In the game, you control the harness that decides when to use them.' },
      { label: 'New experience', pins: ['Starting skills', 'New procedure'], caption: 'A successful approach becomes a shortcut. You have to catch the moment when that shortcut stops working.' },
    ],
  },
  'difference-engine': {
    id: 'difference-row', title: 'A multiplication rule',
    views: [
      { label: 'Known values', pins: ['Three more', 'Known values'], caption: 'The row goes 3, 6, 9. You could memorize all three values, or notice that each step adds three.' },
      { label: 'Extend the row', pins: ['Same rule', 'Next value'], caption: 'Add three to nine and you get twelve. A rule can generate the next entry even when the table ends.' },
    ],
  },
  perceptron: {
    id: 'perceptron', title: 'A weighted sum',
    views: [
      { label: 'Equal weights', pins: ['Inputs', 'Sum'], caption: 'Here the inputs are 1, 2 and 1. Give each a weight of one and the neuron adds them to get four.' },
      { label: 'Change a weight', pins: ['Double this weight', 'New output'], caption: 'Double the weight on the middle input. Its contribution rises from two to four, so the new sum is six.' },
    ],
  },
  'multilayer-perceptron': {
    id: 'multilayer-perceptron', title: 'A hidden layer',
    views: [
      { label: 'Hidden layer', pins: ['Inputs', 'Hidden layer'], caption: 'Two hidden neurons each read the same pair of inputs. Different weights let them respond to different patterns.' },
      { label: 'Combine signals', pins: ['Hidden layer', 'Output'], caption: 'The last neuron combines both hidden signals to produce one output. In the game you can adjust the weights along each path.' },
    ],
  },
  autoencoder: {
    id: 'autoencoder', title: 'Encoding and decoding',
    views: [
      { label: 'Encode', pins: ['Inputs', 'Code'], caption: 'The encoder turns the two input values into a pair of numbers called the code.' },
      { label: 'Decode', pins: ['Code', 'Reconstruction'], caption: 'The decoder uses the code to rebuild the input. Compare its two outputs with the originals to see how much information survived.' },
    ],
  },
}

export const FRAMING: Diagram = {
  id: 'framing', title: 'Framing a shot from The Traveler',
  views: [
    { label: 'Wide shot', pins: ['Camera', 'The chase'], caption: 'In this frame from The Traveler, the wide shot shows just how close the dinosaur is to the runner.' },
    { label: 'Close-up', pins: ['Tighter framing', 'Reaction'], caption: 'Crop the same frame around the runner’s face. The dinosaur disappears and his expression carries the danger.' },
  ],
}
