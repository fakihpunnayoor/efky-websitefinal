// Order IDs look like EF-7K3M9Q (no 0/O/1/I so they're easy to read out loud)
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

export function generateOrderId() {
  const bytes = new Uint8Array(6)
  crypto.getRandomValues(bytes)
  return 'EF-' + Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join('')
}

export const uuid = () =>
  crypto.randomUUID
    ? crypto.randomUUID()
    : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
        const r = (Math.random() * 16) | 0
        return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16)
      })
