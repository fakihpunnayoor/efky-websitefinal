import { useState } from 'react'
import { EMPTY_ADDRESS, INDIAN_STATES, normalizeAddress, validateAddress } from '../../lib/address'
import { IconCheck, IconClose } from './icons'

const FIELDS = [
  { key: 'name', label: 'Name', placeholder: 'Full name', autoComplete: 'name', full: false },
  { key: 'phone', label: 'Phone number', placeholder: '10-digit mobile number', autoComplete: 'tel', inputMode: 'tel', full: false },
  { key: 'house', label: 'House no. / Building name', placeholder: 'e.g. 12-3/4, Sunrise Apartments', autoComplete: 'address-line1', full: true },
  { key: 'area', label: 'Area / Road name', placeholder: 'e.g. Road No. 5, Banjara Hills', autoComplete: 'address-line2', full: true },
  { key: 'pincode', label: 'Pincode', placeholder: '6-digit pincode', autoComplete: 'postal-code', inputMode: 'numeric', maxLength: 6, full: false },
  { key: 'city', label: 'City', placeholder: 'City', autoComplete: 'address-level2', full: false },
  { key: 'state', label: 'State', placeholder: 'Select or type state', autoComplete: 'address-level1', list: 'adr-states', full: false },
  { key: 'landmark', label: 'Landmark', placeholder: 'Optional — e.g. near City Mall', autoComplete: 'off', full: false },
]

export default function AddressForm({ initial, onCancel, onSave, compact = false }) {
  const [form, setForm] = useState({ ...EMPTY_ADDRESS, ...initial })
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const editing = Boolean(initial?.id)

  const set = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }))
    if (errors[key]) setErrors((x) => ({ ...x, [key]: undefined }))
  }

  const submit = async (e) => {
    e.preventDefault()
    const found = validateAddress(form)
    setErrors(found)
    if (Object.keys(found).length) return
    setSaving(true)
    setSaveError('')
    try {
      await onSave(normalizeAddress(form))
    } catch (err) {
      setSaveError(err.message || 'Could not save the address. Please try again.')
      setSaving(false)
    }
  }

  return (
    <form className={`adr-form${compact ? ' adr-form--compact' : ''}`} onSubmit={submit} noValidate>
      <h2 className="adr-form-title">{editing ? 'Edit address' : 'New address'}</h2>
      <p className="adr-section">Contact details</p>

      <div className="adr-grid">
        {FIELDS.map((f) => (
          <label key={f.key} className={`adr-field${f.full ? ' adr-field--full' : ''}`}>
            <span className="adr-label">{f.label}</span>
            <input
              className={`adr-input${errors[f.key] ? ' is-error' : ''}`}
              value={form[f.key]}
              onChange={set(f.key)}
              placeholder={f.placeholder}
              autoComplete={f.autoComplete}
              inputMode={f.inputMode}
              maxLength={f.maxLength}
              list={f.list}
              aria-invalid={errors[f.key] ? 'true' : undefined}
            />
            {errors[f.key] && <span className="adr-error">{errors[f.key]}</span>}
          </label>
        ))}
      </div>
      <datalist id="adr-states">
        {INDIAN_STATES.map((s) => (
          <option key={s} value={s} />
        ))}
      </datalist>

      {saveError && <p className="adr-error adr-error--block">{saveError}</p>}

      <div className="adr-actions">
        <button type="button" className="adr-btn adr-btn--cancel" onClick={onCancel} aria-label="Cancel">
          <IconClose size={16} />
          Cancel
        </button>
        <button type="submit" className="adr-btn adr-btn--save" disabled={saving} aria-label="Save address">
          <IconCheck size={16} />
          {saving ? 'Saving…' : 'Save'}
        </button>
      </div>
    </form>
  )
}
