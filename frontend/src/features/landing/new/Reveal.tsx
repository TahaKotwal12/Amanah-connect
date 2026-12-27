import type { CSSProperties, ElementType, ReactNode } from 'react'
import { cn } from '@/shared/utils/cn'
import { useInViewOnce } from './hooks'

/**
 * One short rise as an element scrolls in. Only things still below the fold at load are hidden, and
 * only until they arrive: with no script, reduced motion or no IntersectionObserver the element is
 * simply there.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  as,
}: {
  children: ReactNode
  className?: string
  delay?: number
  as?: ElementType
}) {
  const Tag: ElementType = as ?? 'div'
  const [ref, state] = useInViewOnce<HTMLElement>()
  const style: CSSProperties = { ['--d' as string]: `${String(delay)}ms` }
  return (
    <Tag
      ref={ref}
      className={cn(className)}
      style={style}
      {...(state === 'idle' ? {} : { 'data-reveal': state === 'armed' ? 'armed' : 'in' })}
    >
      {children}
    </Tag>
  )
}
