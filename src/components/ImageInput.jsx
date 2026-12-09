'use client'
/* eslint-disable @next/next/no-img-element -- recipe images can come from any
   URL, and next/image would need every host listed in next.config.mjs */
import { useEffect, useState } from 'react'
import PropTypes from 'prop-types'

const MAX_BYTES = 2 * 1024 * 1024
const ACCEPTED = 'image/jpeg,image/png,image/webp,image/gif'

// Uploads go to the /api/v1/images route handler. It's the same origin, so
// the AUTH_TOKEN cookie rides along and no token handling is needed here.
async function uploadImage(file) {
  const formData = new FormData()
  formData.append('image', file)
  const res = await fetch('/api/v1/images', { method: 'POST', body: formData })
  const body = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(body.error ?? 'failed to upload image')
  return body // { url: '/api/v1/images/<id>' }
}

export function ImageInput({ idPrefix, value, onChange }) {
  const [mode, setMode] = useState(
    value?.startsWith('/api/v1/images/') ? 'upload' : 'url',
  )
  const [localPreview, setLocalPreview] = useState(null)
  const [error, setError] = useState(null)
  const [isUploading, setIsUploading] = useState(false)

  // Free the in-memory preview URL on changes or unmount.
  useEffect(() => {
    return () => {
      if (localPreview) URL.revokeObjectURL(localPreview)
    }
  }, [localPreview])

  const handleFile = async (e) => {
    const file = e.target.files?.[0]
    setError(null)
    if (!file) return
    if (file.size > MAX_BYTES) {
      setError('Please choose an image under 2 MB.')
      return
    }
    setLocalPreview(URL.createObjectURL(file))
    setIsUploading(true)
    try {
      const { url } = await uploadImage(file)
      onChange(url)
    } catch (err) {
      setError(err.message)
    } finally {
      setIsUploading(false)
    }
  }

  const previewSrc = mode === 'upload' ? localPreview ?? value : value
  const showPreview =
    mode === 'upload'
      ? Boolean(previewSrc)
      : Boolean(value?.startsWith('http://') || value?.startsWith('https://'))

  return (
    <fieldset>
      <legend>Image</legend>
      <div className='image-input__modes'>
        <label htmlFor={`${idPrefix}-image-mode-url`}>
          <input
            type='radio'
            id={`${idPrefix}-image-mode-url`}
            checked={mode === 'url'}
            onChange={() => setMode('url')}
          />{' '}
          Link to an image
        </label>
        <label htmlFor={`${idPrefix}-image-mode-upload`}>
          <input
            type='radio'
            id={`${idPrefix}-image-mode-upload`}
            checked={mode === 'upload'}
            onChange={() => setMode('upload')}
          />{' '}
          Upload a file
        </label>
      </div>

      {mode === 'url' ? (
        <div key='url'>
          <label htmlFor={`${idPrefix}-image-url`}>Image URL: </label>
          <input
            type='url'
            id={`${idPrefix}-image-url`}
            placeholder='https://...'
            value={value?.startsWith('/') ? '' : value ?? ''}
            onChange={(e) => onChange(e.target.value)}
          />
        </div>
      ) : (
        <div key='upload'>
          <label htmlFor={`${idPrefix}-image-file`}>Image file: </label>
          <input
            type='file'
            id={`${idPrefix}-image-file`}
            accept={ACCEPTED}
            onChange={handleFile}
          />
          {isUploading && <div>Uploading...</div>}
        </div>
      )}
      {error && <div className='form-error'>{error}</div>}

      {showPreview && (
        <img className='image-preview' src={previewSrc} alt='Recipe preview' />
      )}
      {value && (
        <button
          type='button'
          className='button-secondary'
          onClick={() => {
            setLocalPreview(null)
            onChange('')
          }}
        >
          Remove image
        </button>
      )}
    </fieldset>
  )
}

ImageInput.propTypes = {
  idPrefix: PropTypes.string.isRequired,
  value: PropTypes.string,
  onChange: PropTypes.func.isRequired,
}
