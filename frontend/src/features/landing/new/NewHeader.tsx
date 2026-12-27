import * as Dialog from '@radix-ui/react-dialog'
import { Menu, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { paths } from '@/routes/paths'
import { BrandMark } from '@/shared/components/BrandMark'
import { cn } from '@/shared/utils/cn'
import { DEMO_ID, SECTION_LINKS } from '../nav'
import type { Theme } from './hooks'
import { ThemeToggle } from './ThemeToggle'
import { nlButton } from './ui'

export const NEW_HOME = '/new'
const to = (id: string) => `${NEW_HOME}#${id}`

const linkClasses =
  'nl-press inline-flex min-h-11 items-center rounded px-3 text-sm font-medium text-nl-text hover:bg-nl-sunken focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nl-accent'

/**
 * Fixed top bar (a spacer keeps the page from jumping). It condenses once the page is scrolled:
 * shorter, with a rule underneath. The wordmark never wraps; below 1200px the section links move
 * into the menu so nothing is squeezed.
 */
export function NewHeader({ theme, onToggleTheme }: { theme: Theme; onToggleTheme: () => void }) {
  const [condensed, setCondensed] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => {
      setCondensed(window.scrollY > 24)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  return (
    <>
      <div aria-hidden="true" className="h-20" />
      <header
        className={cn(
          'fixed inset-x-0 top-0 z-40 border-b bg-nl-bg/95 transition-[height,border-color] duration-200 ease-out',
          condensed ? 'h-14 border-nl-border' : 'h-20 border-transparent',
        )}
      >
        <div className="container flex h-full items-center justify-between gap-3">
          <Link
            to={NEW_HOME}
            aria-label="Amanah Connect home"
            className="flex min-h-11 shrink-0 items-center gap-2.5 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nl-accent"
          >
            <span className="rounded bg-nl-tile p-0.5">
              <BrandMark width={46} />
            </span>
            <span
              aria-hidden="true"
              className="whitespace-nowrap font-display text-sm font-semibold tracking-[0.1em] text-nl-text sm:text-base sm:tracking-[0.12em]"
            >
              AMANAH CONNECT
            </span>
          </Link>

          <nav aria-label="Sections" className="hidden items-center gap-0.5 xl:flex">
            {SECTION_LINKS.map((link) => (
              <Link key={link.id} to={to(link.id)} className={linkClasses}>
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1.5">
            <ThemeToggle theme={theme} onToggle={onToggleTheme} />
            <Link to={paths.login} className={cn(nlButton.secondary, 'hidden md:inline-flex')}>
              Login
            </Link>
            <Link to={to(DEMO_ID)} className={cn(nlButton.primary, 'hidden md:inline-flex')}>
              Request a demo
            </Link>

            <Dialog.Root open={open} onOpenChange={setOpen}>
              <Dialog.Trigger asChild>
                <button
                  type="button"
                  aria-label="Open menu"
                  className="nl-press inline-flex size-11 items-center justify-center rounded text-nl-text hover:bg-nl-sunken focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nl-accent xl:hidden"
                >
                  <Menu aria-hidden="true" className="size-6" />
                </button>
              </Dialog.Trigger>
              <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 z-50 bg-black/50" />
                <Dialog.Content className="fixed inset-y-0 right-0 z-50 flex w-[min(22rem,90vw)] flex-col gap-4 overflow-y-auto border-l border-nl-border bg-nl-surface p-6 text-nl-text shadow-lift focus:outline-none">
                  <div className="flex items-center justify-between">
                    <Dialog.Title className="font-heading text-xl font-semibold text-nl-text">
                      Menu
                    </Dialog.Title>
                    <Dialog.Close
                      aria-label="Close"
                      className="nl-press inline-flex size-11 items-center justify-center rounded hover:bg-nl-sunken focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nl-accent"
                    >
                      <X aria-hidden="true" className="size-5" />
                    </Dialog.Close>
                  </div>
                  <Dialog.Description className="sr-only">
                    Sections of this page and sign in
                  </Dialog.Description>
                  <nav aria-label="Mobile sections">
                    <ul className="grid gap-1">
                      {SECTION_LINKS.map((link) => (
                        <li key={link.id}>
                          <Dialog.Close asChild>
                            <Link
                              to={to(link.id)}
                              className="nl-press flex min-h-12 items-center rounded px-3 text-base font-medium hover:bg-nl-sunken focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nl-accent"
                            >
                              {link.label}
                            </Link>
                          </Dialog.Close>
                        </li>
                      ))}
                    </ul>
                  </nav>
                  <div className="mt-2 grid gap-3">
                    <Dialog.Close asChild>
                      <Link to={paths.login} className={nlButton.secondary}>
                        Login
                      </Link>
                    </Dialog.Close>
                    <Dialog.Close asChild>
                      <Link to={to(DEMO_ID)} className={nlButton.primary}>
                        Request a demo
                      </Link>
                    </Dialog.Close>
                  </div>
                </Dialog.Content>
              </Dialog.Portal>
            </Dialog.Root>
          </div>
        </div>
      </header>
    </>
  )
}
