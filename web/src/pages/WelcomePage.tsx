import { useState } from 'react'
import { Link } from 'react-router-dom'

const steps = [
  {
    title: 'Welcome',
    body: 'This tool helps you document symptoms. It does not diagnose or treat any condition.',
  },
  
  {
    title: 'Cycles',
    body: 'Rough cycle regularity and period pain context help clinicians understand your timeline.',
  },
  {
    title: 'Chronic pain level',
    body: 'Rate your overall chronic pain from 0 to 10, with 0 as no pain and 10 as severe pain.',
  },
  
  {
    title: 'Next steps',
    body: 'You will get a written summary and optional similarity insight, plus ideas for finding a gynaecologist.',
  },
  {
    title: 'Ready',
    body: 'When you are ready, continue to the full check-in questionnaire.',
  },
]

export function WelcomePage() {
  const [i, setI] = useState(0)
  const step = steps[i]
  const last = i === steps.length - 1

  return (
    <div className="page narrow stack">
        <div className="progress" aria-hidden>
          <div className="progress__bar" style={{ width: `${((i + 1) / steps.length) * 100}%` }} />
        </div>
      <article className="card stack">
        <p className="eyebrow">
          Step {i + 1} of {steps.length}
        </p>
        <h1>{step.title}</h1>
        <p className="lede">{step.body}</p>
        <div className="row row--spread">
          <button
            type="button"
            className="btn btn--ghost"
            disabled={i === 0}
            onClick={() => setI((x) => Math.max(0, x - 1))}
          >
            Back
          </button>
          {last ? (
            <Link to="/check-in" className="btn btn--primary">
              Go to check-in
            </Link>
          ) : (
            <button type="button" className="btn btn--primary" onClick={() => setI((x) => x + 1)}>
              Next
            </button>
          )}
        </div>
      </article>
    </div>
  )
}
