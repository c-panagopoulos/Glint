import { motion, useReducedMotion } from "motion/react"
import { Fragment, useState } from "react"

import { cn } from "@/lib/cn"

interface RisingTextProps {
  children: string
  /** In seconds, to let one text come after another. */
  delay?: number
}

/** Each word rises from behind a line, one after the other. Goes inside a heading or paragraph. */
export function RisingText({ children, delay = 0 }: RisingTextProps) {
  const [done, setDone] = useState(false)
  if (useReducedMotion()) return children

  return (
    <motion.span
      initial="below"
      whileInView="shown"
      viewport={{ once: true, amount: 0.5 }}
      transition={{ delayChildren: delay, staggerChildren: 0.045 }}
      variants={{ below: {}, shown: {} }}
      onAnimationComplete={() => setDone(true)}
      className="block"
    >
      {children.split(" ").map((word, index) => (
        <Fragment key={index}>
          {index > 0 && " "}
          {/* Only the lower edge cuts, so the dark halo of the text stays soft on the other sides. */}
          <span className={cn("inline-block", !done && "[clip-path:inset(-1em_-1em_-0.25em)]")}>
            <motion.span
              variants={{ below: { y: "135%" }, shown: { y: 0 } }}
              transition={{ duration: 0.85, ease: [0.2, 0.7, 0.2, 1] }}
              className="inline-block"
            >
              {word}
            </motion.span>
          </span>
        </Fragment>
      ))}
    </motion.span>
  )
}
