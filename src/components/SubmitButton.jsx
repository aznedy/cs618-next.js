'use client'
import { useFormStatus } from 'react-dom'
import PropTypes from 'prop-types'

// useFormStatus reads the pending state of the <form> this button sits in,
// so any form with a server action gets a "Saving..." button for free.
export function SubmitButton({ label, pendingLabel, disabled, className }) {
  const { pending } = useFormStatus()
  return (
    <button type='submit' className={className} disabled={disabled || pending}>
      {pending ? pendingLabel ?? label : label}
    </button>
  )
}

SubmitButton.propTypes = {
  label: PropTypes.string.isRequired,
  pendingLabel: PropTypes.string,
  disabled: PropTypes.bool,
  className: PropTypes.string,
}
