import type { IsoDate, IsoInstant, MoneyString, Uuid } from './common'

export interface DashboardDueItem {
  invoiceId: Uuid
  invoiceNo: string
  memberId: Uuid
  memberName: string
  dueDate: IsoDate
  balance: MoneyString
  status: string
}
export interface DashboardActivity {
  at: IsoInstant
  summary: string
  actor: string
  byPlatformStaff: boolean
  action: string
}
export interface TrendPoint {
  /** yyyy-MM */
  month: string
  billed: MoneyString
  collected: MoneyString
}
/** GET /dashboard (community admin). */
export interface Dashboard {
  generatedAt: IsoInstant
  currency: string
  month: string
  members: { total: number; active: number }
  collection: {
    billed: MoneyString
    collected: MoneyString
    outstanding: MoneyString
    receivedInMonth: MoneyString
  }
  overdue: { count: number; amount: MoneyString }
  netBalance: MoneyString
  complaints: { open: number; slaBreached: number }
  unreadSupportMessages: number
  upcomingDues: { days: number; count: number; amount: MoneyString; items: DashboardDueItem[] }
  recentActivity: DashboardActivity[]
  collectionTrend: TrendPoint[]
}

/** One month's collection: bills issued in the month. `rate` is a percentage with one decimal, or null when nothing was billed. */
export interface CollectionTotals {
  billed: MoneyString
  collected: MoneyString
  outstanding: MoneyString
  rate: string | null
  invoices: number
}
export interface CollectionStatusCounts {
  paid: number
  partlyPaid: number
  unpaid: number
  overdue: number
}
export interface CollectionByCharge {
  feePlanId: Uuid | null
  name: string
  invoices: number
  billed: MoneyString
  collected: MoneyString
  outstanding: MoneyString
  rate: string | null
}
export interface CollectionByGroup {
  group: string | null
  invoices: number
  billed: MoneyString
  collected: MoneyString
  outstanding: MoneyString
  rate: string | null
}
export interface CollectionAgeBucket {
  label: string
  fromDays: number
  toDays: number | null
  invoices: number
  amount: MoneyString
}
export interface CollectionInsights {
  currency: string
  month: string
  /** Null for all time. */
  previousMonth: string | null
  totals: CollectionTotals
  previous: CollectionTotals
  status: CollectionStatusCounts
  byCharge: CollectionByCharge[]
  byGroup: CollectionByGroup[]
  ageing: CollectionAgeBucket[]
}
