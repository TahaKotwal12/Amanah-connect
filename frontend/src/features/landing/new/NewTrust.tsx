import { PROOF_POINTS, TRUST_LABEL } from '../content'
import { Reveal } from './Reveal'

/** Four plain promises as a ruled strip: vertical rules between them, no boxes. */
export function NewTrust() {
  return (
    <section aria-label={TRUST_LABEL} className="border-y border-nl-border bg-nl-surface">
      <ul className="container grid grid-cols-2 lg:grid-cols-4">
        {PROOF_POINTS.map((point, index) => (
          <li
            key={point.text}
            className="border-nl-border py-6 ps-4 odd:border-e lg:border-e lg:ps-6 lg:first:ps-0 lg:last:border-e-0"
          >
            <Reveal delay={index * 70} className="grid gap-3 pe-3">
              <point.icon aria-hidden="true" className="size-6 text-nl-accent-text" />
              <p className="font-heading text-lg font-semibold leading-snug text-nl-text">
                {point.text}
              </p>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  )
}
