// Run manually to rebuild the small, self-hosted English wordpiece encoder.
// Read only JSON and float32 data. Never import upstream executable code.
import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'

const revision = '9b3cff412d30be9ae8603fe10224c224f3401869'
async function source(name, digest) {
  const bytes = process.argv[2] ? await readFile(process.argv[2] + name)
    : Buffer.from(await (await fetch('https://huggingface.co/minishlab/potion-base-4M/resolve/' + revision + '/' + name)).arrayBuffer())
  if (createHash('sha256').update(bytes).digest('hex') !== digest) throw Error('Unexpected download for ' + name)
  return bytes
}
const data = await source('model.safetensors', '8a7140edd17ffab30ddcff1135eda127df57abfae856203dbd7b3d061295c31a')
const tokenizer = JSON.parse(await source('tokenizer.json', 'e67e803f624fb4d67dea1c730d06e1067e1b14d830e2c2202569e3ef0f70bb50'))
const start = 8 + Number(data.readBigUInt64LE())
const { embeddings } = JSON.parse(data.subarray(8, start))
const [rows, dimensions] = embeddings.shape
const vocabulary = Object.keys(tokenizer.model.vocab).sort((a,b) => tokenizer.model.vocab[a] - tokenizer.model.vocab[b])
if (vocabulary.length !== rows || dimensions !== 128 || embeddings.dtype !== 'F32' || embeddings.data_offsets[0]) throw Error('Model changed')
const words = Buffer.from(vocabulary.join('\n'))
const header = Buffer.alloc(4)
header.writeUInt32LE(words.length)
const vectors = Buffer.alloc(rows * (dimensions + 4))
for (let i = 0; i < rows; i++) {
  const row = Array.from({length:dimensions}, (_,j) => data.readFloatLE(start + (i*dimensions+j)*4))
  const scale = Math.max(...row.map(Math.abs)) / 127 || 1
  const offset = i * (dimensions + 4)
  vectors.writeFloatLE(scale, offset)
  row.forEach((v,j) => vectors.writeInt8(Math.round(v/scale), offset+4+j))
}
await mkdir('public/guide', {recursive:true})
await writeFile('public/guide/potion-4m-v1.bin',Buffer.concat([header, words, vectors]))
console.log('Packed',rows,'tokens with',dimensions,'components each.')
