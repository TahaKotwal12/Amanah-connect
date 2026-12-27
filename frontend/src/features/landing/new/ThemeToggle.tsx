import { Moon, Sun } from 'lucide-react'
import { cn } from '@/shared/utils/cn'
import type { Theme } from './hooks'

/** Icon button: shows the theme you would switch to. The label is the only new text on the page. */
export function ThemeToggle({
  theme,
  onToggle,
  className,
}: {
  theme: Theme
  onToggle: () => void
  className?: string
}) {
  const next = theme === 'dark' ? 'light' : 'dark'
  const Icon = theme === 'dark' ? Sun : Moon
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={`Switch to ${next} mode`}
      className={cn(
        'nl-press inline-flex size-11 items-center justify-center rounded text-nl-text hover:bg-nl-sunken focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nl-accent',
        className,
      )}
    >
      <Icon aria-hidden="true" className="size-5" />
    </button>
  )
}
