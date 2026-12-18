import policy from '@/data/guidePolicy.json'
import type { Example, Intent } from '@/data/guideTopics'
import { createRanker, decide, type Match } from './rank'
import { loadEncoder } from './encoder'

const added: Example[] = policy.accepted.map(([text, topic]) => [text, topic as Intent])
const offline = createRanker()
let matcher: ReturnType<typeof createRanker> | undefined

export async function prepare() {
  const encoder = await loadEncoder()
  if (encoder) matcher ??= createRanker(encoder)
  return encoder
}

export interface Prediction {
  intent: Intent | 'clarify'
  method: 'model' | 'offline' | 'memory' | 'tool'
  matches: Match[]
}

// Only an explicit correction creates an association. Store no transcripts
// in persistent storage, URLs or server logs. Refreshing starts a fresh visit.
export function createMemory() {
  const preferences = new Map<string, Intent>()
  const key = (question: string) => question.trim().toLowerCase().replace(/\s+/g, ' ').replace(/[?.!]+$/, '')
  return {
    get: (question: string) => preferences.get(key(question)),
    set(question: string, intent: Intent) {
      if (preferences.size >= 30 && !preferences.has(key(question))) preferences.delete(preferences.keys().next().value!)
      preferences.set(key(question), intent)
    },
    remove: (question: string) => preferences.delete(key(question)),
    clear: () => preferences.clear(),
    count: () => preferences.size,
  }
}
export const memory = createMemory()

export function matchWords(question: string): Prediction {
  const matches = offline(question, added)
  return {method:'offline', intent:decide(matches), matches}
}

export async function predict(question: string, choices = memory, gap?: number): Promise<Prediction> {
  const saved = choices.get(question)
  if (saved) return { method:'memory', intent:saved, matches:[] }
  await prepare()
  if (!matcher) return matchWords(question)
  const matches = matcher(question, added)
  return { method:'model', intent:decide(matches, gap), matches }
}
