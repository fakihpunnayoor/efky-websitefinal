import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence, useAnimation } from 'framer-motion'
import { juices } from '../data/juices'
import { Link, useRouter } from '../lib/router'
import { useGuard } from '../lib/useGuard'
import { juiceItem } from '../lib/catalog'
import './JuiceHero.css'

const WHEEL_COOLDOWN = 900
const WHEEL_THRESHOLD = 12

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Products', to: '/products' },
  { label: 'Offer Zone', to: '#offer-zone' },
  { label: 'Support', to: '#support' },
]

const NAME_VARIANTS = {
  initial: { y: 50, opacity: 0 },
  animate: { y: 0, opacity: 1, transition: { duration: 0.6, ease: 'easeOut' } },
  exit: { y: -50, opacity: 0, transition: { duration: 0.4, ease: 'easeIn' } },
}

const BTN_VARIANTS = {
  initial: { y: 16, opacity: 0 },
  animate: { y: 0, opacity: 1, transition: { duration: 0.5, delay: 0.18, ease: 'easeOut' } },
  exit: { y: 16, opacity: 0, transition: { duration: 0.25, ease: 'easeIn' } },
}

// Add to Cart / Shop Now pair sitting under the giant flavor name.
const CTA_VARIANTS = {
  initial: { y: 24, opacity: 0 },
  animate: { y: 0, opacity: 1, transition: { duration: 0.55, delay: 0.22, ease: 'easeOut' } },
  exit: { y: 24, opacity: 0, transition: { duration: 0.25, ease: 'easeIn' } },
}

const CartIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M3 4h2.2l1.7 9.2a1.6 1.6 0 0 0 1.6 1.3h8.1a1.6 1.6 0 0 0 1.55-1.2L20 7.5H6.1"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="9.5" cy="19" r="1.4" fill="currentColor" />
    <circle cx="17" cy="19" r="1.4" fill="currentColor" />
  </svg>
)

const ArrowIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M5 12h14m-5-5 5 5-5 5"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

// The floating fruit-piece corners drift up off the top of the page and
// vanish as the can turns to the next flavor, then the new flavor's
// pieces settle back down into place.
const TINY_VARIANTS = {
  initial: { y: 60, opacity: 0 },
  animate: { y: 0, opacity: 1, transition: { duration: 0.6, ease: 'easeOut' } },
  exit: { y: '-100%', opacity: 0, transition: { duration: 0.6, ease: 'easeIn' } },
}

