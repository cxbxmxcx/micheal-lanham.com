import type { Example } from '@/data/guideTopics'
import type { Encoder } from './encoder'
import { createRanker, decide } from './rank'

// Score the routing decision, never the wording of a response. A candidate
// has to fix another phrasing and preserve each previously correct route.
export function selectExamples(encoder: Encoder, practice: Example[], checks: Example[]) {
  const rank = createRanker(encoder)
  const accepted: Example[] = []
  const grade = (additions: Example[]) => checks.map(([q, expected]) => decide(rank(q, additions)) === expected)
  const total = (hits: boolean[]) => hits.filter(Boolean).length
  let best = grade([])
  const history = [{ added: '', hits: total(best), tried: 0 }]
  for (let generation = 0; generation < 8; generation++) {
    const misses = new Set(checks.filter((_,i) => !best[i]).map(row => row[1]))
    const candidates = practice.filter(example => misses.has(example[1]) && !accepted.includes(example))
    let winner: Example | undefined
    let next = best
    for (const example of candidates) {
      const hits = grade([...accepted, example])
      if (hits.some((hit,i) => !hit && best[i])) continue
      if (total(hits) > total(next)) {
        winner = example
        next = hits
      }
    }
    if (!winner) break
    accepted.push(winner)
    best = next
    history.push({ added: winner[0], hits: total(best), tried: candidates.length })
  }
  return { accepted, history, size: checks.length }
}
