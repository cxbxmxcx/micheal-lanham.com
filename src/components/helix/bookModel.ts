import { BoxGeometry, type Group } from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import type { Book } from '@/data/books'
import { responsiveImage } from '@/lib/images'
import { type Studio } from './studio'

export interface BookDisplay {
  book: Book
  neighbors?: Book[]
}

// The front is the supplied artwork. The typography on the back and spine
// is a reading guide drawn from the site, not a facsimile of a print edition.
function jacket(studio: Studio, book: Book, back: boolean, aspect: number) {
  const height = Math.round(640 / aspect)
  return studio.print(640, height, ctx => {
    const bg = ctx.createLinearGradient(0, 0, 540, height)
    bg.addColorStop(0, '#154351')
    bg.addColorStop(1, '#04171f')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, 640, height)
    ctx.strokeStyle = '#e6bc7c'
    ctx.lineWidth = 2
    ctx.strokeRect(24, 24, 592, height - 48)
    ctx.fillStyle = '#ffcc88'
    ctx.font = '600 23px monospace'
    ctx.fillText(back ? 'READING GUIDE' : 'IN DEVELOPMENT', 60, 94)
    ctx.fillText(book.publisher.toUpperCase(), 60, height - 72)
    ctx.fillStyle = '#fff5e1'
    function block(text: string, top: number, size: number, bold = false) {
      ctx.font = (bold ? 'bold ' : '') + size + 'px Arial'
      let line = ''
      for (const word of text.split(' ')) {
        const next = line ? line + ' ' + word : word
        if (line && ctx.measureText(next).width > 524) {
          ctx.fillText(line, 60, top, 526)
          top += size * 1.22
          line = word
        } else line = next
      }
      ctx.fillText(line, 60, top, 526)
      return top + size * 1.24
    }
    const y = block(book.title, 175, back ? 43 : 54, true)
    ctx.fillStyle = '#c7f3f2'
    block(back ? book.audience : book.subtitle, y + 28, 35)
    ctx.fillStyle = '#f4d8a6'
    ctx.font = '30px Georgia'
    ctx.fillText('Micheal Lanham', 60, height - 126)
  })
}

export function createBooks(root: Group, display: BookDisplay, studio: Studio) {
  const { group, mesh, plane, picture, print, pulse, ring, gold, trim, dark, ivory } = studio
  function volume(book: Book, featured: boolean) {
    const image = book.cover && responsiveImage(book.cover, '360px')
    const aspect = image && image.width && image.height ? image.width / image.height : .75
    const h = 3.35, w = h * aspect, d = .32
    const body = group(root)
    const binding = book.publisher === 'Manning' ? dark : studio.enamel
    // A small lip beyond the paper block catches light along the boards.
    mesh(body, new BoxGeometry(w - .09, h - .102, d), ivory, [-.018, 0, 0])
    for (const side of [-1, 1]) {
      mesh(body, new RoundedBoxGeometry(w, h, .047, 2, .016), binding, [0, 0, side * .178])
    }
    for (let i = 0; i < 10; i++) {
      mesh(body, new BoxGeometry(.006, h - .12, .004), trim, [w / 2 - .061, 0, (i - 4.5) * .029])
    }
    const cover = image ? picture(image.src) : jacket(studio, book, false, aspect)
    plane(body, w - .01, h - .016, .204, cover)
    const spine = group(body, [-w / 2 + .015, 0, 0])
    mesh(spine, new RoundedBoxGeometry(.078, h, .396, 3, .038), binding, [0, 0, 0])
    for (const y of [-1.46, -1.4, 1.4, 1.46]) mesh(spine, new BoxGeometry(.084, .022, .398), gold, [0, y, 0])
    const type = print(1024, 136, ctx => {
      ctx.fillStyle = '#f1cc8b'
      ctx.font = 'bold 55px Arial'
      ctx.textAlign = 'center'
      ctx.fillText(book.title, 512, 88, 984)
    })
    const label = group(spine, [-.041, 0, 0])
    label.rotation.set(0, -Math.PI / 2, -Math.PI / 2, 'YXZ')
    plane(label, 2.6, .33, 0, type)
    if (featured) {
      const back = plane(body, w - .01, h - .016, -.204, jacket(studio, book, true, aspect))
      back.rotation.y = Math.PI
    }
    return body
  }
  const book = volume(display.book, true)
  const neighbors = (display.neighbors ?? []).map((neighbor, i) => {
    const item = volume(neighbor, false)
    const side = i === 0 ? -1 : 1
    item.position.set(1.94 * side, -.04, -1.06)
    item.rotation.set(.04, -.54 * side, -.064 * side)
    return item
  })
  const base = group(root, [0, -1.79, -.09])
  base.rotation.x = Math.PI / 2 - .12
  base.scale.y = .54
  for (const r of [1.59, 1.88]) ring(base, r, .009, 0, r < 1.7 ? gold : trim)
  for (const x of [-1, 1]) pulse(base, [x * 1.88, 0, 0], .036)
  const orbit = group(root, [0, .1, -1.5])
  orbit.rotation.set(.38, 0, .43, 'ZXY')
  orbit.scale.y = .49
  ring(orbit, 2.55, .012, 0, gold)
  for (const x of [-2.55, 2.55]) pulse(orbit, [x, 0, 0], .055)
  return (t: number) => {
    book.rotation.set(-.065 + t * .185, .54 + (Math.PI - .41) * t, -.035 * (1 - t), 'YXZ')
    book.position.y = .087 * (1 - t)
    book.scale.setScalar(1 + .14 * t)
    base.visible = t < .45
    orbit.visible = !neighbors.length && t < .45
    neighbors.forEach(item => {
      item.visible = t < .997
      item.scale.setScalar(.81 * (1 - t))
    })
    return []
  }
}
