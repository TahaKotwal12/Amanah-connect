import { useState } from 'react'
import { formatMonth, todayInIst } from '@/lib/dates'
import { formatMoney } from '@/lib/money'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card'
import { EmptyState } from '@/shared/components/ui/empty-state'
import { ErrorState } from '@/shared/components/ui/error-state'
import { SimpleSelect } from '@/shared/components/ui/select'
import { Skeleton } from '@/shared/components/ui/skeleton'
import { StatCard, type Trend } from '@/shared/components/ui/stat-card'
import type { CollectionInsights } from '@/types'
import { useCollectionInsights } from '../hooks/useDashboard'

const MONTHS_BACK = 6
const ALL_TIME = 'all'

/** This month and the five before it, newest first, as YYYY-MM, then all time. */
function monthOptions(): Array<{ value: string; label: string }> {
  const today = todayInIst()
  let year = Number(today.slice(0, 4))
  let month = Number(today.slice(5, 7))
  const out: Array<{ value: string; label: string }> = []
  for (let i = 0; i < MONTHS_BACK; i += 1) {
    const value = `${year}-${String(month).padStart(2, '0')}`
    out.push({ value, label: i === 0 ? `${formatMonth(value)} (this month)` : formatMonth(value) })
    month -= 1
    if (month === 0) {
      month = 12
      year -= 1
    }
  }
  out.push({ value: ALL_TIME, label: 'All time' })
  return out
}

/** Percentage points between two rates, as a trend, or undefined when either month had no bills. */
function rateTrend(
  rate: string | null,
  previous: string | null,
  previousMonth: string | null,
): Trend | undefined {
  if (rate === null || previous === null || previousMonth === null) return undefined
  const delta = Math.round((Number(rate) - Number(previous)) * 10) / 10
  const comparison = `vs ${formatMonth(previousMonth)}`
  if (delta === 0) return { direction: 'flat', value: '0 points', comparison, good: true }
  return {
    direction: delta > 0 ? 'up' : 'down',
    value: `${Math.abs(delta).toFixed(1)} points`,
    comparison,
    good: delta > 0,
  }
}

function Bar({ rate, label }: { rate: string | null; label: string }) {
  const width = rate === null ? 0 : Math.min(100, Math.max(0, Number(rate)))
  return (
    <div
      role="img"
      aria-label={label}
      className="h-2 w-full overflow-hidden rounded-sm bg-brand-100"
    >
      <div className="h-full bg-brand-600" style={{ width: `${width}%` }} />
    </div>
  )
}

