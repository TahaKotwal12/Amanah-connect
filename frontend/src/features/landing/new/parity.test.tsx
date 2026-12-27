import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { appRoutes } from '@/routes'
import { installMockApi } from '@/test/mockApi'
import { FAQS } from '../content'

const PLANS = [
  {
    code: 'STARTER',
    name: 'Starter',
    priceMonthly: '0.00',
    priceYearly: '0.00',
    limits: { max_members: 50 },
    features: { receipts_email: true },
  },
  {
    code: 'GROWTH',
    name: 'Growth',
    priceMonthly: '999.00',
    priceYearly: '9990.00',
    limits: { max_members: 500 },
    features: { csv_export: true },
  },
  {
    code: 'ENTERPRISE',
    name: 'Enterprise',
    priceMonthly: '2999.00',
    priceYearly: '29990.00',
    limits: { max_members: null },
    features: { two_factor: true },
  },
]

const squash = (text: string) => text.replace(/\s+/g, ' ').trim()

/** Every text node on the page, in order, joined with spaces (skipping the width-reserving copies). */
function visibleText(root: HTMLElement): string {
  const out: string[] = []
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (node.parentElement?.closest('.invisible')) continue
    out.push(node.textContent ?? '')
  }
  return squash(out.join(' '))
}

/** All visible text of one page: its sections, every FAQ answer, and both billing periods. */
async function collect(path: string): Promise<string[]> {
  // Reduced motion: the count-ups and reveals show their final state, so both pages can be read at once.
  window.matchMedia = (query: string) =>
    ({
      matches: query.includes('reduce'),
      media: query,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }) as unknown as MediaQueryList
  const mock = installMockApi({ 'GET /public/plans': () => ({ status: 200, data: PLANS }) })
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const router = createMemoryRouter(appRoutes, { initialEntries: [path] })
  const user = userEvent.setup()
  const { container } = render(
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
  await screen.findByRole(
    'heading',
    { level: 2, name: 'Simple plans, no surprises' },
    { timeout: 8000 },
  )
  await screen.findByText('Starter', { selector: 'h3' }, { timeout: 8000 })
  // Every lazy section, down to the last, has to be on the page before it is read.
  for (const name of [
    'Questions people ask first',
    'See it with your own community in mind',
    'Get in Touch',
    'Ready to run your community with more clarity?',
  ]) {
    await screen.findByRole('heading', { level: 2, name }, { timeout: 15_000 })
  }
  await screen.findByRole('button', { name: 'Contact Us' }, { timeout: 15_000 })
  const parts: string[] = []
  const grab = () => visibleText(container)
  // Monthly first, then yearly.
  parts.push(grab())
  await user.click(screen.getByRole('button', { name: 'Yearly' }))
  parts.push(grab())
  for (const faq of FAQS) {
    await user.click(screen.getByRole('button', { name: faq.q }))
    parts.push(faq.a)
    expect(await screen.findByText(faq.a)).toBeInTheDocument()
  }
  mock.restore()
  cleanup()
  return parts
}

/** Words that appear in one list and not in the other, in order, using a longest-common-run diff. */
function diffWords(a: string, b: string) {
  const x = a.split(' ')
  const y = b.split(' ')
  const table: number[][] = Array.from({ length: x.length + 1 }, () =>
    new Array<number>(y.length + 1).fill(0),
  )
  for (let i = x.length - 1; i >= 0; i--)
    for (let j = y.length - 1; j >= 0; j--)
      table[i]![j] =
        x[i] === y[j] ? table[i + 1]![j + 1]! + 1 : Math.max(table[i + 1]![j]!, table[i]![j + 1]!)
  const onlyOld: string[] = []
  const onlyNew: string[] = []
  let i = 0
  let j = 0
  while (i < x.length && j < y.length) {
    if (x[i] === y[j]) {
      i++
      j++
    } else if (table[i + 1]![j]! >= table[i]![j + 1]!) onlyOld.push(x[i++]!)
    else onlyNew.push(y[j++]!)
  }
  while (i < x.length) onlyOld.push(x[i++]!)
  while (j < y.length) onlyNew.push(y[j++]!)
  return { onlyOld, onlyNew }
}

describe('the redesigned home page says what the old one says', () => {
  it('shows the same words, including FAQ answers and both pricing periods', async () => {
    const oldPage = await collect('/')
    const newPage = await collect('/new')
    for (let k = 0; k < 2; k++) {
      // The layouts differ, so two blocks sit in a different place (the tagline is beside the
      // paragraphs, and "Something else?" is above the questions). The words must still match.
      const sorted = (text: string) => text.split(' ').sort().join(' ')
      const { onlyOld, onlyNew } = diffWords(sorted(oldPage[k]!), sorted(newPage[k]!))
      expect(onlyNew.join(' ')).toBe('')
      expect(onlyOld.join(' ')).toBe('')
    }
  }, 60_000)
})
