import {
  Building2,
  CalendarCheck,
  ChartColumn,
  ClipboardCheck,
  DatabaseBackup,
  FileDown,
  GraduationCap,
  HandCoins,
  HandHeart,
  Handshake,
  HeartHandshake,
  KeyRound,
  Landmark,
  Lock,
  Mail,
  MailCheck,
  Megaphone,
  MessageSquareWarning,
  PiggyBank,
  QrCode,
  Receipt,
  Rocket,
  Scale,
  ScrollText,
  Shield,
  ShieldCheck,
  Star,
  UserPlus,
  Users,
  UsersRound,
} from 'lucide-react'

/**
 * The marketing copy that both home pages show, in one place so the two cannot drift apart. The
 * old page (/) and the redesigned one (/new) render these same strings.
 */

export const HERO = {
  title: 'Simplifying Community Management with Trust and Transparency',
  intro:
    'Amanah Connect is a powerful cloud-based platform designed to help communities manage members, subscriptions, donations, finances, events, and communication from a single secure system.',
  primaryCta: 'Request a Demo',
  secondaryCta: 'Get Started',
} as const

export const PROOF_POINTS = [
  { icon: MailCheck, text: 'Members never need to log in' },
  { icon: Receipt, text: 'Receipts by email' },
  { icon: ScrollText, text: 'Complete audit trail' },
  { icon: ShieldCheck, text: 'Your data stays yours' },
] as const

/** Invented figures for illustration only. The dashboard says so on its face. */
export const DASHBOARD = {
  title: 'Dashboard',
  sampleBadge: 'Sample data',
  ariaLabel:
    'Illustration of the Amanah Connect dashboard, showing collected dues, outstanding dues, a monthly chart and recent payments, with sample figures.',
  stats: [
    { label: 'Collected', amount: '124500' },
    { label: 'Outstanding', amount: '38200' },
    { label: 'Open complaints', count: 3 },
  ],
  chartLabel: 'Collected, last 6 months',
  bars: [
    { month: 'Jan', height: 54 },
    { month: 'Feb', height: 64 },
    { month: 'Mar', height: 48 },
    { month: 'Apr', height: 72 },
    { month: 'May', height: 66 },
    { month: 'Jun', height: 86 },
  ],
  payments: [
    { who: 'Member 014', amount: '1500.00', status: 'paid' },
    { who: 'Member 027', amount: '1500.00', status: 'pending' },
    { who: 'Member 031', amount: '3000.00', status: 'overdue' },
  ],
} as const

export const SOLUTIONS = {
  eyebrow: 'Solutions',
  title: 'Everything Your Community Needs in One Platform',
  intro:
    'The same few jobs come up in every community. Amanah Connect handles each of them in one place.',
  forExample: 'For example: ',
} as const

export const USE_CASES = [
  {
    key: 'dues',
    icon: CalendarCheck,
    title: 'Collect monthly dues',
    pitch: 'Set a fee once and invoices are created for every active member, every period.',
    example: 'A monthly maintenance fee, billed on a due date you choose.',
  },
  {
    key: 'donations',
    icon: HandHeart,
    title: 'Record donations',
    pitch: 'Note every gift from a member or a visitor and give each one a receipt.',
    example: 'A one-off festival donation, recorded in seconds.',
  },
  {
    key: 'budget',
    icon: PiggyBank,
    title: 'Track spending against budget',
    pitch: 'Log income and expenses by category and see where the money goes.',
    example: 'Repairs and utilities set against what came in this quarter.',
  },
  {
    key: 'complaints',
    icon: MessageSquareWarning,
    title: 'Handle member complaints',
    pitch: 'Capture each complaint, assign it, reply, and close it with a record of what was done.',
    example: 'A leaking tap reported by a member, assigned and resolved with notes.',
  },
  {
    key: 'announcements',
    icon: Megaphone,
    title: 'Keep everyone informed',
    pitch: 'Send announcements by email to everyone, to a group, or to chosen members.',
    example: 'A notice about a planned water shutdown, sent to one block.',
  },
] as const

export const AUDIENCES = [
  {
    icon: Landmark,
    title: 'Mosques & Islamic Centers',
    text: 'Manage memberships, donations, subscriptions, events, and community communications.',
  },
  {
    icon: HandHeart,
    title: 'Charitable Trusts',
    text: 'Track donations, beneficiaries, projects, and financial reports.',
  },
  {
    icon: Users,
    title: 'Welfare Associations',
    text: 'Simplify member management, collections, and community engagement.',
  },
  {
    icon: Building2,
    title: 'Residential Communities',
    text: 'Manage residents, maintenance fees, notices, and community records.',
  },
  {
    icon: GraduationCap,
    title: 'Educational Institutions',
    text: 'Manage student associations, memberships, fees, and events.',
  },
  {
    icon: HeartHandshake,
    title: 'Non-Profit Organizations',
    text: 'Improve operational efficiency and maintain transparent financial management.',
  },
] as const

