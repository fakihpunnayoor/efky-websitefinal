import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useGuard } from '../../lib/useGuard'
import { canImage } from '../../lib/flavors'
import { flavorItem, SIZE_PRICES as SIZES } from '../../lib/catalog'
import { money } from '../../lib/config'

export default function FlavorDetailModal({ flavor, onClose }) {
  const [selectedSize, setSelectedSize] = useState(1) // default 330ml
  const guard = useGuard() // signed out -> asks to sign in first

  const handleAdd = () => {
    if (!flavor) return
    const sz = SIZES[selectedSize]
    onClose()
    guard({ type: 'addToCart', item: flavorItem(flavor, sz.size) })
  }

  // Shop Now -> straight to checkout with only this product
  const handleShopNow = () => {
    if (!flavor) return
    const sz = SIZES[selectedSize]
    onClose()
    guard({ type: 'buyNow', item: flavorItem(flavor, sz.size) })
  }

  return (
    <AnimatePresence>
      {flavor && (
        <>
          {/* backdrop */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="pp-backdrop"
            onClick={onClose}
          />

          {/* sheet — slides up on mobile, centred modal on larger screens */}
          <motion.div
            key="sheet"
            initial={{ y: '100%', opacity: 0.8 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0 }}
            transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
            className="pp-sheet"
            style={{ border: `1px solid ${flavor.accent}22` }}
          >
            {/* drag handle */}
            <div className="pp-sheet-handle" />

            {/* can image */}
            <div className="pp-sheet-hero" style={{ background: flavor.bgGradient }}>
              <div
                aria-hidden
                className="pp-sheet-glow"
                style={{
                  background: `radial-gradient(ellipse at 50% 60%, ${flavor.glowColor} 0%, transparent 65%)`,
                }}
              />
              <img src={canImage(flavor.frameFolder)} alt={flavor.name} className="pp-sheet-img" />
            </div>

            {/* content */}
            <div className="pp-sheet-body">
              <div>
                <span className="pp-sheet-label" style={{ color: flavor.accent }}>
                  {flavor.label}
                </span>
                <h3 className="pp-sheet-title">{flavor.name}</h3>
                <p className="pp-sheet-desc">{flavor.description}</p>
              </div>

              {/* size picker */}
              <div>
                <span className="pp-sheet-sizes-label">Select size</span>
                <div className="pp-sheet-sizes">
                  {SIZES.map((sz, i) => (
                    <button
                      key={sz.label}
                      onClick={() => setSelectedSize(i)}
                      className="pp-sheet-size"
                      style={{
                        borderColor: selectedSize === i ? flavor.accent : 'rgba(255,255,255,0.08)',
                        background: selectedSize === i ? flavor.accent + '18' : 'transparent',
                        color: selectedSize === i ? flavor.accent : 'rgba(255,255,255,0.45)',
                      }}
                    >
                      <span className="pp-sheet-size-name">{sz.label}</span>
                      <span className="pp-sheet-size-price">{money(sz.price)}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* add to cart  /  shop now */}
              <div className="pp-sheet-actions">
                <button
                  onClick={handleAdd}
                  className="pp-sheet-add"
                  style={{
                    background: flavor.accent,
                    color: flavor.accentDark,
                    boxShadow: `0 0 28px ${flavor.accent}44`,
                  }}
                >
                  Add to Cart — {money(SIZES[selectedSize].price)}
                </button>
                <button onClick={handleShopNow} className="pp-sheet-shop">
                  Shop Now
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
