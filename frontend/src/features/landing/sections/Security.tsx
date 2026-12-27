import { ShieldCheck } from 'lucide-react'
import { Reveal } from '../motion'
import { SectionHeading } from '../SectionHeading'
import { SECURITY_POINTS as POINTS } from '../content'

export default function Security() {
  return (
    <section aria-labelledby="security-title" className="bg-white py-16 sm:py-24">
      <div className="container grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div className="grid content-start gap-6">
          <SectionHeading
            id="security-title"
            align="left"
            eyebrow="Transparency and security"
            title="Handling your members’ details with care"
            intro="Community records include names, phone numbers and payments. Here is what protects them, stated plainly."
          />
          <div className="flex items-start gap-3 rounded-card border border-gold-200 bg-gold-50 p-4">
            <ShieldCheck aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-gold-600" />
            <p className="text-sm text-ink">
              We describe only what the system does today. We make no claims about certifications we
              do not hold.
            </p>
          </div>
        </div>
        <ul className="grid gap-5 sm:grid-cols-2">
          {POINTS.map((point, index) => (
            <li key={point.title}>
              <Reveal delay={(index % 2) * 0.06} className="h-full">
                <div className="h-full rounded-card border border-brand-100 bg-ivory p-5">
                  <span
                    aria-hidden="true"
                    className="flex size-10 items-center justify-center rounded bg-white text-brand-700 shadow-soft"
                  >
                    <point.icon className="size-5" />
                  </span>
                  <h3 className="mt-3 font-heading text-lg font-semibold text-brand-900">
                    {point.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-ink">{point.text}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