export const FEATURES = [
  {
    icon: Users,
    title: 'Member management',
    text: 'One directory with groups, status and contact details. Import from a spreadsheet, add people one at a time, or share an invite link or QR code and approve who registers.',
    wide: true,
  },
  {
    icon: HandCoins,
    title: 'Dues and donations',
    text: 'Fee plans, invoices, partial payments and donations, with every correction shown as a reversal rather than a silent edit.',
  },
  {
    icon: Mail,
    title: 'Instant receipts by email',
    text: 'A receipt is created when a payment is recorded and can be emailed to the member straight away.',
  },
  {
    icon: QrCode,
    title: 'UPI QR payments',
    text: 'Each invoice has a payment page with a UPI QR code. Money goes straight to your own UPI account, and an admin confirms it.',
  },
  {
    icon: ChartColumn,
    title: 'Budget and financial reports',
    text: 'Income and expense statements, category breakdowns, defaulters and receipt registers, as CSV and, on plans that include it, PDF.',
    wide: true,
  },
  {
    icon: MessageSquareWarning,
    title: 'Complaint tracking',
    text: 'Status, priority and a target date for every complaint, with comments members can see and notes they cannot.',
  },
  {
    icon: Megaphone,
    title: 'Announcements',
    text: 'Write once and send to everyone, a group or selected members, now or on a schedule.',
  },
  {
    icon: ShieldCheck,
    title: 'Audit trail and 2FA',
    text: 'A log of who did what that nobody can edit, and two-factor sign-in for admins.',
  },
] as const

// The four values of the Amanah Connect logo, each tied to something the product actually does.
export const VALUES = [
  {
    icon: Shield,
    name: 'Trust',
    text: 'Every payment, change and message is recorded in a trail that cannot be edited.',
  },
  {
    icon: Scale,
    name: 'Integrity',
    text: 'Amounts are exact to the paisa, and a mistake is corrected with a visible reversal, never quietly overwritten.',
  },
  {
    icon: Handshake,
    name: 'Collaboration',
    text: 'Members stay informed by email, and admins can message our team from inside the app.',
  },
  {
    icon: Star,
    name: 'Excellence',
    text: 'Clear screens and checks that catch mistakes, such as refusing a payment larger than the amount due.',
  },
] as const

export const HOW_STEPS = [
  {
    icon: ClipboardCheck,
    title: 'We set up your community',
    text: 'We create your community, agree a plan with you, and invite your first admin.',
  },
  {
    icon: UserPlus,
    title: 'Add or invite members',
    text: 'Import a spreadsheet, add people one by one, or share an invite link or QR code.',
  },
  {
    icon: Rocket,
    title: 'Collect and report with confidence',
    text: 'Send invoices, record payments, and get receipts and reports without extra tools.',
  },
] as const

/*
 * Every line below is something the system does today (see docs/security.md and docs/runbook.md).
 * No certifications, audits or uptime figures are claimed, because none are published.
 * CONFIRM BEFORE LAUNCH: "daily backups" describes the nightly dump in the runbook; check the
 * schedule is actually running in production.
 */
export const SECURITY_POINTS = [
  {
    icon: Lock,
    title: 'Encrypted connections',
    text: 'Everything travels over HTTPS (TLS 1.2 or newer). Passwords are never stored, only salted one-way hashes, and two-factor secrets are stored encrypted.',
  },
  {
    icon: KeyRound,
    title: 'Two-factor authentication',
    text: 'Sign-in with an authenticator app and single-use recovery codes. It is required for our own staff and available to every community admin.',
  },
  {
    icon: UsersRound,
    title: 'Role-based access',
    text: 'Each community sees only its own data. Platform staff and community admins have separate permissions, and access to your data by our staff is logged.',
  },
  {
    icon: ScrollText,
    title: 'Audit logs',
    text: 'Sign-ins, payments, exports and changes are written to a log that cannot be edited. Each community can read its own.',
  },
  {
    icon: DatabaseBackup,
    title: 'Daily backups',
    text: 'The database is backed up every night, and restores are tested on a regular schedule.',
  },
  {
    icon: FileDown,
    title: 'Your data, on request',
    text: 'Export your community’s data whenever you want it, and have a member’s personal details erased when asked.',
  },
] as const

