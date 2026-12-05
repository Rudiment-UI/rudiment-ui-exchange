import { RudiHeading, RudiText } from 'rudiment-ui'
import { Logo } from './logo'

export function AuthHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="mb-8 flex flex-col items-center gap-3 text-center">
      <Logo className="mb-4" />
      <RudiHeading level={1} noMargin className="text-preset-2-bold uppercase text-ink">
        {title}
      </RudiHeading>
      <RudiText noMargin className="text-preset-5 text-muted">
        {subtitle}
      </RudiText>
    </div>
  )
}
