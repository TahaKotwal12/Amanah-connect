import { useLayoutEffect, useRef } from 'react'
import { prefersReducedMotion } from './hooks'

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3)

/**
 * Counts from 0 up to `value` once, then stops on exactly `value`. The text is written straight to
 * the element (no re-render per frame), an invisible copy of the final figure reserves the width, and
 * the digits are tabular, so nothing shifts while it runs. Without animation the final figure is
 * simply there, and it is what the element holds again when the animation ends or is cancelled.
 */
export function CountUp({
  value,
  format,
  delay = 0,
  duration = 1100,
}: {
  value: number
  format: (n: number) => string
  delay?: number
  duration?: number
}) {
  const live = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    const element = live.current
    if (!element || prefersReducedMotion()) return
    element.textContent = format(0)
    let frame = 0
    const timer = setTimeout(() => {
      const start = performance.now()
      const step = (now: number) => {
        const t = Math.min(1, Math.max(0, (now - start) / duration))
        element.textContent = format(t === 1 ? value : Math.round(value * easeOut(t)))
        if (t < 1) frame = requestAnimationFrame(step)
      }
      frame = requestAnimationFrame(step)
    }, delay)
    return () => {
      clearTimeout(timer)
      cancelAnimationFrame(frame)
      element.textContent = format(value)
    }
  }, [value, format, delay, duration])

  return (
    <span className="relative inline-block tabular-nums">
      <span aria-hidden="true" className="invisible">
        {format(value)}
      </span>
      <span ref={live} className="absolute inset-0">
        {format(value)}
      </span>
    </span>
  )
}
