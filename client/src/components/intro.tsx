interface IntroProps {
  title: string
  text?: string
}

export function Intro({ title, text }: IntroProps) {
  return (
    <section
      aria-live="polite"
      className="wrap grid gap-3 pt-7 pb-6 lg:grid-cols-2 lg:items-end lg:gap-12 lg:pt-11 lg:pb-8"
    >
      <h1 className="text-[32px] leading-[1.12] font-semibold tracking-[-0.035em] text-balance lg:text-5xl lg:leading-[1.12]">
        {title}
      </h1>
      {text && (
        <p className="text-base leading-relaxed text-pretty text-muted-foreground">
          {text}
        </p>
      )}
    </section>
  )
}
