import { Link } from 'react-router'
import { FINAL_CTA } from '../content'
import { DEMO_ID } from '../nav'
import { NEW_HOME } from './NewHeader'
import { Reveal } from './Reveal'
import { nlButton } from './ui'

/** The closing prompt: one large sentence and one button on a single line, on a sunken band. */
export function NewFinalCta() {
  return (
    <section aria-labelledby="final-cta-title" className="bg-nl-sunken py-16 sm:py-20">
      <Reveal className="container grid items-center gap-8 lg:grid-cols-[1fr_auto] lg:gap-16">
        <div className="grid max-w-3xl gap-4">
          <h2
            id="final-cta-title"
            className="text-balance font-heading text-3xl font-semibold leading-tight text-nl-text sm:text-4xl"
          >
            {FINAL_CTA.title}
          </h2>
          <p className="max-w-2xl text-lg text-nl-muted">{FINAL_CTA.text}</p>
        </div>
        <div>
          <Link
            to={`${NEW_HOME}#${DEMO_ID}`}
            className={`${nlButton.primary} min-h-12 px-7 text-base`}
          >
            {FINAL_CTA.button}
          </Link>
        </div>
      </Reveal>
    </section>
  )
}
