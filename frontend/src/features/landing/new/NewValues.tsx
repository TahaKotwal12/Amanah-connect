import { VALUES, VALUES_HEAD } from '../content'
import { Reveal } from './Reveal'
import { SectionHead } from './SectionHead'

/**
 * The strongest moment after the hero: a full-width deep-teal band with very large type. Each value
 * is revealed as the visitor reaches it (no pinning, nothing waits on scroll position).
 */
export function NewValues() {
  return (
    <section aria-labelledby="values-title" className="bg-nl-teal py-24 text-nl-on-teal sm:py-32">
      <div className="container grid gap-16">
        <SectionHead
          id="values-title"
          onDark
          eyebrow={VALUES_HEAD.eyebrow}
          title={VALUES_HEAD.title}
          intro={VALUES_HEAD.intro}
          className="max-w-3xl"
        />
        <ul className="grid">
          {VALUES.map((value) => (
            <li key={value.name} className="border-t border-nl-accent/50 py-8 sm:py-10">
              <div className="grid items-end gap-4 lg:grid-cols-[auto_minmax(16rem,26rem)] lg:justify-between lg:gap-10">
                <Reveal>
                  <h3 className="font-heading text-[2.6rem] font-semibold leading-none tracking-tight text-nl-on-teal sm:text-7xl xl:text-[7rem]">
                    {value.name}
                  </h3>
                </Reveal>
                <Reveal delay={120}>
                  <p className="max-w-md text-lg leading-relaxed text-nl-on-teal-muted sm:text-xl">
                    {value.text}
                  </p>
                </Reveal>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
