// Small inline SVG icons used across the checkout, order and My Orders screens
const base = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }

export const IconCheck = ({ size = 18 }) => (
  <svg {...base} width={size} height={size}><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
)
export const IconClose = ({ size = 18 }) => (
  <svg {...base} width={size} height={size}><path d="M6 6l12 12M18 6 6 18" /></svg>
)
export const IconPlus = ({ size = 22 }) => (
  <svg {...base} width={size} height={size}><path d="M12 5v14M5 12h14" /></svg>
)
export const IconPencil = ({ size = 14 }) => (
  <svg {...base} width={size} height={size}><path d="M4 20h4L19 9a2.1 2.1 0 0 0-3-3L5 17l-1 3Z" /></svg>
)
export const IconChevron = ({ size = 18 }) => (
  <svg {...base} width={size} height={size}><path d="m6 9 6 6 6-6" /></svg>
)
export const IconArrow = ({ size = 20 }) => (
  <svg {...base} width={size} height={size}><path d="M5 12h14m-6-6 6 6-6 6" /></svg>
)
export const IconBack = ({ size = 18 }) => (
  <svg {...base} width={size} height={size}><path d="M19 12H5m6-6-6 6 6 6" /></svg>
)
export const IconPin = ({ size = 20 }) => (
  <svg {...base} width={size} height={size}><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z" /><circle cx="12" cy="9.5" r="2.5" /></svg>
)
export const IconCash = ({ size = 20 }) => (
  <svg {...base} width={size} height={size}><rect x="3" y="6" width="18" height="12" rx="2.5" /><circle cx="12" cy="12" r="2.6" /><path d="M6.5 9.5v.01M17.5 14.5v.01" /></svg>
)
export const IconRefresh = ({ size = 20 }) => (
  <svg {...base} width={size} height={size}><path d="M20 11a8 8 0 1 0-2.3 5.7" /><path d="M20 4v7h-7" /></svg>
)
export const IconUpi = ({ size = 20 }) => (
  <svg {...base} width={size} height={size}><rect x="6" y="2.5" width="12" height="19" rx="2.5" /><path d="M10 18.5h4" /></svg>
)
export const IconWhatsApp = ({ size = 20 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true">
    <path d="M12.04 2a9.9 9.9 0 0 0-8.5 14.9L2 22l5.25-1.38A9.9 9.9 0 1 0 12.04 2Zm0 18.1a8.2 8.2 0 0 1-4.18-1.14l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 1 1 6.97 3.85Zm4.5-6.14c-.25-.12-1.46-.72-1.69-.8-.23-.09-.39-.12-.56.12-.17.25-.64.8-.78.96-.14.17-.29.19-.54.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.24-1.47-1.38-1.72-.15-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.12-.15.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.35-.77-1.85-.2-.48-.4-.42-.56-.42h-.48c-.17 0-.43.06-.66.31-.23.25-.87.85-.87 2.07s.89 2.4 1.01 2.57c.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.46-.6 1.67-1.18.2-.58.2-1.07.14-1.18-.06-.1-.23-.17-.48-.29Z" />
  </svg>
)
export const IconUser = ({ size = 18 }) => (
  <svg {...base} width={size} height={size}><circle cx="12" cy="8" r="3.6" /><path d="M4.5 20c.9-3.6 3.9-5.6 7.5-5.6s6.6 2 7.5 5.6" /></svg>
)
export const IconCard = ({ size = 20 }) => (
  <svg {...base} width={size} height={size}><rect x="2.5" y="5" width="19" height="14" rx="2.5" /><path d="M2.5 10h19M6.5 15h4" /></svg>
)
export const IconCalendar = ({ size = 20 }) => (
  <svg {...base} width={size} height={size}><rect x="3.5" y="5" width="17" height="15" rx="2.5" /><path d="M3.5 10h17M8 3v4M16 3v4" /></svg>
)
export const IconClock = ({ size = 20 }) => (
  <svg {...base} width={size} height={size}><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></svg>
)
export const IconTag = ({ size = 18 }) => (
  <svg {...base} width={size} height={size}><path d="M3.5 12.2V4.5a1 1 0 0 1 1-1h7.7l8.3 8.3a1.4 1.4 0 0 1 0 2L14 20.3a1.4 1.4 0 0 1-2 0L3.5 12.2Z" /><circle cx="8" cy="8" r="1.3" /></svg>
)
export const IconBox = ({ size = 18 }) => (
  <svg {...base} width={size} height={size}><path d="M12 3 4 7v10l8 4 8-4V7l-8-4Z" /><path d="m4 7 8 4 8-4M12 11v10" /></svg>
)
