import { Check, HandHeart, Megaphone } from 'lucide-react'
import type { CSSProperties, ReactNode } from 'react'
import { cn } from '@/shared/utils/cn'
import { useInViewOnce } from './hooks'

const d = (ms: number): CSSProperties => ({ ['--d' as string]: `${String(ms)}ms` })

/** A grey stand-in for a line of text. */
function Line({ w, delay, className }: { w: string; delay: number; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn('sv-line block h-2 rounded-sm bg-nl-muted/35', className)}
      style={{ width: w, ...d(delay) }}
    />
  )
}

function Frame({ children }: { children: ReactNode }) {
  const [ref, state] = useInViewOnce<HTMLDivElement>()
  return (
    <div
      ref={ref}
      aria-hidden="true"
      {...(state === 'idle' ? {} : { 'data-sv': state })}
      className="relative mx-auto flex h-72 w-full max-w-md items-center justify-center overflow-hidden rounded-card border border-nl-input/60 bg-nl-sunken p-6"
    >
      {children}
    </div>
  )
}

/** Collect monthly dues: the invoice is issued, line by line, and stamped. */
function Invoice() {
  return (
    <Frame>
      <div className="relative w-56 rounded border border-nl-input/70 bg-nl-surface p-4 shadow-soft">
        <div className="flex items-center justify-between">
          <span className="size-6 rounded-sm bg-nl-teal" />
          <Line w="4rem" delay={0} />
        </div>
        <div className="mt-4 grid gap-2.5">
          {[0, 1, 2].map((row) => (
            <div key={row} className="flex items-center justify-between gap-3">
              <Line w="5.5rem" delay={150 + row * 150} />
              <Line w="2rem" delay={225 + row * 150} />
            </div>
          ))}
        </div>
        <div className="mt-4 flex items-center justify-between border-t border-nl-border pt-3">
          <Line w="2.5rem" delay={700} />
          <span className="sv-line block h-2.5 w-14 rounded-sm bg-nl-accent" style={d(800)} />
        </div>
        <span
          className="sv-pop absolute -right-3 -top-3 flex size-9 items-center justify-center rounded-full bg-nl-cta text-nl-on-cta shadow-soft"
          style={d(1000)}
        >
          <Check className="size-5" strokeWidth={3} />
        </span>
      </div>
    </Frame>
  )
}

/** Record donations: the receipt prints out of a slot. */
function Receipt() {
  return (
    <Frame>
      <div className="relative flex h-full w-48 flex-col items-center">
        <div className="relative z-10 flex h-9 w-full items-center justify-center rounded bg-nl-teal text-nl-on-teal">
          <HandHeart className="size-5" />
        </div>
        <div className="-mt-1 w-[88%] flex-1 overflow-hidden">
          <div
            className="sv-slot relative h-full bg-nl-surface px-4 pt-4 shadow-soft"
            style={{
              ...d(150),
              clipPath:
                'polygon(0 0,100% 0,100% 94%,92% 100%,83% 94%,75% 100%,66% 94%,58% 100%,50% 94%,41% 100%,33% 94%,25% 100%,16% 94%,8% 100%,0 94%)',
            }}
          >
            <div className="grid gap-2.5">
              <Line w="70%" delay={500} />
              <Line w="45%" delay={620} />
              <Line w="60%" delay={740} />
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-dashed border-nl-input pt-3">
              <Line w="2rem" delay={860} />
              <span className="sv-line block h-2.5 w-10 rounded-sm bg-nl-accent" style={d(940)} />
            </div>
          </div>
        </div>
      </div>
    </Frame>
  )
}

/** Track spending against budget: the bars fill. Drawn without words, so no new copy appears. */
function Budget() {
  const rows = [
    { label: 'income', width: '100%', gold: true },
    { label: 'Repairs', width: '58%', gold: false },
    { label: 'utilities', width: '34%', gold: false },
  ]
  return (
    <Frame>
      <div className="grid w-full max-w-[16rem] gap-5">
        {rows.map((row, index) => (
          <div key={row.label}>
            <div className="h-3 w-full overflow-hidden rounded-sm bg-nl-border">
              <div
                className={cn('sv-fill h-full', row.gold ? 'bg-nl-accent' : 'bg-nl-bar')}
                style={{ width: row.width, ...d(150 + index * 250) }}
              />
            </div>
          </div>
        ))}
      </div>
    </Frame>
  )
}

/** Handle member complaints: the complaint moves through three stops to done. No words. */
function Complaint() {
  const steps = ['reported', 'assigned', 'resolved']
  return (
    <Frame>
      <div className="w-full max-w-[17rem] rounded border border-nl-input/70 bg-nl-surface p-4 shadow-soft">
        <Line w="50%" delay={0} className="h-2.5 bg-nl-input" />
        <div className="mt-2 grid gap-2">
          <Line w="85%" delay={100} />
          <Line w="60%" delay={180} />
        </div>
        <div className="relative mt-6 grid grid-cols-3 text-center">
          <span
            aria-hidden="true"
            className="absolute left-[16.7%] right-[16.7%] top-[9px] h-0.5 bg-nl-border"
          />
          <span
            aria-hidden="true"
            className="sv-fill absolute left-[16.7%] right-[16.7%] top-[9px] h-0.5 bg-nl-accent"
            style={d(400)}
          />
          {steps.map((step, index) => (
            <div key={step} className="relative grid justify-items-center">
              <span
                className={cn(
                  'sv-pop flex size-5 items-center justify-center rounded-full border-2',
                  index === 2
                    ? 'border-nl-accent bg-nl-accent text-[#04181C]'
                    : 'border-nl-accent bg-nl-surface',
                )}
                style={d(index === 0 ? 300 : index === 1 ? 700 : 1100)}
              >
                {index === 2 ? <Check className="size-3" strokeWidth={4} /> : null}
              </span>
            </div>
          ))}
        </div>
      </div>
    </Frame>
  )
}

/** Keep everyone informed: the notice goes out and each recipient gets it in turn. */
function Announcement() {
  return (
    <Frame>
      <div className="grid w-full max-w-[16rem] gap-3">
        <div className="flex items-center gap-3 rounded border border-nl-input/70 bg-nl-surface p-3 shadow-soft">
          <span className="flex size-8 shrink-0 items-center justify-center rounded bg-nl-teal text-nl-on-teal">
            <Megaphone className="size-4" />
          </span>
          <div className="grid flex-1 gap-1.5">
            <Line w="75%" delay={0} />
            <Line w="50%" delay={100} />
          </div>
        </div>
        {[0, 1, 2, 3].map((row) => (
          <div key={row} className="flex items-center gap-3 ps-3">
            <span className="size-5 shrink-0 rounded-full bg-nl-border" />
            <Line w={row % 2 ? '55%' : '70%'} delay={200 + row * 120} />
            <span
              className="sv-pop ms-auto flex size-5 shrink-0 items-center justify-center rounded-full bg-nl-cta text-nl-on-cta"
              style={d(400 + row * 220)}
            >
              <Check className="size-3" strokeWidth={3.5} />
            </span>
          </div>
        ))}
      </div>
    </Frame>
  )
}

const VISUALS = {
  dues: Invoice,
  donations: Receipt,
  budget: Budget,
  complaints: Complaint,
  announcements: Announcement,
} as const

export function SolutionVisual({ name }: { name: keyof typeof VISUALS }) {
  const Visual = VISUALS[name]
  return <Visual />
}
