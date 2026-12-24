import { ease, ramp } from "@/lib/timeline"

/**
 * The opening, as a function of scroll progress (0 to 1).
 * First the glasses come closer. Then the two round views become one, as with real eyes.
 */
export function glassesScale(progress: number) {
  return 1 + 0.5 * ease(ramp(progress, 0.02, 0.22))
}

/** 0: two separate lenses. 1: one view that fills the screen. */
export function merged(progress: number) {
  return ramp(progress, 0.22, 0.54)
}

/**
 * A CSS mask with two round holes and the bridge between them. World and the green text use the same mask,
 * so text is green only where a lens covers it.
 * --lens is the radius of one lens at the start (see index.css).
 */
export function lensMask(progress: number) {
  const merge = merged(progress)
  if (merge >= 1) return "none"

  const scale = glassesScale(progress)
  const radius = `calc(var(--lens) * ${scale} + ${merge * merge * 76}vmax)`
  const offset = `calc(var(--lens) * ${LENS_OFFSET * scale * (1 - ease(merge))})`
  const hole = (side: "+" | "-") =>
    `radial-gradient(circle at calc(50% ${side} ${offset}) 50%, #000 calc(${radius} - 1px), transparent ${radius})`

  return `${hole("-")}, ${hole("+")}, ${bridge(scale)}`
}

/** A small arch between the lenses: the upper part of a ring, in lens radii. */
function bridge(scale: number) {
  const size = (radii: number) => `calc(var(--lens) * ${radii * scale})`
  const inner = size(0.25)
  const outer = size(0.355)
  const ring = `radial-gradient(circle at 50% ${outer}, transparent calc(${inner} - 1px), #000 ${inner}, #000 calc(${outer} - 1px), transparent ${outer})`

  return `${ring} 50% calc(50% - ${size(0.3875)}) / ${size(0.71)} ${size(0.335)} no-repeat`
}

/** Distance from the bridge to the centre of a lens, in lens radii. */
const LENS_OFFSET = 1.22
