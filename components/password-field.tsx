'use client'

import { useState } from 'react'
import { RudiIcon, RudiInput, type RudiInputProps } from 'rudiment-ui'
import { ICONS } from '@/lib/icons'

type Props = Omit<RudiInputProps, 'type'> & { labelAction?: React.ReactNode }

/**
 * RudiInput with the design's show/hide toggle inside the field. RudiInput has no
 * slot for a trailing button, so the toggle is overlaid on the input (see docs/custom-ui.md).
 */
export function PasswordField({ labelAction, className = '', ...props }: Props) {
  const [visible, setVisible] = useState(false)
  return (
    <div className={`fx-password relative ${className}`}>
      {labelAction && <div className="absolute top-0 right-0 z-10">{labelAction}</div>}
      <RudiInput {...props} type={visible ? 'text' : 'password'} />
      <button
        type="button"
        className="fx-password__toggle"
        aria-label={visible ? 'Hide password' : 'Show password'}
        aria-pressed={visible}
        onClick={() => setVisible((v) => !v)}
      >
        <RudiIcon icon={visible ? ICONS.eyeOff : ICONS.eye} size={20} />
      </button>
    </div>
  )
}
