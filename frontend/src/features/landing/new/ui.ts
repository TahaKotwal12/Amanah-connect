/** Button looks for the redesigned page. Colours come from the theme tokens only. */
const base =
  'nl-press inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded px-5 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nl-accent focus-visible:ring-offset-2 focus-visible:ring-offset-nl-bg'

export const nlButton = {
  primary: `${base} bg-nl-cta text-nl-on-cta hover:opacity-90`,
  secondary: `${base} border border-nl-input text-nl-text hover:bg-nl-sunken`,
  onTeal: `${base} bg-nl-accent text-[#04181C] hover:opacity-90`,
  onTealOutline: `${base} border border-nl-on-teal-muted text-nl-on-teal hover:bg-white/10`,
} as const

/** The shared Button, recoloured for the page (passed as its className). */
export const nlFormButton = 'bg-nl-cta text-nl-on-cta hover:bg-nl-cta hover:opacity-90'
