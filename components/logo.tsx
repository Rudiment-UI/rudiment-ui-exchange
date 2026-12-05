import { RudiBrand } from 'rudiment-ui'

/** The FX_CHECKER mark: a slash on a lime tile (Figma "Logo"). */
export function LogoMark({ size = 26 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 26 26" aria-hidden="true">
      <rect width="26" height="26" rx="5" fill="#CEF739" />
      <path d="M15.6 7.5 10.4 18.5" stroke="#0A0A0A" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  )
}

export function Logo({ className = '' }: { className?: string }) {
  return (
    <RudiBrand
      name="FX_CHECKER"
      href="/"
      mark={<LogoMark />}
      className={`fx-logo text-preset-3-bold ${className}`}
    />
  )
}
