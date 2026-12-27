import { ABOUT, ABOUT_LABEL, ABOUT_TAGLINE } from '../content'
import { Reveal } from './Reveal'

/** The tagline set large on the left, the three paragraphs as one reading column on the right. */
export function NewAbout() {
  const [lead, ...rest] = ABOUT
  return (
    <section aria-label={ABOUT_LABEL} className="py-20 sm:py-28">
      <div className="container grid gap-10 lg:grid-cols-12 lg:gap-16">
        <Reveal className="lg:col-span-5">
          <p className="text-balance border-s-4 border-nl-accent ps-5 font-heading text-4xl font-semibold leading-[1.1] text-nl-text sm:text-5xl">
            {ABOUT_TAGLINE}
          </p>
        </Reveal>
        <div className="grid gap-6 lg:col-span-7">
          <Reveal delay={80}>
            <p className="text-xl leading-relaxed text-nl-text sm:text-2xl">{lead}</p>
          </Reveal>
          {rest.map((text, index) => (
            <Reveal key={text} delay={160 + index * 80}>
              <p className="max-w-2xl text-lg leading-relaxed text-nl-muted">{text}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
