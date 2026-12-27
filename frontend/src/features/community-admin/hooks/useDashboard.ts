import { useQuery } from '@tanstack/react-query'
import { fetchCollectionInsights, fetchDashboard } from '../api/dashboard'
import { fetchOverdueInvoices, fetchRecentPayments } from '../api/invoices'
import { communityAdminKeys } from '../queryKeys'

export function useDashboard() {
  return useQuery({
    queryKey: communityAdminKeys.dashboard(),
    queryFn: fetchDashboard,
    staleTime: 30_000,
  })
}

export function useOverdueInvoices() {
  return useQuery({
    queryKey: communityAdminKeys.defaulters.list({ size: 5 }),
    queryFn: () => fetchOverdueInvoices(5),
    staleTime: 30_000,
  })
}

export function useRecentPayments() {
  return useQuery({
    queryKey: communityAdminKeys.payments.list({ size: 5 }),
    queryFn: () => fetchRecentPayments(5),
    staleTime: 30_000,
  })
}

/** How a month's collection is going. The key sits under the dashboard's, so anything that refreshes the dashboard refreshes this. */
export function useCollectionInsights(month: string) {
  return useQuery({
    queryKey: communityAdminKeys.collectionInsights(month),
    queryFn: () => fetchCollectionInsights(month),
    staleTime: 30_000,
  })
}
