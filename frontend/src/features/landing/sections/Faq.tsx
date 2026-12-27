import * as Accordion from '@radix-ui/react-accordion'
import { ChevronDown } from 'lucide-react'
import { Link } from 'react-router'
import { Reveal } from '../motion'
import { SectionHeading } from '../SectionHeading'
import { FAQS } from '../content'

export default function Faq() {
  return (
    <section aria-labelledby="faq-title" className="bg-white py-16 sm:py-24">
      <div className="container grid gap-10">
        <SectionHeading
          id="faq-title"
          eyebrow="FAQ"
          title="Questions people ask first"
          intro="Straight answers. If yours is missing, ask us when you request a demo."
        />
        <Reveal className="mx-auto w-full max-w-3xl">
          <Accordion.Root type="single" collapsible className="grid gap-3">
            {FAQS.map((item) => (
              <Accordion.Item
                key={item.q}
                value={item.q}
                className="rounded-card border border-brand-100 bg-ivory data-[state=open]:border-gold-500"
              >
                <Accordion.Header className="m-0">
                  <Accordion.Trigger className="group flex min-h-14 w-full items-center justify-between gap-4 rounded-card px-5 py-3 text-start font-heading text-lg font-semibold text-brand-900">
                    {item.q}
                    <ChevronDown
                      aria-hidden="true"
                      className="size-5 shrink-0 text-brand-600 transition-transform group-data-[state=open]:rotate-180"
                    />
                  </Accordion.Trigger>
                </Accordion.Header>
                <Accordion.Content className="px-5 pb-5 text-ink">{item.a}</Accordion.Content>
              </Accordion.Item>
            ))}
          </Accordion.Root>
          <p className="mt-6 text-center text-sm text-muted">
            Something else?{' '}
            <Link to="/#demo" className="font-semibold text-brand-700 underline">
              Ask us when you request a demo.
            </Link>
          </p>
        </Reveal>
      </div>
    </section>
  )
}
