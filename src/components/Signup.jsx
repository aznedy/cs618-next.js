'use client'
import { useFormState } from 'react-dom'
import PropTypes from 'prop-types'

export function Signup({ signupAction }) {
  const [state, formAction] = useFormState(signupAction, {})
  return (
    <form action={formAction}>
      <h2>Sign Up</h2>
      <div className='form-row'>
        <label htmlFor='username'>Username: </label>
        <input type='text' name='username' id='username' />
      </div>
      <div className='form-row'>
        <label htmlFor='password'>Password: </label>
        <input type='password' name='password' id='password' />
      </div>
      <input type='submit' value='Sign Up' />
      {state.error ? (
        <strong className='form-error'> Error signing up: {state.error}</strong>
      ) : null}
    </form>
  )
}

Signup.propTypes = {
  signupAction: PropTypes.func.isRequired,
}
