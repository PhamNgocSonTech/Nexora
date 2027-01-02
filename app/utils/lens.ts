// The bent edge of liquid glass: an SVG filter that shifts what lies behind a pane. Only Chromium runs
// one in `backdrop-filter`; elsewhere a pane keeps the blur and the bright rim from glass.css.
const NS = 'http://www.w3.org/2000/svg'
const EDGE = 34
// A filter goes over every pixel of the pane each frame, which is too much for a phone.
const ROOMY = '(min-width: 768px)'

export const canBend = () => {
  const brands = (navigator as { userAgentData?: { brands: { brand: string }[] } }).userAgentData?.brands
  return !!brands?.some((b) => b.brand === 'Chromium') && matchMedia(ROOMY).matches
}

// Which way, and how far from -1 to 1, the point (x, y) of a rounded pane looks. Nothing in the middle,
// inwards along the edge, like the rim of a thick lens.
export function bend(x: number, y: number, w: number, h: number, r: number, edge: number): [number, number] {
  const px = x - w / 2
  const py = y - h / 2
  const qx = Math.abs(px) - w / 2 + r
  const qy = Math.abs(py) - h / 2 + r
  let n: [number, number]
  let out: number
  if (qx > 0 && qy > 0) {
    const l = Math.hypot(qx, qy)
    n = [qx / l, qy / l]
    out = l - r
  } else if (qx > qy) {
    n = [1, 0]
    out = qx - r
  } else {
    n = [0, 1]
    out = qy - r
  }
  const t = Math.min(1, Math.max(0, 1 + out / edge))
  const m = 1 - Math.sqrt(1 - t * t)
  return [-m * n[0] * Math.sign(px) || 0, -m * n[1] * Math.sign(py) || 0]
}

function bendMap(w: number, h: number, r: number, edge: number) {
  const c = Object.assign(document.createElement('canvas'), { width: w, height: h })
  const pen = c.getContext('2d')
  if (!pen) return undefined
  const image = pen.createImageData(w, h)
  for (let y = 0, k = 0; y < h; y++)
    for (let x = 0; x < w; x++, k += 4) {
      const [dx, dy] = bend(x + 0.5, y + 0.5, w, h, r, edge)
      image.data.set([128 + 127 * dx, 128 + 127 * dy, 128, 255], k)
    }
  pen.putImageData(image, 0, 0)
  return c.toDataURL()
}

let count = 0
export type Lens = { url: string; blur: (px: number) => void; remove: () => void }

export function createLens(w: number, h: number, radius: number): Lens | undefined {
  const r = Math.min(radius, w / 2, h / 2)
  const edge = Math.max(1, Math.min(r, EDGE))
  const map = bendMap(w, h, r, edge)
  if (!map) return undefined
  const svg = document.createElementNS(NS, 'svg')
  svg.setAttribute('aria-hidden', 'true')
  svg.style.cssText = 'position:absolute;width:0;height:0'
  const id = `lens-${++count}`
  svg.innerHTML = `<filter id="${id}" filterUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}" color-interpolation-filters="sRGB">
    <feGaussianBlur stdDeviation="0" result="soft"/>
    <feImage href="${map}" width="${w}" height="${h}" preserveAspectRatio="none" result="map"/>
    <feDisplacementMap in="soft" in2="map" scale="${Math.round(edge * 2.4)}" xChannelSelector="R" yChannelSelector="G"/>
    <feColorMatrix type="saturate" values="1.6"/></filter>`
  document.body.append(svg)
  return {
    url: `url(#${id})`,
    blur: (px) => svg.querySelector('feGaussianBlur')!.setAttribute('stdDeviation', String(px)),
    remove: () => svg.remove(),
  }
}
