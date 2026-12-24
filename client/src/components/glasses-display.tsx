import type { ReactNode } from "react"

/**
 * The transparent display, 576 x 288. It scales down on small screens and
 * keeps its 2:1 shape. It knows nothing about its content: pass it as children.
 */
export function GlassesDisplay({ children }: { children: ReactNode }) {
  return (
    <div className="@container aspect-2/1 w-full max-w-[576px] bg-[#03180d]/46 shadow-[0_0_60px_30px_rgb(3_24_13/0.46)]">
      <div className="flex h-[50cqw] flex-col px-[3cqw] pb-[2cqw] text-[max(15px,3.65cqw)] leading-[1.4] font-[450]">
        {children}
      </div>
    </div>
  )
}
