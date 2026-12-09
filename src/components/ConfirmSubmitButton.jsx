'use client'
import { useFormStatus } from 'react-dom'
import PropTypes from 'prop-types'

// window.confirm only exists in the browser, so this small piece is a client
// component. Cancelling the click stops the form (and its server action).
export function ConfirmSubmitButton({
  label,
  pendingLabel,
  confirmText,
  className,
}) {
  const { pending } = useFormStatus()
  return (
    <button
      type='submit'
      className={className}
      disabled={pending}
      onClick={(e) => {
        if (!window.confirm(confirmText)) e.preventDefault()
      }}
    >
      {pending ? pendingLabel : label}
    </button>
  )
}

ConfirmSubmitButton.propTypes = {
  label: PropTypes.string.isRequired,
  pendingLabel: PropTypes.string.isRequired,
  confirmText: PropTypes.string.isRequired,
  className: PropTypes.string,
}
