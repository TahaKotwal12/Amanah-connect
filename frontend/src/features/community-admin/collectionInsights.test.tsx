import { cleanup, configure, screen, within } from '@testing-library/react'
import { createQueryClient } from '@/lib/queryClient'
import { emptyCommunityApi } from '@/test/communityApi'
import { resetSession, setSession } from '@/test/fixtures'
import { installMockApi, type MockHandler } from '@/test/mockApi'
import { renderApp } from '@/test/renderApp'
import type { CollectionInsights } from '@/types'

configure({ asyncUtilTimeout: 15_000 })
vi.setConfig({ testTimeout: 30_000 })

let mock: ReturnType<typeof installMockApi> | undefined
function show(insights: CollectionInsights) {
  const handlers: Record<string, MockHandler> = {
    ...emptyCommunityApi(),
    'GET /community/dashboard/collection': () => ({ status: 200, data: insights }),
  }
  mock = installMockApi(handlers)
  const client = createQueryClient()
  client.setDefaultOptions({ queries: { retry: false }, mutations: { retry: false } })
  return renderApp('/admin/dashboard', { client })
}
beforeEach(() => setSession('COMMUNITY_ADMIN'))
afterEach(() => {
  cleanup()
  mock?.restore()
  mock = undefined
  resetSession()
})

const insights = (over: Partial<CollectionInsights> = {}): CollectionInsights => ({
  currency: 'INR',
  month: '2026-10',
  previousMonth: '2026-09',
  totals: {
    billed: '4200.00',
    collected: '1400.00',
    outstanding: '2800.00',
    rate: '33.3',
    invoices: 5,
  },
  previous: {
    billed: '500.00',
    collected: '250.00',
    outstanding: '250.00',
    rate: '50.0',
    invoices: 1,
  },
  status: { paid: 1, partlyPaid: 1, unpaid: 3, overdue: 1 },
  byCharge: [
    {
      feePlanId: 'fp1',
      name: 'Monthly contribution',
      invoices: 4,
      billed: '4000.00',
      collected: '1400.00',
      outstanding: '2600.00',
      rate: '35.0',
    },
    {
      feePlanId: null,
      name: 'Other bills',
      invoices: 1,
      billed: '200.00',
      collected: '0.00',
      outstanding: '200.00',
      rate: '0.0',
    },
  ],
  byGroup: [
    {
      group: 'Block A',
      invoices: 3,
      billed: '2200.00',
      collected: '1400.00',
      outstanding: '800.00',
      rate: '63.6',
    },
    {
      group: null,
      invoices: 1,
      billed: '1000.00',
      collected: '0.00',
      outstanding: '1000.00',
      rate: '0.0',
    },
  ],
  ageing: [
    { label: '1 to 7 days late', fromDays: 1, toDays: 7, invoices: 0, amount: '0.00' },
    { label: '8 to 30 days late', fromDays: 8, toDays: 30, invoices: 1, amount: '1000.00' },
    { label: 'More than 30 days late', fromDays: 31, toDays: null, invoices: 0, amount: '0.00' },
  ],
  ...over,
})

describe('monthly collection insights', () => {
  it('shows the totals, the rate against last month, who has paid, each charge and group, and how late', async () => {
    show(insights())
    const section = await screen.findByRole('region', { name: 'Monthly collection' })
    const panel = within(section)

    expect(await panel.findByText('₹4,200.00')).toBeInTheDocument()
    expect(panel.getByText('33.3%')).toBeInTheDocument()
    // 33.3 against 50.0 last month: down 16.7 points, which is bad news.
    expect(panel.getByText(/16\.7 points/)).toBeInTheDocument()

    expect(panel.getByText('Paid in full').nextElementSibling).toHaveTextContent('1')
    expect(panel.getByText('Not paid').nextElementSibling).toHaveTextContent('3')
    expect(
      panel.getByText(/1 of the bills not fully paid is past the due date/),
    ).toBeInTheDocument()

    const charges = panel.getByRole('list', { name: 'By monthly charge' })
    expect(within(charges).getByText('Monthly contribution')).toBeInTheDocument()
    expect(within(charges).getByText('35.0% collected')).toBeInTheDocument()
    expect(within(charges).getByText('Other bills')).toBeInTheDocument()

    const groups = panel.getByRole('list', { name: 'By group' })
    expect(within(groups).getByText('Block A')).toBeInTheDocument()
    expect(within(groups).getByText('No group')).toBeInTheDocument()

    const late = panel.getByRole('list', { name: 'Late bills by how late' })
    expect(within(late).getByText('₹1,000.00')).toBeInTheDocument()
    expect(within(late).getByText('8 to 30 days late')).toBeInTheDocument()
  })

  it('says so when nothing was billed in the month', async () => {
    show(
      insights({
        totals: { billed: '0.00', collected: '0.00', outstanding: '0.00', rate: null, invoices: 0 },
        byCharge: [],
        byGroup: [],
        ageing: [],
      }),
    )
    const section = await screen.findByRole('region', { name: 'Monthly collection' })
    expect(await within(section).findByText(/Nothing was billed in/)).toBeInTheDocument()
  })

  it('does not compare with a month that had no bills', async () => {
    show(
      insights({
        previous: {
          billed: '0.00',
          collected: '0.00',
          outstanding: '0.00',
          rate: null,
          invoices: 0,
        },
      }),
    )
    const section = await screen.findByRole('region', { name: 'Monthly collection' })
    expect(
      await within(section).findByText('No bills last month to compare with'),
    ).toBeInTheDocument()
  })
})
