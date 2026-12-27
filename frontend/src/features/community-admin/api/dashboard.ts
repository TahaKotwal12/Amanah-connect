import { api } from '@/lib/axios'
import type { CollectionInsights, Dashboard } from '@/types'

export async function fetchDashboard(): Promise<Dashboard> {
  const { data } = await api.get<Dashboard>('/community/dashboard')
  return data
}

export async function fetchCollectionInsights(month?: string): Promise<CollectionInsights> {
  const { data } = await api.get<CollectionInsights>('/community/dashboard/collection', {
    ...(month ? { params: { month } } : {}),
  })
  return data
}
