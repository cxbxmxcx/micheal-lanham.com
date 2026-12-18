// A compact English Model2Vec encoder. Use the same tokenizer and cosine
// similarity in the browser and in the offline evaluation.
export const MODEL_URL = '/guide/potion-4m-v1.bin'
export type Vector = Float32Array
export type Encoder = (text: string) => Vector
const DIM = 128

export function createEncoder(bytes: Uint8Array): Encoder {
  const data = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  const offset = 4 + data.getUint32(0, true)
  const vocab = new TextDecoder().decode(bytes.subarray(4, offset)).split('\n')
  if (vocab.length !== 29528 || offset + vocab.length * (DIM + 4) !== bytes.length) throw Error('Invalid guide model')
  const tokens = new Map(vocab.map((name, i) => [name, offset + i * (DIM + 4)]))

  function pieces(word: string) {
    if (word.length > 100) return []
    const offsets: number[] = []
    for (let start = 0; start < word.length;) {
      let end = word.length
      while (end > start) {
        const id = tokens.get((start === 0 ? '' : '##') + word.slice(start, end))
        if (id !== undefined) {
          offsets.push(id)
          break
        }
        end--
      }
      if (start === end) return []
      start = end
    }
    return offsets
  }

  return text => {
    const out = new Float32Array(DIM)
    const words = text.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').match(/[a-z0-9]+/g) ?? []
    for (const word of words) for (const base of pieces(word)) {
      const scale = data.getFloat32(base, true)
      for (let j = 0; j < DIM; j++) out[j] += scale * data.getInt8(base + j + 4)
    }
    const norm = Math.hypot(...out) || 1
    for (let j = 0; j < DIM; j++) out[j] /= norm
    return out
  }
}

let loaded: Promise<Encoder | undefined> | undefined
export function loadEncoder() {
  return loaded ??= fetch(MODEL_URL, { signal: AbortSignal.timeout?.(8000) }).then(async response => {
    if (!response.ok) throw Error('Guide unavailable')
    return createEncoder(new Uint8Array(await response.arrayBuffer()))
  }).catch(() => {
    loaded = undefined
    return undefined
  })
}
