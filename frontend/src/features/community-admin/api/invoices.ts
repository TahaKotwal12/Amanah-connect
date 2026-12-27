import { api } from '@/lib/axios'
import { toQuery } from '@/lib/query'
import type { InvoiceView, PageResponse, PaymentView } from '@/types'

/** The invoices furthest past due first: the defaulters the dashboard points at. */
export async function fetchOverdueInvoices(size = 5): Promise<PageResponse<InvoiceView>> {
  const { data } = await api.get<PageResponse<InvoiceView>>('/community/invoices', {
    params: toQuery({ status: 'OVERDUE', size, sort: ['dueDate,asc'] }),
  })
  return data
}

/** The latest payments received, newest first: what the dashboard shows beside the overdue list. */
export async function fetchRecentPayments(size = 5): Promise<PageResponse<PaymentView>> {
  const { data } = await api.get<PageResponse<PaymentView>>('/community/payments', {
    params: toQuery({ kind: 'PAYMENT', size, sort: ['receivedOn,desc'] }),
  })
  return data
}
