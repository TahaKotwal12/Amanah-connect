import { Card } from '@/shared/components/ui/card'
import { SOLUTIONS, USE_CASES } from '../content'
import { Reveal } from '../motion'
import { SectionHeading } from '../SectionHeading'

export default function UseCases() {
  return (
    <section aria-labelledby="solutions-title" className="py-16 sm:py-24">
      <div className="container grid gap-12">
        <SectionHeading
          id="solutions-title"
          eyebrow={SOLUTIONS.eyebrow}
          title={SOLUTIONS.title}
          intro={SOLUTIONS.intro}
        />
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-6">
          {USE_CASES.map((item, index) => (
            <li key={item.title} className={index < 3 ? 'lg:col-span-2' : 'lg:col-span-3'}>
              <Reveal delay={(index % 3) * 0.06} className="h-full">
                <Card className="h-full p-6">
                  <span
                    aria-hidden="true"
                    className="flex size-11 items-center justify-center rounded bg-brand-50 text-brand-700"
                  >
                    <item.icon className="size-6" />
                  </span>
                  <h3 className="mt-4 font-heading text-xl font-semibold text-brand-900">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-ink">{item.pitch}</p>
                  <p className="mt-3 border-s-2 border-gold-500 ps-3 text-sm text-muted">
                    <span className="font-semibold text-gold-600">{SOLUTIONS.forExample}</span>
                    {item.example}
                  </p>
                </Card>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
