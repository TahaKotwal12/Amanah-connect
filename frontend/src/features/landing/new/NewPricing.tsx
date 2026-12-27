import { useQuery } from '@tanstack/react-query'
import { Check } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { formatMoney, isZeroMoney } from '@/lib/money'
import { cn } from '@/shared/utils/cn'
import { fetchPublicPlans, type PublicPlan } from '../api'
import { PRICING_HEAD } from '../content'
import { DEMO_ID } from '../nav'
import { featureLines, isEnterprise, limitLines } from '../pricingLines'
import { landingKeys } from '../queryKeys'
import { NEW_HOME } from './NewHeader'
import { Reveal } from './Reveal'
import { SectionHead } from './SectionHead'
import { nlButton } from './ui'

type Billing = 'monthly' | 'yearly'
const demoLink = `${NEW_HOME}#${DEMO_ID}`

/** Monthly / Yearly: a thumb that slides under the labels (a transform, so nothing reflows). */
function PeriodSwitch({
  billing,
  onChange,
}: {
  billing: Billing
  onChange: (next: Billing) => void
}) {
  return (
    <div
      role="group"
      aria-label="Billing period"
      className="relative grid w-64 grid-cols-2 rounded border border-nl-input bg-nl-surface p-1"
    >
      <span
        aria-hidden="true"
        className={cn(
          'nl-switch-thumb absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-sm bg-nl-cta',
          billing === 'yearly' && 'translate-x-full',
        )}
      />
      {(['monthly', 'yearly'] as const).map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={billing === option}
          onClick={() => {
            onChange(option)
          }}
          className={cn(
            'relative z-10 min-h-11 rounded-sm text-sm font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nl-accent',
            billing === option ? 'text-nl-on-cta' : 'text-nl-text',
          )}
        >
          {option === 'monthly' ? 'Monthly' : 'Yearly'}
        </button>
      ))}
    </div>
  )
}

function Plan({
  plan,
  billing,
  highlighted,
}: {
  plan: PublicPlan
  billing: Billing
  highlighted: boolean
}) {
  const enterprise = isEnterprise(plan)
  const price = billing === 'monthly' ? plan.priceMonthly : plan.priceYearly
  const lines = [...limitLines(plan.limits), ...featureLines(plan.features)]
  return (
    <div
      className={cn(
        'flex h-full flex-col rounded-card border p-6 sm:p-7',
        highlighted
          ? 'border-nl-accent bg-nl-teal text-nl-on-teal shadow-lift'
          : 'border-nl-input/60 bg-nl-surface text-nl-text',
      )}
    >
      <div className="flex min-h-7 items-center">
        {highlighted ? (
          <p className="rounded bg-nl-accent px-2 py-0.5 text-xs font-semibold text-[#04181C]">
            Recommended
          </p>
        ) : null}
      </div>
      <h3 className="mt-2 font-heading text-2xl font-semibold text-inherit">{plan.name}</h3>
      <p className="mt-4 min-h-[3.5rem]">
        {/* Keyed by period so a change plays one short rise. */}
        <span key={billing} className="nl-swap inline-block">
          {enterprise ? (
            <span className="font-heading text-2xl font-semibold">Contact us</span>
          ) : isZeroMoney(price) ? (
            <span className="font-heading text-4xl font-semibold">Free</span>
          ) : (
            <>
              <span className="font-heading text-4xl font-semibold tabular-nums">
                {formatMoney(price).replace(/\.00$/, '')}
              </span>
              <span className={highlighted ? 'text-nl-on-teal-muted' : 'text-nl-muted'}>
                {' '}
                / {billing === 'monthly' ? 'month' : 'year'}
              </span>
            </>
          )}
        </span>
      </p>
      <ul className="mt-5 grid flex-1 content-start gap-2.5 text-sm">
        {lines.map((line) => (
          <li key={line} className="flex items-start gap-2">
            <Check
              aria-hidden="true"
              className={cn(
                'mt-0.5 size-4 shrink-0',
                highlighted ? 'text-nl-accent' : 'text-nl-accent-text',
              )}
            />
            {line}
          </li>
        ))}
      </ul>
      <Link
        to={demoLink}
        className={cn(
          'mt-7',
          highlighted ? nlButton.onTeal : enterprise ? nlButton.secondary : nlButton.primary,
        )}
      >
        {enterprise ? 'Contact us' : 'Request a demo'}
      </Link>
    </div>
  )
}

/** Shown while the plans endpoint is missing, failing or empty. No tiers or prices are invented. */
function StaticPricing() {
  return (
    <div className="grid max-w-2xl gap-4 border-s-4 border-nl-accent bg-nl-surface p-6 sm:p-8">
      <h3 className="font-heading text-2xl font-semibold text-nl-text">
        {PRICING_HEAD.fallbackTitle}
      </h3>
      <p className="text-nl-muted">{PRICING_HEAD.fallbackText}</p>
      <div>
        <Link to={demoLink} className={nlButton.primary}>
          Request a demo
        </Link>
      </div>
    </div>
  )
}

export default function NewPricing() {
  const [billing, setBilling] = useState<Billing>('monthly')
  const { data, isPending, isError } = useQuery({
    queryKey: landingKeys.plans(),
    queryFn: fetchPublicPlans,
    staleTime: 10 * 60_000,
    meta: { silent: true }, // this section has its own fallback; never toast about it
  })
  const plans = data ?? []
  const showPlans = !isPending && !isError && plans.length > 0
  const highlightedIndex = plans.length >= 3 ? Math.floor(plans.length / 2) : -1

  return (
    <section aria-labelledby="pricing-title" className="py-20 sm:py-28">
      <div className="container grid gap-12">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHead
            id="pricing-title"
            eyebrow={PRICING_HEAD.eyebrow}
            title={PRICING_HEAD.title}
            intro={showPlans ? PRICING_HEAD.intro : undefined}
          />
          {showPlans ? <PeriodSwitch billing={billing} onChange={setBilling} /> : null}
        </div>

        {isPending ? (
          <div role="status" aria-label="Loading plans" className="grid gap-5 md:grid-cols-3">
            {[0, 1, 2].map((n) => (
              <div key={n} className="h-80 rounded-card border border-nl-border bg-nl-sunken" />
            ))}
          </div>
        ) : showPlans ? (
          <ul
            className={cn(
              'grid items-stretch gap-5',
              plans.length >= 3 ? 'md:grid-cols-3' : 'md:grid-cols-2',
            )}
          >
            {plans.map((plan, index) => (
              <li key={plan.code}>
                <Reveal delay={index * 70} className="h-full">
                  <Plan plan={plan} billing={billing} highlighted={index === highlightedIndex} />
                </Reveal>
              </li>
            ))}
          </ul>
        ) : (
          <StaticPricing />
        )}
      </div>
    </section>
  )
}
