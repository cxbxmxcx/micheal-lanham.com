import { createServer } from 'vite'
import { readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
const file = 'src/data/guidePolicy.json'
const vite = await createServer({server:{middlewareMode:true, hmr:false},appType:'custom'})
try {
  const load = name => vite.ssrLoadModule('/src/lib/guide/' + name + '.ts')
  const { createEncoder, MODEL_URL } = await load('encoder')
  const { createRanker, decide } = await load('rank')
  const { selectExamples } = await load('selection')
  const { seed } = await vite.ssrLoadModule('/src/data/guideTopics.ts')
  const { practice, checks, audit } = await vite.ssrLoadModule('/src/data/guideCases.ts')
  const keys = [...seed, ...practice, ...checks, ...audit].map(([q])=>q.trim().toLowerCase())
  if (new Set(keys).size !== keys.length) throw Error('Duplicate guide question across evaluation sets')
  const bytes = await readFile('public' + MODEL_URL)
  if (createHash('sha256').update(bytes).digest('hex') !== '6473091187fa5c2bda62aabe96ff545f631f4ca756622a6eb3997aaf139cf46e') throw Error('Unexpected guide model')
  const encoder = createEncoder(bytes)
  const model = selectExamples(encoder, practice, checks)
  const rank = createRanker(encoder)
  const results = audit.map(([question, target]) => ({
    question, target, before: decide(rank(question)), after: decide(rank(question, model.accepted)),
  }))
  const report = JSON.stringify({ ...model, results }, null, 2) + '\n'
  console.table(model.history)
  console.log('Held out', results.filter(r=>r.before===r.target).length, '=>', results.filter(r=>r.after===r.target).length, 'of', results.length)
  if (process.argv.includes('--details')) console.table([...practice,...checks].map(([q,want])=>{
    const matches = rank(q,model.accepted)
    return [q,want,decide(matches),...matches.map(m=>m.intent+' '+m.score.toFixed(2))]
  }))
  if (process.argv.includes('--check')) {
    const regressions = results.filter(r=>r.before===r.target && r.after!==r.target)
    if (regressions.length) throw Error('Lost previously correct held-out routes: ' + regressions.map(r=>r.question).join(', '))
    if ((await readFile(file,'utf8')).replaceAll('\r','') !== report) throw Error('Run npm run guide:train to regenerate the guide policy and evaluation.')
  } else await writeFile(file,report)
} finally {
  await vite.close()
}
