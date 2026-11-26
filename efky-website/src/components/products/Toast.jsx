import { AnimatePresence, motion } from 'framer-motion'
import { useUI } from '../../context/UIContext'

export default function ToastContainer() {
  const { toasts } = useUI()

  return (
    <div className="pp-toasts">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 16, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.92 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="pp-toast"
          >
            <span className={`pp-toast-icon ${t.type === 'success' ? 'is-success' : 'is-info'}`}>
              {t.type === 'success' ? '✓' : 'i'}
            </span>
            <span className="pp-toast-text">{t.message}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
