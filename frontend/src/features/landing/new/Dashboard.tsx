import { CheckCircle2, Clock, TriangleAlert } from 'lucide-react'
import { formatMoney } from '@/lib/money'
import { cn } from '@/shared/utils/cn'
import { DASHBOARD } from '../content'
import { CountUp } from './CountUp'

const STATUS = {
  paid: { label: 'Paid', icon: CheckCircle2, className: 'bg-nl-ok-bg text-nl-ok' },
  pending: { label: 'Pending', icon: Clock, className: 'bg-nl-warn-bg text-nl-warn' },
  overdue: { label: 'Overdue', icon: TriangleAlert, className: 'bg-nl-bad-bg text-nl-bad' },
} as const

const rupees = (n: number) => formatMoney(String(n)).replace('.00', '')
const whole = (n: number) => String(n)

/**
 * The dashboard preview, drawn in code. On load the bars grow, the amounts count up to the exact
 * figures in content.ts and the three payments arrive one after another. It is one labelled image to
 * screen readers, as on the old page, because the sample numbers would read as real data.
 */
export function Dashboard({ className }: { className?: string }) {
  return (
    <div
      role="img"
      aria-label={DASHBOARD.ariaLabel}
      data-thread="start"
      className={cn(
        'w-full rounded-card border border-nl-border bg-nl-surface p-5 text-start shadow-lift sm:p-7',
        className,
      )}
    >
      <div aria-hidden="true">
        <div className="flex items-center justify-between gap-2">
          <p className="font-heading text-lg font-semibold text-nl-text">{DASHBOARD.title}</p>
          <span className="rounded border border-nl-accent px-2 py-0.5 text-xs font-semibold text-nl-accent-text">
            {DASHBOARD.sampleBadge}
          </span>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-2 sm:gap-3">
          {DASHBOARD.stats.map((stat, index) => (
            <div key={stat.label} className="rounded bg-nl-sunken p-2.5 sm:p-3">
              <p className="whitespace-nowrap text-[10.5px] font-medium text-nl-muted sm:text-xs">
                {stat.label}
              </p>
              <p className="mt-1 text-base font-semibold text-nl-text sm:text-xl">
                {'amount' in stat ? (
                  <CountUp value={Number(stat.amount)} format={rupees} delay={300 + index * 120} />
                ) : (
                  <CountUp
                    value={stat.count}
                    format={whole}
                    delay={300 + index * 120}
                    duration={700}
                  />
                )}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-6">
          <p className="text-xs font-medium text-nl-muted">{DASHBOARD.chartLabel}</p>
          <div className="mt-3 flex h-28 items-end gap-2 border-b border-nl-border sm:h-36 sm:gap-3">
            {DASHBOARD.bars.map((bar, index) => (
              <div key={bar.month} className="flex h-full flex-1 flex-col justify-end">
                <div
                  className="nl-bar w-full rounded-t bg-nl-bar"
                  style={{
                    height: `${String(bar.height)}%`,
                    ['--d' as string]: `${String(300 + index * 70)}ms`,
                  }}
                />
              </div>
            ))}
          </div>
          <div className="mt-1.5 flex gap-2 sm:gap-3">
            {DASHBOARD.bars.map((bar) => (
              <span key={bar.month} className="flex-1 text-center text-[11px] text-nl-muted">
                {bar.month}
              </span>
            ))}
          </div>
        </div>

        <ul className="mt-6 grid gap-2">
          {DASHBOARD.payments.map((payment, index) => {
            const status = STATUS[payment.status]
            return (
              <li
                key={payment.who}
                className="nl-arrive flex items-center justify-between gap-2 rounded border border-nl-border px-3 py-2.5"
                style={{ ['--d' as string]: `${String(850 + index * 220)}ms` }}
              >
                <span className="text-sm font-medium text-nl-text">{payment.who}</span>
                <span className="flex items-center gap-2">
                  <span className="text-sm tabular-nums text-nl-muted">
                    {formatMoney(payment.amount)}
                  </span>
                  <span
                    className={cn(
                      'inline-flex items-center gap-1 rounded px-2 py-0.5 text-xs font-semibold',
                      status.className,
                    )}
                  >
                    <status.icon className="size-3.5" />
                    {status.label}
                  </span>
                </span>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}
