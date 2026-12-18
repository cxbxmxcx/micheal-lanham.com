import type { Encoder, Vector } from './encoder'
import { seed, type Example, type Intent } from '@/data/guideTopics'

export function terms(text: string) {
  return (text.toLowerCase().match(/[a-z0-9]+/g) ?? [])
    .filter(word => !/^(the|on|are|when|which|at|what|how|and|your|can|i|me|for|my|we|is|in|an|with|a|of|do|does|to|have|this|where|you|it|please|show|that|our|should|would|find|could|there|be|am|any|will|like|has|us|some|from|want|got|was|s|m|about|who)$/.test(word))
    .map(word => word.endsWith('sses') ? word.slice(0,-2) : word.length > 4 && !word.endsWith('ss') ? word.replace(/s$/, '') : word)
}
function similarity(x?: Vector, y?: Vector) {
  if (!x || !y) return 0
  let dot = 0
  for (let j = 0; j < x.length; j++) dot += x[j] * y[j]
  return Math.max(0, dot)
}

export type Match = { intent: Intent; score: number; example: string }
export const MIN_SCORE = .47
export const MIN_GAP = .04
export function decide(matches: Match[], gap = MIN_GAP) {
  const [best, second] = matches
  if (!best || best.intent === 'unknown' || best.score < MIN_SCORE) return 'unknown'
  if (second && second.intent !== 'unknown' && best.score - second.score < gap && best.score < .93) return 'clarify'
  return best.intent
}

export function createRanker(encoder?: Encoder) {
  function represent(text: string) {
    const words = new Set(terms(text))
    return { words, vector: encoder?.([...words].join(' ')) }
  }
  const cache = new Map<string, ReturnType<typeof represent>>()
  return (query: string, added: readonly Example[] = []) => {
    const input = represent(query)
    const scores = new Map<Intent, Match>()
    for (const [example, intent] of [...seed, ...added]) {
      const row = cache.get(example) ?? represent(example)
      cache.set(example, row)
      let shared = 0
      for (const term of row.words) if (input.words.has(term)) shared++
      const overlap = shared / Math.sqrt(Math.max(1, row.words.size * input.words.size))
      const score = encoder ? .85 * similarity(row.vector, input.vector) + .15 * overlap : overlap
      if (!scores.has(intent) || scores.get(intent)!.score < score) scores.set(intent, { intent, score, example })
    }
    return [...scores.values()].sort((a,b) => b.score - a.score).slice(0, 3)
  }
}
