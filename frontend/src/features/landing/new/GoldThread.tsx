import { useEffect, useRef, useState } from 'react'
import { prefersReducedMotion } from './hooks'

interface Geometry {
  d: string
  height: number
  length: number
  /** [length along the path, y] pairs, so scroll position maps to how much is drawn. */
  samples: Array<[number, number]>
  nodes: Array<{ x: number; y: number }>
  /** The marked elements, so scroll can tell them they have been reached. */
  elements: Element[]
  gx: number
  tick: number
  endY: number
  startY: number
}

const RADIUS = 22

function measureGeometry(root: HTMLElement): Geometry | null {
  const rootRect = root.getBoundingClientRect()
  const rel = (el: Element) => {
    const r = el.getBoundingClientRect()
    return { x: r.left - rootRect.left, y: r.top - rootRect.top, r }
  }
  const start = root.querySelector('[data-thread="start"]')
  const turn = root.querySelector('[data-thread="turn"]')
  const column = root.querySelector('[data-thread-column]')
  const nodes = Array.from(root.querySelectorAll('[data-thread="node"]'))
  const stop = root.querySelector('[data-thread="end"]')
  if (!start || !turn || !column) return null

  // Where the text starts, and so how much margin there is to run the line in.
  const columnRect = column.getBoundingClientRect()
  const padding =
    parseFloat(getComputedStyle(column.closest('.container') ?? column).paddingLeft) || 0
  const containerLeft = (column.closest('.container') ?? column).getBoundingClientRect().left
  const contentLeft = Math.max(columnRect.left, containerLeft + padding) - rootRect.left
  const gx = contentLeft >= 44 ? contentLeft - 22 : contentLeft >= 20 ? contentLeft - 11 : 9

  const s = rel(start)
  const sx = s.x + Math.min(48, s.r.width / 4)
  const sy = s.y + s.r.height
  const ty = rel(turn).y
  const points = nodes.map((n) => ({ x: gx, y: rel(n).y }))
  const endY = stop ? rel(stop).y : (points[points.length - 1]?.y ?? ty + 200)
  const r = Math.min(RADIUS, Math.max(0, (sx - gx) / 2 - 1), Math.max(0, (ty - sy) / 2))
  const d =
    sx - gx > 2 * r + 2
      ? `M ${String(sx)} ${String(sy)} V ${String(ty - r)} Q ${String(sx)} ${String(ty)} ${String(sx - r)} ${String(ty)} H ${String(gx + r)} Q ${String(gx)} ${String(ty)} ${String(gx)} ${String(ty + r)} V ${String(endY)}`
      : `M ${String(sx)} ${String(sy)} V ${String(ty)} L ${String(gx)} ${String(ty)} V ${String(endY)}`

  // Sample the path to map a vertical scroll position to a drawn length.
  const probe = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  probe.setAttribute('d', d)
  if (typeof probe.getTotalLength !== 'function') return null // no SVG geometry (tests, very old browsers)
  const length = probe.getTotalLength()
  const samples: Array<[number, number]> = []
  for (let l = 0; l <= length; l += 12) samples.push([l, probe.getPointAtLength(l).y])
  samples.push([length, probe.getPointAtLength(length).y])

  return {
    d,
    height: rootRect.height,
    length,
    samples,
    nodes: points,
    elements: nodes,
    gx,
    tick: Math.max(0, Math.min(18, contentLeft - gx - 4)),
    endY,
    startY: sy,
  }
}

/**
 * The gold thread: one thin line from the bottom of the hero dashboard, along the left edge, past
 * the start of each section, drawn as the visitor scrolls. It stands for the unbroken audit trail.
 *
 * It is decoration only: hidden from screen readers, no pointer events, and it only ever runs in the
 * margin beside the content (or, where there is no margin, in the page's own padding), never over
 * text. It is measured from marked elements ([data-thread]) and measured again whenever the page
 * changes size (an FAQ opening, pricing arriving, fonts loading, a rotated phone).
 */
export function GoldThread({ container }: { container: React.RefObject<HTMLElement | null> }) {
  const [geometry, setGeometry] = useState<Geometry | null>(null)
  const pathRef = useRef<SVGPathElement>(null)
  const nodeRefs = useRef<Array<SVGCircleElement | null>>([])
  const tickRefs = useRef<Array<SVGLineElement | null>>([])
  const capRef = useRef<SVGCircleElement>(null)

  useEffect(() => {
    const root = container.current
    if (!root) return
    let frame = 0
    const measure = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        setGeometry(measureGeometry(root))
      })
    }
    measure()
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure)
    observer?.observe(root)
    window.addEventListener('resize', measure)
    void document.fonts?.ready.then(measure)
    return () => {
      cancelAnimationFrame(frame)
      observer?.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [container])

  // Draw as the visitor scrolls: the line reaches the point 60% of the way down the window.
  useEffect(() => {
    const path = pathRef.current
    const root = container.current
    if (!geometry || !path || !root) return
    const reduced = prefersReducedMotion()
    path.style.strokeDasharray = String(geometry.length)

    let frame = 0
    const update = () => {
      frame = 0
      const top = root.getBoundingClientRect().top
      const reachY = reduced ? Number.POSITIVE_INFINITY : window.innerHeight * 0.6 - top
      let drawn = 0
      for (const [length, y] of geometry.samples) {
        if (y <= reachY) drawn = length
        else break
      }
      const finished = reachY >= geometry.endY
      if (finished) drawn = geometry.length
      capRef.current?.setAttribute('data-on', finished ? 'true' : 'false')
      path.style.strokeDashoffset = String(geometry.length - drawn)
      geometry.nodes.forEach((node, index) => {
        const on = node.y <= reachY ? 'true' : 'false'
        nodeRefs.current[index]?.setAttribute('data-on', on)
        tickRefs.current[index]?.setAttribute('data-on', on)
        geometry.elements[index]?.setAttribute('data-reached', on)
      })
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [geometry, container])

  if (!geometry) return null
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width="100%"
      height={geometry.height}
      className="pointer-events-none absolute left-0 top-0 z-30 overflow-visible"
    >
      <path
        ref={pathRef}
        d={geometry.d}
        fill="none"
        stroke="rgb(var(--nl-accent))"
        strokeWidth={2}
        strokeLinecap="round"
        strokeDasharray={geometry.length}
        strokeDashoffset={geometry.length}
      />
      {geometry.nodes.map((node, index) => (
        <g key={`${String(index)}-${String(Math.round(node.y))}`}>
          <line
            ref={(el) => {
              tickRefs.current[index] = el
            }}
            x1={node.x}
            x2={node.x + geometry.tick}
            y1={node.y}
            y2={node.y}
            stroke="rgb(var(--nl-accent))"
            strokeWidth={1.5}
            className="nl-thread-tick"
          />
          <circle
            ref={(el) => {
              nodeRefs.current[index] = el
            }}
            cx={node.x}
            cy={node.y}
            r={7}
            fill="none"
            stroke="rgb(var(--nl-accent))"
            strokeWidth={2}
            className="nl-thread-node"
          />
        </g>
      ))}
      <circle
        ref={capRef}
        cx={geometry.gx}
        cy={geometry.endY}
        r={9}
        fill="none"
        stroke="rgb(var(--nl-accent))"
        strokeWidth={2}
        className="nl-thread-node"
      />
    </svg>
  )
}
