import { useLayoutEffect, useRef } from 'react'

/**
 * The headline, one word per span, so the rise can follow the lines the browser actually wrapped
 * (at any width). The text is painted from the first frame: the words only move, they never fade in.
 * The words on each line start 90ms after the line above.
 */
export function HeadlineWords({ text }: { text: string }) {
  const root = useRef<HTMLSpanElement>(null)
  const words = text.split(' ')

  useLayoutEffect(() => {
    const spans = Array.from(root.current?.querySelectorAll<HTMLElement>('.nl-word') ?? [])
    let line = -1
    let lastTop = Number.NEGATIVE_INFINITY
    for (const span of spans) {
      if (Math.abs(span.offsetTop - lastTop) > 2) {
        line += 1
        lastTop = span.offsetTop
      }
      span.style.setProperty('--d', `${line * 90}ms`)
    }
  }, [text])

  return (
    <span ref={root}>
      {words.map((word, index) => (
        <span key={`${word}-${String(index)}`}>
          <span className="nl-word">{word}</span>
          {index < words.length - 1 ? ' ' : null}
        </span>
      ))}
    </span>
  )
}
