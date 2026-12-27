import { Globe, Mail, Phone } from 'lucide-react'
import { CONTACT } from '../contact'
import { CONTACT_HEAD } from '../content'
import { ContactDialog } from '../sections/ContactDialog'
import { SectionHead } from './SectionHead'
import { nlFormButton } from './ui'

const telHref = (phone: string) => `tel:${phone.replace(/[^+\d]/g, '')}`

/** Contact: the heading on the left, the paragraph and the button on the right. */
export default function NewContact() {
  const rows = [
    CONTACT.email
      ? { icon: Mail, label: 'Email', text: CONTACT.email, href: `mailto:${CONTACT.email}` }
      : null,
    CONTACT.phone
      ? { icon: Phone, label: 'Phone', text: CONTACT.phone, href: telHref(CONTACT.phone) }
      : null,
    CONTACT.website
      ? {
          icon: Globe,
          label: 'Website',
          text: CONTACT.website.replace(/^https?:\/\//, ''),
          href: CONTACT.website,
        }
      : null,
  ].filter((row) => row !== null)

  return (
    <section aria-labelledby="contact-title" className="border-t border-nl-border py-20 sm:py-28">
      <div className="container grid gap-10 lg:grid-cols-12 lg:gap-16">
        <SectionHead
          id="contact-title"
          eyebrow={CONTACT_HEAD.eyebrow}
          title={CONTACT_HEAD.title}
          intro={CONTACT_HEAD.intro}
          className="lg:col-span-5"
        />
        <div className="grid content-start gap-6 lg:col-span-7">
          <p className="max-w-2xl text-xl leading-relaxed text-nl-text">{CONTACT_HEAD.text}</p>
          {rows.length > 0 ? (
            <ul className="grid gap-3">
              {rows.map((row) => (
                <li key={row.label} className="flex items-center gap-3">
                  <row.icon aria-hidden="true" className="size-5 text-nl-accent-text" />
                  <span>
                    <span className="font-semibold text-nl-text">{row.label}: </span>
                    <a
                      href={row.href}
                      className="text-nl-text underline underline-offset-2 hover:text-nl-accent-text"
                    >
                      {row.text}
                    </a>
                  </span>
                </li>
              ))}
            </ul>
          ) : null}
          <div>
            <ContactDialog triggerClassName={nlFormButton} contentClassName="nl-scope" />
          </div>
        </div>
      </div>
    </section>
  )
}
