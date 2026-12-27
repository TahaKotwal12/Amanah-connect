import { Link } from 'react-router'
import { HERO } from '../content'
import { CONTACT_ID, DEMO_ID } from '../nav'
import { Dashboard } from './Dashboard'
import { HeadlineWords } from './HeadlineWords'
import { NEW_HOME } from './NewHeader'
import { nlButton } from './ui'

/**
 * First screen. A very large headline on the page colour; on wide screens a deep-teal panel runs the
 * height of the hero down the right and the dashboard preview straddles its edge. The gold thread
 * starts at the bottom of that preview. On phones the panel becomes a band under the text.
 */
export function NewHero() {
  return (
    <section
      aria-labelledby="hero-title"
      data-thread-section="hero"
      className="relative isolate overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="absolute inset-y-0 right-0 -z-10 hidden w-[44%] bg-nl-teal lg:block"
      />
      <div className="container grid items-center gap-12 pb-24 pt-8 lg:min-h-[calc(100svh-5rem)] lg:grid-cols-[1.15fr_0.85fr] lg:gap-0 lg:pb-28 lg:pt-12">
        <div data-thread-column className="grid justify-items-start gap-7 lg:pe-14">
          <h1
            id="hero-title"
            className="text-balance font-heading text-[2.6rem] font-semibold leading-[1.04] tracking-tight text-nl-text sm:text-6xl lg:text-[3.25rem] xl:text-[3.5rem]"
          >
            <HeadlineWords text={HERO.title} />
          </h1>
          <p className="max-w-xl text-lg leading-relaxed text-nl-muted sm:text-xl">{HERO.intro}</p>
          <div className="flex flex-wrap gap-3">
            <Link
              to={`${NEW_HOME}#${DEMO_ID}`}
              className={`${nlButton.primary} min-h-12 px-6 text-base`}
            >
              {HERO.primaryCta}
            </Link>
            <Link
              to={`${NEW_HOME}#${CONTACT_ID}`}
              className={`${nlButton.secondary} min-h-12 px-6 text-base`}
            >
              {HERO.secondaryCta}
            </Link>
          </div>
        </div>

        {/* Phones and tablets: the preview sits on its own teal band, bleeding to both edges. */}
        <div className="-mx-4 bg-nl-teal px-4 py-10 sm:-mx-6 sm:px-6 lg:mx-0 lg:bg-transparent lg:p-0 lg:ps-2">
          <div className="mx-auto max-w-xl lg:-ms-24 lg:max-w-none">
            <Dashboard />
          </div>
        </div>
      </div>
      {/* Where the thread turns toward the left edge, below the preview and the buttons. */}
      <span aria-hidden="true" data-thread="turn" className="absolute bottom-10 left-0 size-0" />
    </section>
  )
}
