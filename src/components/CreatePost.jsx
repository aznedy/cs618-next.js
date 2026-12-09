import PropTypes from 'prop-types'
import { PostForm } from './PostForm.jsx'

export function CreatePost({ createPostAction }) {
  return (
    <div>
      <h2>Add a recipe</h2>
      <PostForm
        idPrefix='create'
        action={createPostAction}
        submitLabel='Create'
        pendingLabel='Creating...'
      />
    </div>
  )
}

CreatePost.propTypes = {
  createPostAction: PropTypes.func.isRequired,
}
