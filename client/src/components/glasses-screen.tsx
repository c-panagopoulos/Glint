import { framePadding, type Screen } from "@gmail-reader/glasses/screen"
import { getTextWidth } from "@gmail-reader/glasses/text"

const LINE_HEIGHT = 27 // of the font of the glasses

/** Draws the areas that the G2 app sends to the glasses, on their display of 576 x 288. */
export function GlassesScreen({ screen }: { screen: Screen }) {
  return (
    <svg viewBox="-14 -12 604 312" aria-hidden="true" className="block w-full fill-lens stroke-lens">
      {screen.map(({ name, kind, x, y, width, height, content, brightness }) => {
        const inset = kind === "frame" ? framePadding + 2 : 0
        return (
          <g key={name} opacity={brightness > 2 ? 1 : 0.62}>
            {kind === "line" && <rect x={x} y={y} width={width} height={1.5} stroke="none" />}
            {kind === "frame" && (
              <rect x={x + 1} y={y + 1} width={width - 2} height={height - 2} rx={8} fill="none" strokeWidth={2} />
            )}
            {content.split("\n").flatMap((line, row) =>
              piecesOf(line).map(({ text, offset }) => (
                <text
                  key={`${row}-${offset}`}
                  x={x + inset + offset}
                  y={y + inset + row * LINE_HEIGHT + 20}
                  fontSize={21}
                  fontWeight={450}
                  stroke="none"
                  textLength={getTextWidth(text)}
                  lengthAdjust="spacingAndGlyphs"
                >
                  {text}
                </text>
              ))
            )}
          </g>
        )
      })}
    </svg>
  )
}

/**
 * The app moves text to the right with spaces, and the browser has another font. So every piece
 * between long spaces gets the place and the width that it has on the glasses.
 */
function piecesOf(line: string) {
  return [...line.matchAll(/\S+(?: \S+)*/g)].map((match) => ({
    text: match[0],
    offset: getTextWidth(line.slice(0, match.index)),
  }))
}
