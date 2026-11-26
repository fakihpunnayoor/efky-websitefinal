import { useState } from 'react'
import useLenis from '../lib/useLenis'
import Preloader from '../components/Preloader'
import JuiceHero from '../components/JuiceHero'

// the preloader only plays when the site is first opened on the home page,
// not every time you come back to it from another page
let preloaderDone = window.location.pathname !== '/'

export default function Home() {
  useLenis()
  const [loading, setLoading] = useState(!preloaderDone)

  const handleDone = () => {
    preloaderDone = true
    setLoading(false)
  }

  return (
    <>
      {loading && <Preloader onDone={handleDone} />}
      <JuiceHero />
    </>
  )
}
