import { Link } from 'react-router'
import { paths } from '@/routes/paths'
import { BrandMark } from '@/shared/components/BrandMark'
import { FOOTER_COPY } from '../content'
import { SECTION_LINKS } from '../nav'
import { NEW_HOME } from './NewHeader'

const linkClasses =
  'inline-flex min-h-11 min-w-11 items-center rounded text-nl-on-teal-muted hover:text-nl-on-teal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nl-accent'

export function NewFooter() {
  return (
    <footer className="bg-nl-teal text-nl-on-teal-muted">
      <div className="container grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="grid content-start gap-4">
          <div className="flex items-center gap-3">
            {/* The logo files are made for light backgrounds, so the mark sits on a light tile. */}
            <span className="flex size-12 items-center justify-center rounded bg-nl-tile">
              <BrandMark width={36} />
            </span>
            <span className="whitespace-nowrap font-display text-lg font-semibold tracking-[0.12em] text-nl-on-teal">
              AMANAH CONNECT
            </span>
          </div>
          <p className="max-w-sm text-sm">{FOOTER_COPY.tagline}</p>
        </div>

        <nav aria-label="Footer sections">
          <h2 className="eyebrow !text-nl-accent">{FOOTER_COPY.explore}</h2>
          <ul className="mt-2 grid">
            {SECTION_LINKS.map((link) => (
              <li key={link.id}>
                <Link to={`${NEW_HOME}#${link.id}`} className={linkClasses}>
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              <Link to={paths.login} className={linkClasses}>
                {FOOTER_COPY.login}
              </Link>
            </li>
          </ul>
        </nav>

        <nav aria-label="Legal">
          <h2 className="eyebrow !text-nl-accent">{FOOTER_COPY.legal}</h2>
          <ul className="mt-2 grid">
            <li>
              <Link to={paths.privacy} className={linkClasses}>
                {FOOTER_COPY.privacy}
              </Link>
            </li>
            <li>
              <Link to={paths.terms} className={linkClasses}>
                {FOOTER_COPY.terms}
              </Link>
            </li>
          </ul>
        </nav>
      </div>
      <div className="border-t border-nl-on-teal-muted/25">
        <p className="container py-5 text-sm">
          &copy; {new Date().getFullYear()} Amanah Connect. All rights reserved.
        </p>
      </div>
    </footer>
  )
}
