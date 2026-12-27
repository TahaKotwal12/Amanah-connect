import * as Accordion from '@radix-ui/react-accordion'
import { ChevronDown } from 'lucide-react'
import { Link } from 'react-router'
import { FAQ_HEAD, FAQS } from '../content'
import { DEMO_ID } from '../nav'
import { NEW_HOME } from './NewHeader'
import { SectionHead } from './SectionHead'

/** Questions as a ruled list that opens in place; the answer slides open over 250ms. */
export default function NewFaq() {
  return (
    <section aria-labelledby="faq-title" className="bg-nl-sunken py-20 sm:py-28">
      <div className="container grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="grid content-start gap-6 lg:col-span-4">
          <SectionHead
            id="faq-title"
            eyebrow={FAQ_HEAD.eyebrow}
            title={FAQ_HEAD.title}
            intro={FAQ_HEAD.intro}
          />
          <p className="text-sm text-nl-muted">
            {FAQ_HEAD.more}{' '}
            <Link
              to={`${NEW_HOME}#${DEMO_ID}`}
              className="font-semibold text-nl-text underline underline-offset-2 hover:text-nl-accent-text"
            >
              {FAQ_HEAD.moreLink}
            </Link>
          </p>
        </div>
        <Accordion.Root
          type="single"
          collapsible
          className="border-t border-nl-input/60 lg:col-span-8"
        >
          {FAQS.map((item) => (
            <Accordion.Item key={item.q} value={item.q} className="border-b border-nl-input/60">
              <Accordion.Header className="m-0">
                <Accordion.Trigger className="group flex min-h-16 w-full items-center justify-between gap-4 rounded py-4 text-start font-heading text-lg font-semibold text-nl-text hover:text-nl-accent-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nl-accent">
                  {item.q}
                  <ChevronDown
                    aria-hidden="true"
                    className="size-5 shrink-0 text-nl-muted transition-transform duration-200 group-data-[state=open]:rotate-180"
                  />
                </Accordion.Trigger>
              </Accordion.Header>
              <Accordion.Content className="nl-acc-content">
                <p className="max-w-2xl pb-6 text-nl-muted">{item.a}</p>
              </Accordion.Content>
            </Accordion.Item>
          ))}
        </Accordion.Root>
      </div>
    </section>
  )
}