// Each answer describes what the product does today.
export const FAQS = [
  {
    q: 'Do members need to log in?',
    a: 'No. Only admins have accounts. Members receive invoices, receipts and announcements by email, and open a payment page from a link. There is no password for them to forget.',
  },
  {
    q: 'How do payments work?',
    a: 'Every invoice has a payment page with a UPI QR code and link for your community’s own UPI ID. The member pays in their own UPI app and the money goes straight to your account. An admin then records the payment, which creates the receipt. Amanah Connect does not hold or process the money.',
  },
  {
    q: 'Is our data safe?',
    a: 'Connections use HTTPS, passwords are stored only as one-way hashes, admins can turn on two-factor sign-in, each community sees only its own records, and changes are written to a log nobody can edit. The security section above has the details.',
  },
  {
    q: 'Can we move over from Excel?',
    a: 'Yes. You can upload spreadsheets (CSV) of members, opening balances and open invoices. The upload is checked first and shows any row with a problem, and nothing is saved until you confirm.',
  },
  {
    q: 'What if a payment is entered by mistake?',
    a: 'A payment is reversed rather than deleted. You give a reason, a reversing entry is created, and both stay in the record, so your books always show what happened.',
  },
  {
    q: 'Will it suit our kind of community?',
    a: 'It uses plain words such as members, groups and dues, and you can rename the group label (a block, a wing, a chapter). Residents’ associations, clubs, societies and trusts all fit the same way.',
  },
  {
    q: 'Who can see our community’s data?',
    a: 'The admins you invite. Our own staff can open a community’s data only to give support, and each such access is recorded in the log.',
  },
  {
    q: 'Can we take our data with us?',
    a: 'Yes. You can export your community’s data at any time, and ask for a member’s personal details to be erased.',
  },
  {
    q: 'Which language and currency does it use?',
    a: 'The app is in English today, and amounts default to Indian rupees.',
  },
  {
    q: 'What does it cost?',
    a: 'Plans depend on the size of your community. See the pricing section above, or request a demo and we will send a clear quote.',
  },
] as const

export const ABOUT = [
  'Whether you manage a mosque, charitable trust, welfare association, residential community, or non-profit organization, Amanah Connect provides the tools you need to operate efficiently while maintaining transparency and accountability.',
  'We understand the challenges faced by communities in managing memberships, subscriptions, donations, finances, events, and communication. Our mission is to provide reliable and user-friendly technology that helps organizations operate more efficiently while building trust among their members.',
  'With a strong focus on transparency, accountability, and ease of use, Amanah Connect enables communities to spend less time on administration and more time serving their members.',
] as const

/** Headings and small pieces of copy for the sections, used by the redesigned page. */
export const TRUST_LABEL = 'What you can count on'
export const ABOUT_LABEL = 'About Amanah Connect'
export const ABOUT_TAGLINE = 'Connecting Communities with Trust.'
export const WHO_HEAD = { eyebrow: 'Who we serve', title: 'Designed for Every Community' } as const
export const FEATURES_HEAD = {
  eyebrow: 'Features',
  title: 'Built for the people who keep a community running',
  intro: 'Plain screens and the checks that matter, without a training course.',
} as const
export const VALUES_HEAD = {
  eyebrow: 'Why Amanah',
  title: 'An amanah is something held in trust',
  intro: 'The name is the promise. Four values guide how Amanah Connect is built.',
} as const
export const HOW_HEAD = { eyebrow: 'How it works', title: 'Up and running in three steps' } as const
export const SECURITY_HEAD = {
  eyebrow: 'Transparency and security',
  title: 'Handling your members’ details with care',
  intro:
    'Community records include names, phone numbers and payments. Here is what protects them, stated plainly.',
  honesty:
    'We describe only what the system does today. We make no claims about certifications we do not hold.',
} as const
export const PRICING_HEAD = {
  eyebrow: 'Pricing',
  title: 'Simple plans, no surprises',
  intro: 'Choose monthly or yearly billing.',
  fallbackTitle: 'Plans sized to your community',
  fallbackText:
    'Pricing depends on how many members you have and which features you need. Tell us about your community and we will send a clear quote, with no obligation.',
} as const
export const FAQ_HEAD = {
  eyebrow: 'FAQ',
  title: 'Questions people ask first',
  intro: 'Straight answers. If yours is missing, ask us when you request a demo.',
  more: 'Something else?',
  moreLink: 'Ask us when you request a demo.',
} as const
export const DEMO_HEAD = {
  eyebrow: 'Request a demo',
  title: 'See it with your own community in mind',
  intro: 'Tell us a little about your community. We will reply by email to arrange a walk-through.',
  bullets: ['No payment details are asked for.', 'Only your name and email are required.'],
} as const
export const CONTACT_HEAD = {
  eyebrow: 'Contact us',
  title: 'Get in Touch',
  intro: 'We would love to hear from you.',
  text: 'Whether you have questions, need a demonstration, or would like to discuss your community’s requirements, our team is ready to help.',
} as const
export const FINAL_CTA = {
  title: 'Ready to run your community with more clarity?',
  text: 'Request a demo and we will show you how it would work for your members and your records.',
  button: 'Request a demo',
} as const
export const FOOTER_COPY = {
  tagline: 'Connecting communities with trust.',
  explore: 'Explore',
  legal: 'Legal',
  login: 'Login',
  privacy: 'Privacy policy',
  terms: 'Terms of service',
} as const
