import { cn } from '@/shared/utils/cn'
import { Reveal } from '../motion'
import { SectionHeading } from '../SectionHeading'
import { FEATURES } from '../content'

export default function Features() {
  return (
    <section aria-labelledby="features-title" className="bg-white py-16 sm:py-24">
      <div className="container grid gap-12">
        <SectionHeading
          id="features-title"
          eyebrow="Features"
          title="Built for the people who keep a community running"
          intro="Plain screens and the checks that matter, without a training course."
        />
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((feature, index) => (
            <li
              key={feature.title}
              className={cn('wide' in feature && feature.wide && 'lg:col-span-2')}
            >
              <Reveal delay={(index % 4) * 0.05} className="h-full">
                <div
                  className={cn(
                    'h-full rounded-card border border-brand-100 p-6',
                    'wide' in feature && feature.wide ? 'bg-brand-50' : 'bg-ivory',
                  )}
                >
                  <span
                    aria-hidden="true"
                    className="flex size-11 items-center justify-center rounded bg-white text-brand-700 shadow-soft"
                  >
                    <feature.icon className="size-6" />
                  </span>
                  <h3 className="mt-4 font-heading text-lg font-semibold text-brand-900">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm text-ink">{feature.text}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
