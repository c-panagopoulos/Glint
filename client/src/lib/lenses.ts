import { ease, ramp } from "@/lib/timeline"

// The shape of the glasses while they open. All sizes are in lens radii:
// 1 is the radius of one lens at the start, which is --lens in index.css.
const LENS_OFFSET = 1.22 // from the bridge to the centre of a lens
const BRIDGE = { inner: 0.25, outer: 0.355, top: 0.555, height: 0.335 } // the upper part of a ring; top is above the middle

/** 0: two separate lenses. 1: one view that fills the screen. */
export function merged(progress: number) {
  return ramp(progress, 0.22, 0.54)
}

/**
 * The opening, as a function of scroll progress (0 to 1).
 * First the glasses come closer. Then the two round views become one, as with real eyes.
 */
function shapeAt(progress: number) {
  const merge = merged(progress)
  const scale = 1 + 0.5 * ease(ramp(progress, 0.02, 0.22))
  return {
    scale,
    offset: LENS_OFFSET * scale * (1 - ease(merge)),
    growth: merge * merge * 0.76, // added to the radius, as a part of the longest side of the screen
  }
}

/**
 * The same shape as a CSS mask, for the green words: they are green only where a lens covers them.
 * The middle of the masked element must be the middle of the screen.
 */
export function lensMask(progress: number) {
  if (merged(progress) >= 1) return "none"

  const { scale, offset, growth } = shapeAt(progress)
  const radius = `calc(var(--lens) * ${scale} + max(100vw, var(--cover)) * ${growth})`
  const hole = (side: "+" | "-") =>
    `radial-gradient(circle at calc(50% ${side} var(--lens) * ${offset}) 50%, #000 calc(${radius} - 1px), transparent ${radius})`

  const size = (radii: number) => `calc(var(--lens) * ${radii * scale})`
  const { inner, outer, top, height } = BRIDGE
  const ring = `radial-gradient(circle at 50% ${size(outer)}, transparent calc(${size(inner)} - 1px), #000 ${size(inner)}, #000 calc(${size(outer)} - 1px), transparent ${size(outer)})`
  // In CSS, 50% puts the middle of the ring in the middle of the element.
  const bridge = `${ring} 50% calc(50% - ${size(top - height / 2)}) / ${size(2 * outer)} ${size(height)} no-repeat`

  return `${hole("-")}, ${hole("+")}, ${bridge}`
}

/** Fills the canvas with the colour of the night and cuts the two lenses and the bridge out of it. */
export function cutLenses(canvas: HTMLCanvasElement, progress: number) {
  const open = merged(progress) >= 1
  canvas.style.visibility = open ? "hidden" : "visible"
  const context = canvas.getContext("2d")
  if (open || !context) return

  const { width, height } = canvas
  const { scale, offset, growth } = shapeAt(progress)
  const lens = Math.min(height * 0.23, width * 0.184) // the same as --lens
  const radius = lens * scale + growth * Math.max(width, height)
  const x = width / 2
  const y = height / 2

  context.globalCompositeOperation = "source-over"
  context.fillStyle = NIGHT
  context.clearRect(0, 0, width, height)
  context.fillRect(0, 0, width, height)

  context.globalCompositeOperation = "destination-out"
  for (const side of [-1, 1]) {
    context.beginPath()
    context.arc(x + side * offset * lens, y, radius, 0, 2 * Math.PI)
    context.fill()
  }

  const size = lens * scale
  const bridgeTop = y - BRIDGE.top * size
  context.save()
  context.beginPath()
  context.rect(0, bridgeTop, width, BRIDGE.height * size)
  context.clip()
  context.beginPath()
  context.arc(x, bridgeTop + BRIDGE.outer * size, ((BRIDGE.inner + BRIDGE.outer) / 2) * size, 0, 2 * Math.PI)
  context.lineWidth = (BRIDGE.outer - BRIDGE.inner) * size
  context.stroke()
  context.restore()
}

const NIGHT = "#050907" // --color-night
