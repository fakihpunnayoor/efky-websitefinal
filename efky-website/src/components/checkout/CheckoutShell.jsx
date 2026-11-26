import SiteNav from '../SiteNav'
import usePageChrome from '../../lib/usePageChrome'
import { IconCheck } from './icons'

const STEPS = ['Items', 'Address', 'Payment']

function Stepper({ step }) {
  return (
    <ol className="ck-steps" aria-label="Checkout progress">
      {STEPS.map((label, i) => {
        const n = i + 1
        const state = n < step ? 'is-done' : n === step ? 'is-active' : ''
        return (
          <li key={label} className={`ck-step ${state}`} aria-current={n === step ? 'step' : undefined}>
            {i > 0 && <span className={`ck-step-line ${n <= step ? 'is-done' : ''}`} />}
            <span className="ck-step-dot">{n < step ? <IconCheck size={14} /> : n}</span>
            <span className="ck-step-label">{label}</span>
          </li>
        )
      })}
    </ol>
  )
}

// Page frame shared by Selected Items, Address and Payment
export default function CheckoutShell({ title, step, children }) {
  usePageChrome(`${title} | EFKY`)
  return (
    <div className="pp">
      <SiteNav />
      <main className="ck">
        <div className="ck-dots" aria-hidden />
        <div className="ck-wrap">
          {step && <Stepper step={step} />}
          {children}
        </div>
      </main>
    </div>
  )
}
