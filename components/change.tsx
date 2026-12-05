import { RudiIcon } from 'rudiment-ui'
import { formatPct, trendOf } from '@/lib/fx'
import { ICONS } from '@/lib/icons'

/** "▲ +0.16%" in green, "▼ −0.22%" in red. The arrow is decorative; the sign carries the meaning. */
export function Change({ pct, className = '', iconSize = 8 }: { pct: number; className?: string; iconSize?: number }) {
  const trend = trendOf(pct)
  const color = trend === 'up' ? 'text-up' : trend === 'down' ? 'text-down' : 'text-muted'
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap ${color} ${className}`}>
      {trend !== 'neutral' && (
        <RudiIcon icon={ICONS.up} size={iconSize} className={trend === 'down' ? 'rotate-180' : ''} />
      )}
      {formatPct(pct)}
    </span>
  )
}
