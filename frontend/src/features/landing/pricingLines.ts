import type { PublicPlan } from './api'

const FEATURE_LABELS: Record<string, string> = {
  upi_qr: 'UPI QR payments',
  receipts_email: 'Receipts by email',
  csv_export: 'CSV export',
  pdf_reports: 'PDF reports',
  two_factor: 'Two-factor sign-in',
  priority_support: 'Priority support',
}

/** What a plan allows, in words. Shared by the old and the redesigned pricing sections. */
export function limitLines(limits: PublicPlan['limits']): string[] {
  const lines: string[] = []
  if ('max_members' in limits) {
    const max = limits.max_members
    lines.push(
      max === null || max === undefined
        ? 'Unlimited members'
        : `Up to ${max.toLocaleString('en-IN')} members`,
    )
  }
  const storage = limits.storage_mb
  if (typeof storage === 'number') {
    lines.push(
      storage >= 1024
        ? `${+(storage / 1024).toFixed(1)} GB of file storage`
        : `${storage} MB of file storage`,
    )
  }
  const emails = limits.emails_per_month
  if (typeof emails === 'number') lines.push(`${emails.toLocaleString('en-IN')} emails a month`)
  return lines
}

/** The included features of a plan, by their display names. */
export function featureLines(features: PublicPlan['features']): string[] {
  return Object.entries(features)
    .filter(([, included]) => included)
    .map(([key]) => FEATURE_LABELS[key])
    .filter((label): label is string => label !== undefined)
}

export const isEnterprise = (plan: PublicPlan) => plan.code.toUpperCase() === 'ENTERPRISE'
