import { useState, type CSSProperties } from "react"

import { framePadding, mark, thickLine, thinLine, type Screen } from "@gmail-reader/glasses/screen"
import { getTextWidth } from "@gmail-reader/glasses/text"

const LINE_HEIGHT = 27 // of the font of the glasses

/** The part of the display that we draw: 576 x 288 with a little space around it. */
export const VIEW = { x: -14, y: -12, width: 604, height: 312 }

const PIECES = new RegExp(`${mark}|${thinLine}+|${thickLine}+|[^\\s${mark}]+(?: \\S+)*`, "g")

const SLIDE = 22 // how far a new view slides, in pixels of the glasses

interface GlassesScreenProps {
  screen: Screen
  /** The name of the area to point at. The others become darker. */
  spotlight?: string
  /** The list that is open, and if one of its rows is open. When they change, the new view slides in. */
  tab?: "mail" | "todo"
  open?: boolean
}

/** Draws the areas that the G2 app sends to the glasses. */
export function GlassesScreen({ screen, spotlight, tab = "mail", open = false }: GlassesScreenProps) {
  // From left to right: the emails, one email, the to-dos, one to-do.
  const place = (tab === "todo" ? 2 : 0) + (open ? 1 : 0)
  const [view, setView] = useState({ place, from: 0 })
  if (view.place !== place) setView({ place, from: Math.sign(place - view.place) * SLIDE })

  return (
    <svg viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.width} ${VIEW.height}`} aria-hidden="true" className="block w-full fill-lens stroke-lens">
      {screen.map(({ name, kind, x, y, width, height, content, brightness }) => {
        const inset = kind === "frame" ? framePadding + 2 : 0
        const normal = brightness > 2 ? 1 : 0.62
        const opacity = !spotlight ? normal : spotlight === name ? 1 : 0.34
        return (
          <g
            key={y === 0 || name === "line0" ? name : `${view.place}-${name}`} // the top row is always there
            style={{ "--shown": opacity, "--from": `${view.from}px` } as CSSProperties}
            className="opacity-(--shown) transition-[opacity,translate] duration-350 ease-out motion-reduce:transition-none starting:[translate:var(--from)_0] starting:opacity-0"
          >
            {kind === "line" && <rect x={x} y={y} width={width} height={1.5} stroke="none" />}
            {kind === "frame" && (
              <rect x={x + 1} y={y + 1} width={width - 2} height={height - 2} rx={8} fill="none" strokeWidth={2} />
            )}
            {content.split("\n").flatMap((line, row) =>
              piecesOf(line).map(({ text, offset }) => {
                const left = x + inset + offset
                const lineTop = y + inset + row * LINE_HEIGHT
                const key = `${row}-${offset}`
                // The browser's font may not have these, or may leave spaces between them.
                if (text === mark) return <rect key={key} x={left + 8} y={lineTop + 3} width={3} height={21} stroke="none" />
                if (text.startsWith(thinLine) || text.startsWith(thickLine)) {
                  const thickness = text.startsWith(thickLine) ? 3 : 1.5
                  return (
                    <rect
                      key={key}
                      x={left}
                      y={lineTop + LINE_HEIGHT / 2 - thickness / 2}
                      width={getTextWidth(text)}
                      height={thickness}
                      stroke="none"
                    />
                  )
                }
                return (
                  <text
                    key={key}
                    x={left}
                    y={lineTop + 20}
                    fontSize={21}
                    fontWeight={450}
                    stroke="none"
                    textLength={getTextWidth(text)}
                    lengthAdjust="spacingAndGlyphs"
                  >
                    {text}
                  </text>
                )
              })
            )}
          </g>
        )
      })}
    </svg>
  )
}

/**
 * The app moves text to the right with spaces, and the browser has another font. So every piece
 * between long spaces gets the place and the width that it has on the glasses. Lines are
 * separate pieces, because we draw them as shapes.
 */
function piecesOf(line: string) {
  return [...line.matchAll(PIECES)].map((match) => ({
    text: match[0],
    offset: getTextWidth(line.slice(0, match.index)),
  }))
}
