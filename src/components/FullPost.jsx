/* eslint-disable @next/next/no-img-element -- images can come from any URL */
import PropTypes from 'prop-types'
import { User } from './User.jsx'

function formatIngredient(ingredient) {
  const amount = ingredient.quantity?.amount
  return [
    amount !== undefined && amount !== null ? String(amount) : null,
    ingredient.unit,
    ingredient.name,
  ]
    .filter(Boolean)
    .join(' ')
}

export function FullPost({
  title,
  contents,
  author,
  imageUrl,
  ingredients,
  tags,
}) {
  return (
    <article className='recipe-full'>
      {imageUrl && (
        <img className='recipe-card__image' src={imageUrl} alt={title} />
      )}
      <h3 className='recipe-card__title'>{title}</h3>
      {ingredients?.length > 0 && (
        <section>
          <h4>Ingredients</h4>
          <ul>
            {ingredients.map((ingredient, index) => (
              <li key={index}>{formatIngredient(ingredient)}</li>
            ))}
          </ul>
        </section>
      )}
      {contents && <div className='recipe-full__contents'>{contents}</div>}
      {tags?.length > 0 && (
        <p className='recipe-card__meta'>Tags: {tags.join(', ')}</p>
      )}
      {author?.username && (
        <em className='recipe-card__meta'>
          Written by <User username={author.username} />
        </em>
      )}
    </article>
  )
}

FullPost.propTypes = {
  title: PropTypes.string.isRequired,
  contents: PropTypes.string,
  author: PropTypes.shape({ username: PropTypes.string }),
  imageUrl: PropTypes.string,
  ingredients: PropTypes.arrayOf(
    PropTypes.shape({
      name: PropTypes.string.isRequired,
      quantity: PropTypes.shape({ amount: PropTypes.number }),
      unit: PropTypes.string,
    }),
  ),
  tags: PropTypes.arrayOf(PropTypes.string),
}
