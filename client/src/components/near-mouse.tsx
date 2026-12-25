import { useReducedMotion } from "motion/react"
import { Fragment, useEffect, useRef } from "react"

const LIGHT = 300
const HEAVY = 650
/** How far the mouse reaches, in heights of the letters. */
const REACH = 1.8

/** Letters become heavier near the mouse. Every word keeps its place. */
export function NearMouse({ children }: { children: string }) {
  const text = useRef<HTMLSpanElement>(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    if (reduced || !window.matchMedia("(hover: hover)").matches) return
    const letters = [...text.current!.querySelectorAll<HTMLElement>("[data-letter]")]
    let frame = 0

    function follow({ clientX, clientY }: PointerEvent) {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const boxes = letters.map((letter) => letter.getBoundingClientRect()) // first read all, then write
        letters.forEach((letter, index) => {
          const { left, top, width, height } = boxes[index]!
          const distance = Math.hypot(clientX - left - width / 2, clientY - top - height / 2)
          const near = Math.max(0, 1 - distance / (height * REACH))
          letter.style.fontWeight = String(Math.round(LIGHT + (HEAVY - LIGHT) * near))
        })
      })
    }

    const section = text.current!.closest("section")!
    const rest = () => {
      cancelAnimationFrame(frame)
      for (const letter of letters) letter.style.fontWeight = ""
    }
    section.addEventListener("pointermove", follow)
    section.addEventListener("pointerleave", rest)
    return () => {
      rest()
      section.removeEventListener("pointermove", follow)
      section.removeEventListener("pointerleave", rest)
    }
  }, [reduced])

  return (
    <>
      <span className="sr-only">{children}</span>
      <span ref={text} aria-hidden="true">
        {children.split(" ").map((word, index) => (
          <Fragment key={index}>
            {index > 0 && " "}
            {/* The invisible copy keeps the width of the word, so the line never breaks in another place. */}
            <span className="relative inline-block">
              <span className="invisible">{word}</span>
              <span className="absolute top-0 left-1/2 -translate-x-1/2 whitespace-nowrap">
                {[...word].map((letter, position) => (
                  <span key={position} data-letter className="transition-[font-weight] duration-200 ease-out">
                    {letter}
                  </span>
                ))}
              </span>
            </span>
          </Fragment>
        ))}
      </span>
    </>
  )
}
