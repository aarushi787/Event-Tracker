"use client"

import { useEffect, useRef, useState } from "react"

interface StatCounterProps {
  value: number
  className?: string
}

const COUNT_UP_DURATION_MS = 1800

export function StatCounter({ value, className }: StatCounterProps) {
  const prefersReducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches

  const ref = useRef<HTMLSpanElement>(null)
  const [displayValue, setDisplayValue] = useState(prefersReducedMotion ? value : 0)
  const hasAnimated = useRef(false)

  useEffect(() => {
    const node = ref.current
    if (!node || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (!entry.isIntersecting || hasAnimated.current) return
        hasAnimated.current = true

        const start = performance.now()
        function tick(now: number) {
          const progress = Math.min(1, (now - start) / COUNT_UP_DURATION_MS)
          const eased = 1 - (1 - progress) ** 3
          setDisplayValue(Math.round(eased * value))
          if (progress < 1) {
            requestAnimationFrame(tick)
          }
        }
        requestAnimationFrame(tick)
      },
      { threshold: 0.1 }
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [value])

  return (
    <span ref={ref} className={className}>
      {displayValue.toLocaleString("en-IN")}
    </span>
  )
}
