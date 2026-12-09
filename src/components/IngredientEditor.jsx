'use client'
import PropTypes from 'prop-types'

// Row keys are counted per form (0, 1, 2...) instead of from a module-level
// counter. The server render and the browser render then produce the same
// ids, which avoids a hydration mismatch.
function nextKey(rows) {
  return rows.length === 0 ? 0 : Math.max(...rows.map((row) => row.key)) + 1
}

// Database shape -> form rows (always at least one empty row)
export function toIngredientRows(ingredients = []) {
  const rows = (ingredients ?? []).map((ingredient, index) => ({
    key: index,
    name: ingredient.name ?? '',
    amount: ingredient.quantity?.amount?.toString() ?? '',
    unit: ingredient.unit ?? '',
  }))
  return rows.length > 0 ? rows : [{ key: 0, name: '', amount: '', unit: '' }]
}

// Form rows -> database shape. Blank rows are dropped.
export function toIngredients(rows) {
  return rows
    .filter((row) => row.name.trim() !== '')
    .map((row) => ({
      name: row.name.trim(),
      quantity: { amount: row.amount === '' ? undefined : Number(row.amount) },
      unit: row.unit.trim() === '' ? null : row.unit.trim(),
    }))
}

export function IngredientEditor({ idPrefix, rows, onChange }) {
  const updateRow = (key, field, value) =>
    onChange(
      rows.map((row) => (row.key === key ? { ...row, [field]: value } : row)),
    )
  const removeRow = (key) => onChange(rows.filter((row) => row.key !== key))
  const addRow = () =>
    onChange([...rows, { key: nextKey(rows), name: '', amount: '', unit: '' }])

  return (
    <fieldset>
      <legend>Ingredients</legend>
      {rows.map((row, index) => (
        <div className='ingredient-row' key={row.key}>
          <label htmlFor={`${idPrefix}-ingredient-${row.key}-name`}>
            Ingredient {index + 1}
            <input
              type='text'
              id={`${idPrefix}-ingredient-${row.key}-name`}
              value={row.name}
              onChange={(e) => updateRow(row.key, 'name', e.target.value)}
            />
          </label>
          <label htmlFor={`${idPrefix}-ingredient-${row.key}-amount`}>
            Amount
            <input
              type='number'
              min='0'
              step='any'
              id={`${idPrefix}-ingredient-${row.key}-amount`}
              value={row.amount}
              onChange={(e) => updateRow(row.key, 'amount', e.target.value)}
            />
          </label>
          <label htmlFor={`${idPrefix}-ingredient-${row.key}-unit`}>
            Unit
            <input
              type='text'
              id={`${idPrefix}-ingredient-${row.key}-unit`}
              value={row.unit}
              onChange={(e) => updateRow(row.key, 'unit', e.target.value)}
            />
          </label>
          <button
            type='button'
            className='button-secondary'
            onClick={() => removeRow(row.key)}
          >
            Remove
          </button>
        </div>
      ))}
      <button type='button' className='button-secondary' onClick={addRow}>
        Add ingredient
      </button>
    </fieldset>
  )
}

IngredientEditor.propTypes = {
  idPrefix: PropTypes.string.isRequired,
  rows: PropTypes.arrayOf(
    PropTypes.shape({
      key: PropTypes.number.isRequired,
      name: PropTypes.string.isRequired,
      amount: PropTypes.string.isRequired,
      unit: PropTypes.string.isRequired,
    }),
  ).isRequired,
  onChange: PropTypes.func.isRequired,
}
