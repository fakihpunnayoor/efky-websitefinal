import { useRef, useState } from 'react'
import { motion, useInView } from 'framer-motion'
import { FLAVORS, canImage } from '../../lib/flavors'
import { flavorItem } from '../../lib/catalog'
import { useGuard } from '../../lib/useGuard'
import FlavorDetailModal from './FlavorDetailModal'

const SIZES = ['250 ml', '330 ml', '500 ml']

// How many product cards the page shows. The 5 flavors repeat to fill it.
// Cards are laid out 5 per row on desktop, so use a multiple of 5 (15, 20, 25, 30 ...).
const TOTAL_PRODUCTS = 20
const PRODUCTS = Array.from({ length: TOTAL_PRODUCTS }, (_, i) => FLAVORS[i % FLAVORS.length])

const EASE = [0.16, 1, 0.3, 1]

function ProductCard({ flavor, index, onExplore, onAdd }) {
  // every card reveals itself when it scrolls into view (same animation as the design)
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-10%' })

  return (
    <motion.article
      ref={ref}
      initial={{ opacity: 0, y: 52 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.65, ease: EASE, delay: (index % 5) * 0.08 }}
      whileHover={{ y: -6 }}
      className="pp-card"
      style={{ background: flavor.bgGradient }}
    >
      {/* hover glow */}
      <div
        aria-hidden
        className="pp-card-glow"
        style={{ background: `radial-gradient(ellipse at 50% 40%, ${flavor.glowColor} 0%, transparent 70%)` }}
      />

      {/* can image — clickable to explore */}
      <button onClick={() => onExplore(flavor)} className="pp-can-btn" aria-label={`Explore ${flavor.name}`}>
        <img src={canImage(flavor.frameFolder)} alt={flavor.name} className="pp-can-img" />
      </button>

      {/* info */}
      <div className="pp-info">
        <div>
          <span className="pp-label" style={{ color: flavor.accent }}>
            {flavor.label}
          </span>
          <p className="pp-desc">{flavor.description}</p>
        </div>

        {/* sizes */}
        <div className="pp-sizes">
          {SIZES.map((size) => (
            <span
              key={size}
              className="pp-size"
              style={{
                background: flavor.accent + '1a',
                color: flavor.accent,
                border: `1px solid ${flavor.accent}33`,
              }}
            >
              {size}
            </span>
          ))}
        </div>

        <div className="pp-divider" style={{ background: flavor.accent + '22' }} />

        {/* explore + add to cart */}
        <div className="pp-actions">
          <button onClick={() => onExplore(flavor)} className="pp-explore">
            Explore
          </button>
          <button
            onClick={() => onAdd(flavor)}
            className="pp-add"
            style={{ background: flavor.accent, color: flavor.accentDark }}
          >
            Add to Cart
          </button>
        </div>
      </div>
    </motion.article>
  )
}

export default function FlavorsSection() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-10%' })
  const guard = useGuard() // signed out -> asks to sign in, then adds
  const [detailFlavor, setDetailFlavor] = useState(null)

  const handleAddToCart = (flavor) => {
    guard({ type: 'addToCart', item: flavorItem(flavor, 330) })
  }

  return (
    <>
      <section id="products" ref={ref} className="pp-section">
        {/* subtle dot grid */}
        <div aria-hidden className="pp-dots" />

        <div className="pp-container">
          {/* heading */}
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.7, ease: EASE }}
            className="pp-heading"
          >
            <span className="pp-eyebrow">Full Lineup</span>
            <h2 className="pp-title">
              Five Flavors. <span className="pp-title-dim">Zero Sugar.</span>
            </h2>
          </motion.div>

          {/* cards */}
          <div className="pp-grid">
            {PRODUCTS.map((flavor, i) => (
              <ProductCard
                key={`${flavor.id}-${i}`}
                flavor={flavor}
                index={i}
                onExplore={setDetailFlavor}
                onAdd={handleAddToCart}
              />
            ))}
          </div>
        </div>
      </section>

      <FlavorDetailModal flavor={detailFlavor} onClose={() => setDetailFlavor(null)} />
    </>
  )
}
