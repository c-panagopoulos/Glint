import type { ReactNode } from "react"

import glassesImage from "@/assets/glasses.webp"
import { GlassesScreen } from "@/components/glasses-screen"
import { Button } from "@/components/ui/button"
import type { Email } from "@/lib/inbox"

interface GlassesStageProps {
  emails: Email[]
  index: number
  open: boolean
  message: [string, string]
  onIndexChange: (index: number) => void
  onOpenChange: (open: boolean) => void
}

export function GlassesStage({
  emails,
  index,
  open,
  message,
  onIndexChange,
  onOpenChange,
}: GlassesStageProps) {
  const current = emails.at(index)

  return (
    <section
      aria-label="Preview on the glasses"
      className="relative overflow-hidden rounded-[20px] bg-stage bg-radial-[60%_55%_at_28%_78%] from-[rgb(56_196_108/0.16)] to-transparent to-70% px-4 py-5 text-stage-foreground ring-1 ring-[#26302b] ring-inset lg:aspect-[1264/500] lg:rounded-3xl lg:p-0"
    >
      <WideBeam
        id="beam-back"
        points="32,45.3 53.4,14.5 53.4,67 32,55.7"
        from={32}
        opacity={0.3}
      />
      <div className="relative pb-10 lg:absolute lg:top-[24%] lg:left-[2.5%] lg:w-[42%] lg:pb-0">
        <TallBeam />
        <img
          src={glassesImage}
          width={1500}
          height={613}
          alt="Smart glasses with green text in the lenses, projecting the screen beside them"
          className="relative block h-auto w-full"
        />
      </div>
      <WideBeam
        id="beam-front"
        points="39.5,41 42.2,36.5 53.4,14.5 53.4,67 42.2,48 39.5,45"
        from={39.5}
        opacity={0.42}
      />

      <div className="relative lg:absolute lg:top-[13%] lg:left-[52.6%] lg:w-[44%]">
        <GlassesScreen
          emails={emails}
          index={index}
          open={open}
          message={message}
        />
        <p aria-live="polite" className="sr-only">
          {current &&
            `${index + 1} of ${emails.length}: ${current.summary}`}
        </p>
        <div className="mt-4 grid grid-cols-3 divide-x divide-stage-line overflow-hidden rounded-xl ring-1 ring-stage-line">
          <StageButton
            disabled={!current || index === 0}
            onClick={() => onIndexChange(index - 1)}
          >
            Previous
          </StageButton>
          <StageButton disabled={!current} onClick={() => onOpenChange(!open)}>
            {open && current ? "Close" : "Open"}
          </StageButton>
          <StageButton
            disabled={!current || index === emails.length - 1}
            onClick={() => onIndexChange(index + 1)}
          >
            Next
          </StageButton>
        </div>
      </div>

      <p className="mt-3.5 text-sm text-pretty text-stage-muted lg:absolute lg:bottom-[8%] lg:left-[3.5%] lg:mt-0 lg:w-[38%]">
        A preview of the planned app for Even Realities G2, in the proportions
        of its 576 × 288 display. Only high and medium emails appear on it.
        The glasses are an illustration.
      </p>
    </section>
  )
}

interface StageButtonProps {
  disabled: boolean
  onClick: () => void
  children: ReactNode
}

/** aria-disabled, not disabled: keyboard focus stays at the last email. */
function StageButton({ disabled, onClick, children }: StageButtonProps) {
  return (
    <Button
      variant="ghost"
      aria-disabled={disabled}
      onClick={disabled ? undefined : onClick}
      className="rounded-none border-stage-line bg-stage-button text-stage-foreground hover:bg-[#26322c] hover:text-stage-foreground focus-visible:-outline-offset-4 focus-visible:outline-[#a9c8ff] aria-disabled:bg-[#0f1512] aria-disabled:text-[#8d9a93]"
    >
      {children}
    </Button>
  )
}

interface WideBeamProps {
  id: string
  points: string
  from: number
  opacity: number
}

/** Desktop: the light goes right. Points are percentages of the scene. */
function WideBeam({ id, points, from, opacity }: WideBeamProps) {
  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 hidden size-full text-beam lg:block"
    >
      <linearGradient
        id={id}
        gradientUnits="userSpaceOnUse"
        x1={from}
        y1="0"
        x2="54"
        y2="0"
      >
        <stop offset="0" stopColor="currentColor" stopOpacity="0" />
        <stop offset="0.28" stopColor="currentColor" stopOpacity={opacity} />
        <stop offset="1" stopColor="currentColor" stopOpacity="0.1" />
      </linearGradient>
      <polygon points={points} fill={`url(#${id})`} />
    </svg>
  )
}

/** Phone: the light goes down. */
function TallBeam() {
  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 size-full text-beam lg:hidden"
    >
      <linearGradient id="beam-tall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="currentColor" stopOpacity="0.5" />
        <stop offset="1" stopColor="currentColor" stopOpacity="0.08" />
      </linearGradient>
      <polygon points="56,58 70,52 97,100 3,100" fill="url(#beam-tall)" />
      <polygon
        points="86,43 95,38 97,100 3,100"
        fill="url(#beam-tall)"
        fillOpacity="0.5"
      />
    </svg>
  )
}
