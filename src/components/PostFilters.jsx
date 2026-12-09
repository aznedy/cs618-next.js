'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import PropTypes from 'prop-types'

const SORT_FIELDS = [
  { value: 'createdAt', label: 'Newest (created)' },
  { value: 'updatedAt', label: 'Recently updated' },
  { value: 'likeCount', label: 'Popularity (likes)' },
  { value: 'title', label: 'Title' },
]

// Client component that only changes the URL. The server component page
// reads the new searchParams and renders the filtered list.
export function PostFilters({ author, tag, sortBy, sortOrder, myUsername }) {
  const router = useRouter()
  const [authorInput, setAuthorInput] = useState(author)
  const [tagInput, setTagInput] = useState(tag)

  function go(changes) {
    const next = { author, tag, sortBy, sortOrder, ...changes }
    const params = new URLSearchParams()
    if (next.author) params.set('author', next.author)
    if (next.tag) params.set('tag', next.tag)
    if (next.sortBy !== 'createdAt') params.set('sortBy', next.sortBy)
    if (next.sortOrder !== 'descending') params.set('sortOrder', next.sortOrder)
    const query = params.toString()
    router.push(query ? `/?${query}` : '/')
  }

  return (
    <form
      className='post-filters'
      onSubmit={(e) => {
        e.preventDefault()
        go({ author: authorInput.trim(), tag: tagInput.trim() })
      }}
    >
      <div>
        Filter by: <label htmlFor='filter-author'>author: </label>
        <input
          type='text'
          id='filter-author'
          value={authorInput}
          onChange={(e) => setAuthorInput(e.target.value)}
        />{' '}
        <label htmlFor='filter-tag'>tag: </label>
        <input
          type='text'
          id='filter-tag'
          value={tagInput}
          onChange={(e) => setTagInput(e.target.value)}
        />{' '}
        <button type='submit'>Filter</button>
      </div>
      {myUsername && (
        <p>
          <button
            type='button'
            className='button-secondary'
            onClick={() => {
              const nextAuthor = author === myUsername ? '' : myUsername
              setAuthorInput(nextAuthor)
              go({ author: nextAuthor })
            }}
          >
            {author === myUsername ? 'Show all recipes' : 'Show my recipes'}
          </button>
        </p>
      )}
      <div>
        <label htmlFor='sortBy'>Sort By: </label>
        <select
          id='sortBy'
          value={sortBy}
          onChange={(e) => go({ sortBy: e.target.value })}
        >
          {SORT_FIELDS.map((field) => (
            <option key={field.value} value={field.value}>
              {field.label}
            </option>
          ))}
        </select>
        {' / '}
        <label htmlFor='sortOrder'>Sort Order: </label>
        <select
          id='sortOrder'
          value={sortOrder}
          onChange={(e) => go({ sortOrder: e.target.value })}
        >
          <option value='ascending'>ascending</option>
          <option value='descending'>descending</option>
        </select>
      </div>
    </form>
  )
}

PostFilters.propTypes = {
  author: PropTypes.string.isRequired,
  tag: PropTypes.string.isRequired,
  sortBy: PropTypes.string.isRequired,
  sortOrder: PropTypes.string.isRequired,
  myUsername: PropTypes.string,
}
