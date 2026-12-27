import { HOW_HEAD, HOW_STEPS } from '../content'
import { Reveal } from './Reveal'
import { SectionHead } from './SectionHead'

/**
 * Three steps down the page. Each is a stop on the gold thread (data-thread="node"): the thread
 * tells the step it has been reached, and its numeral lights up.
 */
export function NewHow() {
  return (
    <section aria-labelledby="how-title" className="py-20 sm:py-28">
      <div className="container grid gap-12 lg:grid-cols-12 lg:gap-16">
        <SectionHead
          id="how-title"
          eyebrow={HOW_HEAD.eyebrow}
          title={HOW_HEAD.title}
          className="lg:col-span-4"
        />
        <ol className="grid lg:col-span-8">
          {HOW_STEPS.map((step, index) => (
            <li
              key={step.title}
              data-thread="node"
              className="nl-step grid gap-x-8 gap-y-3 pb-12 last:pb-0 sm:grid-cols-[7rem_1fr]"
            >
              <span
                aria-hidden="true"
                className="nl-step-rule col-span-full block h-px bg-nl-accent"
              />
              <p className="nl-step-num font-heading text-7xl font-semibold tabular-nums leading-none sm:text-8xl">
                <span className="sr-only">Step </span>
                {index + 1}
              </p>
              <Reveal className="grid content-start gap-2 pt-1">
                <step.icon aria-hidden="true" className="size-6 text-nl-cta" />
                <h3 className="font-heading text-2xl font-semibold text-nl-text">{step.title}</h3>
                <p className="max-w-lg text-lg text-nl-muted">{step.text}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
