import { SOLUTIONS, USE_CASES } from '../content'
import { Reveal } from './Reveal'
import { SolutionVisual } from './SolutionVisuals'
import { cn } from '@/shared/utils/cn'

/**
 * Five jobs as five rows: the words on one side and, on the other, a small drawing of the job being
 * done. Rows are separated by thin rules, and the gold thread stops at the start of each one.
 */
export function NewSolutions() {
  return (
    <section
      id="solutions"
      aria-labelledby="solutions-title"
      className="scroll-mt-20 pb-16 pt-20 sm:pb-24 sm:pt-28"
    >
      <div className="container grid gap-14 sm:gap-20" data-thread-column>
        <Reveal className="grid max-w-3xl gap-4">
          <p className="eyebrow !text-nl-accent-text">{SOLUTIONS.eyebrow}</p>
          <h2
            id="solutions-title"
            className="font-heading text-4xl font-semibold leading-tight text-nl-text sm:text-5xl"
          >
            {SOLUTIONS.title}
          </h2>
          <p className="max-w-xl text-lg text-nl-muted">{SOLUTIONS.intro}</p>
        </Reveal>

        <ul className="grid">
          {USE_CASES.map((item, index) => (
            <li
              key={item.key}
              className="relative grid items-center gap-8 border-t border-nl-border py-10 first:border-t-0 first:pt-0 lg:grid-cols-12 lg:gap-14 lg:py-12"
            >
              <span
                aria-hidden="true"
                data-thread="node"
                className="absolute left-0 top-0 size-0"
              />
              <Reveal
                className={cn(
                  'grid content-start gap-4 lg:col-span-6',
                  index % 2 === 1 && 'lg:order-2 lg:col-start-7',
                )}
              >
                <span
                  aria-hidden="true"
                  className="flex size-11 items-center justify-center rounded bg-nl-teal text-nl-on-teal"
                >
                  <item.icon className="size-6" />
                </span>
                <h3 className="font-heading text-3xl font-semibold leading-tight text-nl-text sm:text-4xl">
                  {item.title}
                </h3>
                <p className="max-w-lg text-lg text-nl-text">{item.pitch}</p>
                <p className="max-w-lg border-s-2 border-nl-accent ps-4 text-nl-muted">
                  <span className="font-semibold text-nl-accent-text">{SOLUTIONS.forExample}</span>
                  {item.example}
                </p>
              </Reveal>
              <div
                className={cn(
                  'lg:col-span-5',
                  index % 2 === 1 ? 'lg:order-1 lg:col-start-1' : 'lg:col-start-8',
                )}
              >
                <SolutionVisual name={item.key} />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