const JuiceHero = () => {
  const { path, navigate } = useRouter()
  const guard = useGuard() // signed out -> asks to sign in first
  const [index, setIndex] = useState(0)
  const [shownIndex, setShownIndex] = useState(0)
  const len = juices.length
  const current = juices[index]
  const shown = juices[shownIndex]
  const cooling = useRef(false)
  const canControls = useAnimation()
  const isFirstRender = useRef(true)

  const next = () => setIndex((i) => (i + 1) % len)
  const prev = () => setIndex((i) => (i - 1 + len) % len)
  const goto = (i) => setIndex(i)

  // The can pinches down to an edge-on sliver, swaps to the next flavor
  // at the midpoint, then unfolds back out — reads as the can spinning
  // around itself to reveal the next one.
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false
      return
    }
    let cancelled = false
    const run = async () => {
      await canControls.start({
        scaleX: 0.04,
        rotateY: -18,
        transition: { duration: 0.32, ease: 'easeIn' },
      })
      if (cancelled) return
      setShownIndex(index)
      await canControls.start({
        scaleX: 1,
        rotateY: 0,
        transition: { duration: 0.34, ease: 'easeOut' },
      })
    }
    run()
    return () => {
      cancelled = true
    }
  }, [index, canControls])

  useEffect(() => {
    const onWheel = (e) => {
      if (cooling.current || Math.abs(e.deltaY) < WHEEL_THRESHOLD) return
      cooling.current = true
      if (e.deltaY > 0) next()
      else prev()
      setTimeout(() => {
        cooling.current = false
      }, WHEEL_COOLDOWN)
    }
    window.addEventListener('wheel', onWheel, { passive: true })
    return () => window.removeEventListener('wheel', onWheel)
  }, [])

  useEffect(() => {
    const timer = setInterval(next, 5000)
    return () => clearInterval(timer)
  }, [])

  return (
    <motion.section
      id="home"
      className="juice-hero"
      style={{ '--accent': current.color }}
      animate={{ backgroundColor: current.color }}
      transition={{ duration: 0.7, ease: 'easeInOut' }}
    >
      <div className="juice-hero-topbar">
        <Link to="/" className="juice-hero-logo" aria-label="EFKY — home">
          <img src="/images/efky-logo.png" alt="EFKY" />
        </Link>

        <nav className="juice-hero-nav" aria-label="Main">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.label}
              to={link.to}
              className={`juice-hero-navlink${link.to === path ? ' is-active' : ''}`}
              aria-current={link.to === path ? 'page' : undefined}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="juice-hero-actions">
          <a
            href="#cart"
            onClick={(e) => {
              e.preventDefault()
              guard({ type: 'openCart' })
            }}
          >
            Cart
          </a>
          <span className="juice-hero-divider">|</span>
          <a
            href="#account"
            onClick={(e) => {
              e.preventDefault()
              guard({ type: 'openAccount' })
            }}
          >
            Account
          </a>
        </div>
      </div>

      <div className="juice-hero-tiny-stage" aria-hidden="true">
        <AnimatePresence mode="wait">
          <motion.img
            key={current.id}
            src={current.tiny}
            alt=""
            className="juice-hero-tiny"
            variants={TINY_VARIANTS}
            initial="initial"
            animate="animate"
            exit="exit"
          />
        </AnimatePresence>
      </div>

      <h1 className="juice-hero-bigtext" aria-hidden="true">
        <AnimatePresence mode="popLayout">
          <motion.span
            key={current.id}
            variants={NAME_VARIANTS}
            initial="initial"
            animate="animate"
            exit="exit"
          >
            {current.name}
          </motion.span>
        </AnimatePresence>
      </h1>

      <div className="juice-hero-cta">
        <AnimatePresence mode="popLayout">
          <motion.div
            key={current.id}
            className="juice-hero-cta-row"
            variants={CTA_VARIANTS}
            initial="initial"
            animate="animate"
            exit="exit"
          >
            <button
              type="button"
              className="juice-hero-btn juice-hero-btn--ghost"
              onClick={() => guard({ type: 'addToCart', item: juiceItem(current) })}
            >
              <CartIcon />
              <span>Add to Cart</span>
            </button>
            <button
              type="button"
              className="juice-hero-btn juice-hero-btn--solid"
              onClick={() => guard({ type: 'buyNow', item: juiceItem(current) })}
            >
              <span>Shop Now</span>
              <ArrowIcon />
            </button>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="juice-hero-can-stage">
        <motion.img
          src={shown.can}
          alt={`${shown.name} — ${shown.tag} can`}
          className="juice-hero-can"
          animate={canControls}
          initial={{ scaleX: 1, rotateY: 0 }}
        />
      </div>

      <div className="juice-hero-content">
        <div className="juice-hero-order">
          <AnimatePresence mode="popLayout">
            <motion.button
              key={current.id}
              className="juice-hero-order-btn"
              onClick={() => navigate('/products')}
              variants={BTN_VARIANTS}
              initial="initial"
              animate="animate"
              exit="exit"
            >
              EXPLORE PRODUCTS
            </motion.button>
          </AnimatePresence>
        </div>
      </div>

      <div className="juice-hero-dots">
        {juices.map((j, i) => (
          <button
            key={j.id}
            className={`juice-hero-dot${i === index ? ' is-active' : ''}`}
            aria-label={`Show ${j.name}`}
            onClick={() => goto(i)}
          />
        ))}
      </div>
    </motion.section>
  )
}

export default JuiceHero
