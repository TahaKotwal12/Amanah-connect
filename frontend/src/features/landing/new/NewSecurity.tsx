import { ShieldCheck } from 'lucide-react'
import type { CSSProperties } from 'react'
import { SECURITY_HEAD, SECURITY_POINTS } from '../content'
import { useInViewOnce } from './hooks'
import { SectionHead } from './SectionHead'

const d = (ms: number): CSSProperties => ({ ['--d' as string]: `${String(ms)}ms` })

/** One entry of the list: its rule draws in, then the words are written beneath it. */
function Entry({ index, title, text }: { index: number; title: string; text: string }) {
  const [ref, state] = useInViewOnce<HTMLLIElement>()
  return (
    <li ref={ref} {...(state === 'idle' ? {} : { 'data-sv': state })} className="grid gap-3 pb-8">
      <span aria-hidden="true" className="sv-line block h-px bg-nl-input" style={d(0)} />
      <div
        className="sv-rise grid gap-1.5 sm:grid-cols-[14rem_1fr] sm:gap-6"
        style={d(150 + (index % 2) * 60)}
      >
        <h3 className="font-heading text-xl font-semibold text-nl-text">{title}</h3>
        <p className="max-w-xl text-nl-muted">{text}</p>
      </div>
    </li>
  )
}

/** A plain, document-like list of what protects the data, with the honesty statement set apart. */
export function NewSecurity() {
  return (
    <section
      id="security"
      aria-labelledby="security-title"
      className="scroll-mt-20 bg-nl-sunken py-20 sm:py-28"
    >
      <div className="container grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="grid content-start gap-8 lg:col-span-5">
          <SectionHead
            id="security-title"
            eyebrow={SECURITY_HEAD.eyebrow}
            title={SECURITY_HEAD.title}
            intro={SECURITY_HEAD.intro}
          />
          <div className="border-s-4 border-nl-accent bg-nl-surface p-5">
            <ShieldCheck aria-hidden="true" className="size-6 text-nl-accent-text" />
            <p className="mt-3 font-heading text-xl font-semibold leading-snug text-nl-text">
              {SECURITY_HEAD.honesty}
            </p>
          </div>
        </div>
        <ul className="grid lg:col-span-7">
          {SECURITY_POINTS.map((point, index) => (
            <Entry key={point.title} index={index} title={point.title} text={point.text} />
          ))}
        </ul>
      </div>
    </section>
  )
}
