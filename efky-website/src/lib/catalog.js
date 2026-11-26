import { canImage } from './flavors'

// Unique 5-character Product IDs. They are shown under every product in the cart,
// on the Selected Items page, and are saved with every order.
export const PRODUCT_IDS = {
  // Products page
  green: 'G7K2A', // Guaraná Zero
  blue: 'B3X9M', // Blue Citrus
  red: 'S5R4T', // Strawberry
  purple: 'P8W1D', // Grape
  mixed: 'T2N6Z', // Tutti Frutti
  // Home page
  pear: 'PR4L9',
  'passion-fruit': 'EX8Q3',
  pineapple: 'TR2V7',
  blueberry: 'BL6H5',
  dragonfruit: 'DF9C1',
}

export const SIZE_PRICES = [
  { size: 250, label: '250 ml', price: 1.49 },
  { size: 330, label: '330 ml', price: 1.99 },
  { size: 500, label: '500 ml', price: 2.49 },
]

// Cart / checkout line item for a Products-page flavor
export function flavorItem(flavor, size = 330) {
  const sz = SIZE_PRICES.find((s) => s.size === size) ?? SIZE_PRICES[1]
  return {
    id: `${flavor.frameFolder}-${sz.size}`,
    flavorId: flavor.frameFolder,
    productId: PRODUCT_IDS[flavor.frameFolder],
    name: flavor.name,
    size: sz.size,
    qty: 1,
    price: sz.price,
    mrp: sz.price,
    accent: flavor.accent,
    bg: flavor.bgGradient,
    image: canImage(flavor.frameFolder),
  }
}

// Cart / checkout line item for a Home-page juice
export function juiceItem(juice) {
  return {
    id: `${juice.id}-330`,
    flavorId: juice.id,
    productId: PRODUCT_IDS[juice.id],
    name: `${juice.tag} Cider`,
    size: 330,
    qty: 1,
    price: 1.99,
    mrp: 1.99,
    accent: '#ffffff',
    bg: `linear-gradient(135deg, ${juice.color} 0%, ${juice.color}cc 100%)`,
    image: juice.can,
  }
}
