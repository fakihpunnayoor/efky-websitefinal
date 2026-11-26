export const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat', 'Haryana',
  'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur',
  'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana',
  'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Andaman and Nicobar Islands', 'Chandigarh',
  'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Jammu and Kashmir', 'Ladakh', 'Lakshadweep', 'Puducherry',
]

export const EMPTY_ADDRESS = {
  name: '',
  phone: '',
  house: '',
  area: '',
  pincode: '',
  city: '',
  state: '',
  landmark: '',
}

// "+91 98765 43210", "919876543210" and "9876543210" all become "9876543210".
// (A 91 at the start of a plain 10-digit number is NOT a country code, so it is kept.)
export function cleanPhone(p) {
  const d = String(p).replace(/[\s-]/g, '')
  if (/^\+91\d{10}$/.test(d)) return d.slice(3)
  if (/^91\d{10}$/.test(d)) return d.slice(2)
  return d
}

// returns { field: 'message' } — empty object means valid
export function validateAddress(a) {
  const e = {}
  if (!a.name.trim()) e.name = 'Enter the full name'
  if (!/^\d{10}$/.test(cleanPhone(a.phone))) e.phone = 'Enter a valid 10-digit phone number'
  if (!a.house.trim()) e.house = 'Enter the house no. / building name'
  if (!a.area.trim()) e.area = 'Enter the area / road name'
  if (!/^\d{6}$/.test(a.pincode.trim())) e.pincode = 'Enter a 6-digit pincode'
  if (!a.city.trim()) e.city = 'Enter the city'
  if (!a.state.trim()) e.state = 'Enter the state'
  return e
}

export const normalizeAddress = (a) => ({
  ...a,
  name: a.name.trim(),
  phone: cleanPhone(a.phone),
  house: a.house.trim(),
  area: a.area.trim(),
  pincode: a.pincode.trim(),
  city: a.city.trim(),
  state: a.state.trim(),
  landmark: a.landmark.trim(),
})

// Valid enough to deliver to? (same rules as the address form)
export function isValidAddress(a) {
  if (!a) return false
  const full = { ...EMPTY_ADDRESS, ...a }
  Object.keys(full).forEach((k) => {
    if (typeof full[k] !== 'string') full[k] = full[k] == null ? '' : String(full[k])
  })
  return Object.keys(validateAddress(full)).length === 0
}

// one readable line, saved in the orders table so you can read it at a glance
export const addressText = (a) =>
  a
    ? `${a.house}, ${a.area}, ${a.city}, ${a.state} - ${a.pincode}${a.landmark ? `, Landmark: ${a.landmark}` : ''}`
    : ''
