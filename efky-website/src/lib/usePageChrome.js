import { useEffect } from 'react'

// Sets the browser-tab title and the dark page background for the dark (.pp) pages
export default function usePageChrome(title) {
  useEffect(() => {
    document.title = title
    document.body.classList.add('pp-body')
    return () => {
      document.title = 'EFKY'
      document.body.classList.remove('pp-body')
    }
  }, [title])
}
