import { useReducedMotion } from "motion/react"

interface PauseButtonProps {
  paused: boolean
  onToggle: () => void
}

/** Stops the video, for people who cannot read next to something that moves. */
export function PauseButton({ paused, onToggle }: PauseButtonProps) {
  if (useReducedMotion()) return null // then there is a picture and not a video
  const label = paused ? "Play the background video" : "Pause the background video"

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={label}
      title={label}
      className="grid size-11 place-items-center text-quiet hover:text-voice"
    >
      <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4 fill-current">
        <path d={paused ? "M4 2l10 6-10 6z" : "M3 2h3.5v12H3zM9.5 2H13v12H9.5z"} />
      </svg>
    </button>
  )
}
