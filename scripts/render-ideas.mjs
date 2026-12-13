// Render the same camera, geometry and poses that visitors see in the viewer.
// This runs only when the illustrations change. The deployed site stays static.
import { writeFile } from 'node:fs/promises'
import { chromium } from '@playwright/test'
import sharp from 'sharp'
import { createServer } from 'vite'

const server = await createServer({ server: { host: '127.0.0.1', port: 0, hmr: false } })
let browser
try {
  await server.listen()
  browser = await chromium.launch({ channel: process.env.CI ? undefined : 'chrome' })
  const page = await browser.newPage({ viewport: { width: 980, height: 700 }, reducedMotion: 'reduce' })
  await page.route('**/illustrations.html', route => route.fulfill({ contentType: 'text/html', body: '<!doctype html><body></body>' }))
  await page.goto(new URL('illustrations.html', server.resolvedUrls.local[0]).href)
  const images = await page.evaluate(async () => {
    const { IDEAS } = await import('/src/data/ideas.ts')
    const { DEMO_DIAGRAMS, FRAMING } = await import('/src/data/diagrams.ts')
    const { mountViewer } = await import('/src/components/helix/viewer.ts')
    const images = []
    const diagrams = [ ...IDEAS, ...Object.values(DEMO_DIAGRAMS), FRAMING ]
    for (const idea of new Map(diagrams.map(item => [item.id, item])).values()) {
      const canvas = document.createElement('canvas')
      canvas.style.cssText = 'display:block;width:980px;height:700px'
      document.body.appendChild(canvas)
      canvas.getContext('webgl2', { alpha: true, antialias: true, preserveDrawingBuffer: true })
      const lines = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
      lines.innerHTML = '<path/><path/><circle/><circle/>'
      const viewer = mountViewer(canvas, idea.id, lines, () => { throw new Error('Lost render context') })
      await viewer.ready
      for (const index of idea.views.keys()) {
        viewer.showStep(index)
        await new Promise(resolve => requestAnimationFrame(resolve))
        const pins = Array.from(lines.querySelectorAll('circle'), point =>
          [Math.round(point.cx.baseVal.value), Math.round(point.cy.baseVal.value)])
        images.push({ id: idea.id, pins, file: idea.id + '-' + index + '.webp', data: canvas.toDataURL().split(',')[1] })
      }
      viewer.dispose()
      canvas.remove()
    }
    return images
  })
  const positions = {}
  for (const { file, data, id, pins } of images) {
    positions[id] ??= []
    positions[id].push(pins)
    await sharp(Buffer.from(data, 'base64')).webp({ quality: 91 }).toFile('public/helix/' + file)
    console.log(file)
  }
  await writeFile('src/data/idea-pins.json', JSON.stringify(positions, null, 2) + '\n')
} finally {
  await browser?.close()
  await server.close()
}
