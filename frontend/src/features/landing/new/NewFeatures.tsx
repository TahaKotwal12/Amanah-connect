import { FEATURES, FEATURES_HEAD } from '../content'
import { Reveal } from './Reveal'
import { SectionHead } from './SectionHead'

/** Eight ruled cells, four across on a wide screen: lines between them instead of boxes. */
export function NewFeatures() {
  return (
    <section id="features" aria-labelledby="features-title" className="scroll-mt-20 py-20 sm:py-28">
      <div className="container grid gap-12">
        <SectionHead
          id="features-title"
          eyebrow={FEATURES_HEAD.eyebrow}
          title={FEATURES_HEAD.title}
          intro={FEATURES_HEAD.intro}
          className="max-w-3xl"
        />
        <ul className="grid border-t border-nl-input/60 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((feature, index) => (
            <li
              key={feature.title}
              className="nl-feature border-b border-nl-input/60 sm:odd:border-e lg:border-e lg:[&:nth-child(4n)]:border-e-0"
            >
              <Reveal delay={(index % 4) * 60} className="h-full p-6 sm:p-7">
                <feature.icon
                  aria-hidden="true"
                  className="nl-feature-icon size-7 text-nl-cta"
                  strokeWidth={1.75}
                />
                <h3 className="mt-5 font-heading text-lg font-semibold text-nl-text">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-nl-muted">{feature.text}</p>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