function Breakdown({
  title,
  rows,
  currency,
  empty,
}: {
  title: string
  rows: Array<{
    key: string
    name: string
    invoices: number
    billed: string
    collected: string
    rate: string | null
  }>
  currency: string
  empty: string
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle as="h3" className="text-lg">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {rows.length === 0 ? (
          <p className="text-sm text-muted">{empty}</p>
        ) : (
          <ul aria-label={title} className="grid gap-4">
            {rows.map((row) => (
              <li key={row.key} className="grid gap-1.5">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <span className="font-medium text-brand-900">{row.name}</span>
                  <span className="text-sm tabular-nums text-brand-900">
                    {row.rate === null ? 'Nothing billed' : `${row.rate}% collected`}
                  </span>
                </div>
                <Bar rate={row.rate} label={`${row.name}: ${row.rate ?? '0'} percent collected`} />
                <p className="text-sm tabular-nums text-muted">
                  {formatMoney(row.collected, { currency })} of{' '}
                  {formatMoney(row.billed, { currency })}, {row.invoices.toLocaleString('en-IN')}{' '}
                  {row.invoices === 1 ? 'bill' : 'bills'}
                </p>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}

function Body({ data }: { data: CollectionInsights }) {
  const { currency, totals, status } = data
  const money = (value: string) => formatMoney(value, { currency })
  const trend = rateTrend(totals.rate, data.previous.rate, data.previousMonth)
  const allTime = data.month === ALL_TIME
  const period = allTime ? 'all time' : formatMonth(data.month)
  const lateTotal = data.ageing.reduce((sum, bucket) => sum + bucket.invoices, 0)

  if (totals.invoices === 0) {
    return (
      <EmptyState
        headingLevel={3}
        title={allTime ? 'Nothing has been billed yet' : `Nothing was billed in ${period}`}
        description="Set up a monthly charge in Billing, or use Bill this month now."
      />
    )
  }

  return (
    <div className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Billed" value={money(totals.billed)} hint={`${totals.invoices} bills`} />
        <StatCard label="Collected" value={money(totals.collected)} />
        <StatCard label="Still to collect" value={money(totals.outstanding)} />
        <StatCard
          label="Collection rate"
          value={totals.rate === null ? 'None' : `${totals.rate}%`}
          {...(trend ? { trend } : {})}
          hint={
            trend
              ? undefined
              : allTime
                ? 'Every bill issued so far'
                : 'No bills last month to compare with'
          }
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle as="h3" className="text-lg">
            Who has paid
          </CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-4 sm:grid-cols-3">
            <div>
              <dt className="text-sm text-muted">Paid in full</dt>
              <dd className="font-heading text-2xl font-semibold tabular-nums text-brand-900">
                {status.paid.toLocaleString('en-IN')}
              </dd>
            </div>
            <div>
              <dt className="text-sm text-muted">Part paid</dt>
              <dd className="font-heading text-2xl font-semibold tabular-nums text-brand-900">
                {status.partlyPaid.toLocaleString('en-IN')}
              </dd>
            </div>
            <div>
              <dt className="text-sm text-muted">Not paid</dt>
              <dd className="font-heading text-2xl font-semibold tabular-nums text-brand-900">
                {status.unpaid.toLocaleString('en-IN')}
              </dd>
            </div>
          </dl>
          <p className="mt-3 text-sm text-muted">
            {status.overdue === 0
              ? 'None of these bills is past its due date.'
              : `${status.overdue.toLocaleString('en-IN')} of the bills not fully paid ${
                  status.overdue === 1 ? 'is' : 'are'
                } past the due date.`}
          </p>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Breakdown
          title="By monthly charge"
          currency={currency}
          empty={allTime ? 'No charges billed yet.' : 'No charges billed in this month.'}
          rows={data.byCharge.map((row) => ({
            key: row.feePlanId ?? 'other',
            name: row.name,
            invoices: row.invoices,
            billed: row.billed,
            collected: row.collected,
            rate: row.rate,
          }))}
        />
        <Breakdown
          title="By group"
          currency={currency}
          empty={allTime ? 'No bills yet.' : 'No bills in this month.'}
          rows={data.byGroup.map((row) => ({
            key: row.group ?? 'none',
            name: row.group ?? 'No group',
            invoices: row.invoices,
            billed: row.billed,
            collected: row.collected,
            rate: row.rate,
          }))}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle as="h3" className="text-lg">
            How late the unpaid bills are
          </CardTitle>
          <p className="text-sm text-muted">
            Money owed on bills past their due date, from every month, as of today.
          </p>
        </CardHeader>
        <CardContent>
          {lateTotal === 0 ? (
            <p className="text-sm text-muted">Nothing is past its due date.</p>
          ) : (
            <ul aria-label="Late bills by how late" className="grid gap-3 sm:grid-cols-3">
              {data.ageing.map((bucket) => (
                <li key={bucket.label} className="rounded border border-brand-100 p-3">
                  <p className="text-sm text-muted">{bucket.label}</p>
                  <p className="font-heading text-xl font-semibold tabular-nums text-brand-900">
                    {money(bucket.amount)}
                  </p>
                  <p className="text-sm tabular-nums text-muted">
                    {bucket.invoices.toLocaleString('en-IN')}{' '}
                    {bucket.invoices === 1 ? 'bill' : 'bills'}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

/** How a month's collection is going: totals against last month, who has paid, each charge and group, and how late the rest is. */
export function CollectionInsightsPanel() {
  const options = monthOptions()
  const [month, setMonth] = useState(options[0]?.value ?? '')
  const insights = useCollectionInsights(month)

  return (
    <section aria-label="Monthly collection" className="mt-8">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-heading text-xl font-semibold text-brand-900">Monthly collection</h2>
        <SimpleSelect aria-label="Month" options={options} value={month} onValueChange={setMonth} />
      </div>
      {insights.isError ? (
        <ErrorState
          headingLevel={3}
          error={insights.error}
          onRetry={() => void insights.refetch()}
          retrying={insights.isFetching}
        />
      ) : insights.data ? (
        <Body data={insights.data} />
      ) : (
        <Skeleton className="h-64" role="status" aria-label="Loading monthly collection" />
      )}
    </section>
  )
}
