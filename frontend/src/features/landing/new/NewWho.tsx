import { AUDIENCES, WHO_HEAD } from '../content'
import { Reveal } from './Reveal'
import { SectionHead } from './SectionHead'

/** A compact index: one ruled line per kind of community, not a grid of cards. */
export function NewWho() {
  return (
    <section aria-labelledby="who-title" className="bg-nl-sunken py-20 sm:py-28">
      <div className="container grid gap-12 lg:grid-cols-12 lg:gap-16">
        <SectionHead
          id="who-title"
          eyebrow={WHO_HEAD.eyebrow}
          title={WHO_HEAD.title}
          className="lg:col-span-4"
        />
        <ul className="border-t border-nl-input/60 lg:col-span-8">
          {AUDIENCES.map((item, index) => (
            <li key={item.title} className="border-b border-nl-input/60">
              <Reveal delay={index * 50}>
                <div className="nl-index-row grid items-baseline gap-x-6 gap-y-1 py-5 md:grid-cols-[21rem_1fr]">
                  <h3 className="flex items-center gap-3 font-heading text-xl font-semibold text-nl-text">
                    <item.icon
                      aria-hidden="true"
                      className="nl-index-icon size-5 shrink-0 text-nl-muted"
                    />
                    {item.title}
                  </h3>
                  <p className="text-nl-muted max-md:ps-8">{item.text}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
