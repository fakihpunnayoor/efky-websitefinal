// Same flavor data as the Flavors design. Add / edit flavors here.
export const FLAVORS = [
  {
    id: 'green',
    name: 'Guaraná Zero',
    label: 'Guaraná',
    description:
      'A bold Amazonian guaraná kick with juicy fruit taste — full flavor, zero sugar, zero compromise.',
    frameFolder: 'green',
    bgGradient: 'linear-gradient(135deg, #004D2A 0%, #006B3C 35%, #007A43 60%, #00351D 100%)',
    glowColor: 'rgba(0,166,90,0.65)',
    accent: '#B7E11D',
    accentDark: '#004D2A',
  },
  {
    id: 'blue',
    name: 'Blue Citrus',
    label: 'Blue Citrus',
    description:
      'Ice-cold citrus meets electric blue energy — crisp, fizzy, and absolutely zero sugar.',
    frameFolder: 'blue',
    bgGradient: 'linear-gradient(135deg, #001A4D 0%, #002B7A 35%, #003399 60%, #001035 100%)',
    glowColor: 'rgba(30,100,255,0.60)',
    accent: '#4DD8FF',
    accentDark: '#001A4D',
  },
  {
    id: 'red',
    name: 'Strawberry',
    label: 'Strawberry',
    description:
      'Sun-ripened strawberry sweetness with an irresistible tang — big fruit taste, zero sugar.',
    frameFolder: 'red',
    bgGradient: 'linear-gradient(135deg, #4D0010 0%, #7A001A 35%, #99001F 60%, #35000B 100%)',
    glowColor: 'rgba(229,57,53,0.60)',
    accent: '#FF4D6D',
    accentDark: '#4D0010',
  },
  {
    id: 'purple',
    name: 'Grape',
    label: 'Grape',
    description:
      'Deep, dark grape burst — lush and bold with the full Fanta Grape experience, zero sugar.',
    frameFolder: 'purple',
    bgGradient: 'linear-gradient(135deg, #1A0040 0%, #2D006B 35%, #380080 60%, #100030 100%)',
    glowColor: 'rgba(138,43,226,0.60)',
    accent: '#C77DFF',
    accentDark: '#1A0040',
  },
  {
    id: 'mixed',
    name: 'Tutti Frutti',
    label: 'Tutti Frutti',
    description:
      'Every exotic fruit in one can — Tutti Frutti explosion with bold colour, zero sugar, limited edition.',
    frameFolder: 'mixed',
    bgGradient: 'linear-gradient(135deg, #003A1C 0%, #005228 35%, #006632 60%, #002513 100%)',
    glowColor: 'rgba(0,160,70,0.65)',
    accent: '#FFB347',
    accentDark: '#003A1C',
  },
]

// Which video frame is the "front-facing" can picture for each flavor
const FRONT_FRAME = { green: 22, blue: 0, red: 5, purple: 0, mixed: 0 }

export const canImage = (folder) =>
  `/can-frames/${folder}/frame_${String(FRONT_FRAME[folder] ?? 0).padStart(3, '0')}.webp`
