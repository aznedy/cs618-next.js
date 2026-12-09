'use client'
import { useState } from 'react'
import { useFormState } from 'react-dom'
import PropTypes from 'prop-types'
import {
  IngredientEditor,
  toIngredientRows,
  toIngredients,
} from './IngredientEditor.jsx'
import { ImageInput } from './ImageInput.jsx'
import { SubmitButton } from './SubmitButton.jsx'

// Client component: the ingredient rows and image picker need state, so this
// runs in the browser. Submitting still goes to a server action. The rows and
// image travel as hidden inputs, so the action only has to read FormData.
export function PostForm({
  idPrefix,
  action,
  initialPost = {},
  submitLabel,
  pendingLabel,
}) {
  const [state, formAction] = useFormState(action, {})
  const [title, setTitle] = useState(initialPost.title ?? '')
  const [imageUrl, setImageUrl] = useState(initialPost.imageUrl ?? '')
  const [ingredientRows, setIngredientRows] = useState(() =>
    toIngredientRows(initialPost.ingredients),
  )

  return (
    <form action={formAction}>
      <div className='form-row'>
        <label htmlFor={`${idPrefix}-title`}>Title: </label>
        <input
          type='text'
          name='title'
          id={`${idPrefix}-title`}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
      </div>
      <div className='form-row'>
        <label htmlFor={`${idPrefix}-tags`}>Tags (comma separated): </label>
        <input
          type='text'
          name='tags'
          id={`${idPrefix}-tags`}
          defaultValue={(initialPost.tags ?? []).join(', ')}
        />
      </div>
      <div className='form-row'>
        <IngredientEditor
          idPrefix={idPrefix}
          rows={ingredientRows}
          onChange={setIngredientRows}
        />
        <input
          type='hidden'
          name='ingredients'
          value={JSON.stringify(toIngredients(ingredientRows))}
        />
      </div>
      <div className='form-row'>
        <ImageInput
          idPrefix={idPrefix}
          value={imageUrl}
          onChange={setImageUrl}
        />
        <input type='hidden' name='imageUrl' value={imageUrl} />
      </div>
      <div className='form-row'>
        <label htmlFor={`${idPrefix}-contents`}>Instructions: </label>
        <textarea
          name='contents'
          id={`${idPrefix}-contents`}
          defaultValue={initialPost.contents ?? ''}
        />
      </div>
      <SubmitButton
        label={submitLabel}
        pendingLabel={pendingLabel}
        disabled={!title.trim()}
      />
      {state?.error ? <div className='form-error'>{state.error}</div> : null}
    </form>
  )
}

PostForm.propTypes = {
  idPrefix: PropTypes.string.isRequired,
  action: PropTypes.func.isRequired,
  initialPost: PropTypes.object,
  submitLabel: PropTypes.string.isRequired,
  pendingLabel: PropTypes.string.isRequired,
}
