// The stills and live models share the same 700 × 500 SVG coordinate space.
export function leader(index: number, x: number, y: number) {
  const start = index === 0 ? 'M22 58 H155' : 'M678 442 H545'
  return start + ' L' + x + ' ' + y
}
