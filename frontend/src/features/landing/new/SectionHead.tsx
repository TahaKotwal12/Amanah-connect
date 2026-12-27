import type { ReactNode } from 'react'
import { cn } from '@/shared/utils/cn'
import { Reveal } from './Reveal'

/** Eyebrow, large heading and optional intro, left-aligned. `onDark` is for the deep-teal bands. */
export function SectionHead({
  id,
  eyebrow,
  title,
  intro,
  onDark,
  className,
  children,
}: {
  id: string
  eyebrow: string
  title: string
  intro?: string
  onDark?: boolean
  className?: string
  children?: ReactNode
}) {
  return (
    <Reveal className={cn('grid content-start gap-4', className)}>
      <p className={cn('eyebrow', onDark ? '!text-nl-accent' : '!text-nl-accent-text')}>
        {eyebrow}
      </p>
      <h2
        id={id}
        className={cn(
          'text-balance font-heading text-4xl font-semibold leading-[1.08] sm:text-5xl',
          onDark ? 'text-nl-on-teal' : 'text-nl-text',
        )}
      >
        {title}
      </h2>
      {intro ? (
        <p className={cn('max-w-xl text-lg', onDark ? 'text-nl-on-teal-muted' : 'text-nl-muted')}>
          {intro}
        </p>
      ) : null}
      {children}
    </Reveal>
  )
}
