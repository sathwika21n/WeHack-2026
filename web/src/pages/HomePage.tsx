import { Link } from 'react-router-dom'

export function HomePage() {
  return (
    <div className="page stack">
      <section className="hero card">
        <p className="eyebrow">Private symptom check-in</p>
        <h1>Organize your story for a specialist visit</h1>
        <p className="lede">
          Compare your experiences to anonymised patterns from people with confirmed
          endometriosis — framed as whether you may want to speak to a clinician, not as a
          diagnosis.
        </p>
        <div className="row">
          <Link to="/check-in" className="btn btn--primary">
            Start check-in
          </Link>
          <Link to="/welcome" className="btn btn--ghost">
            Short welcome tour
          </Link>
        </div>
      </section>

      <section className="grid-3">
        <article className="card">
          <h2>Structured check-in</h2>
          <p>Cycle and symptom questions generate clear notes you can share at an appointment.</p>
        </article>
        <article className="card">
          <h2>Optional similarity insight</h2>
          <p>
            A demo engine returns a low / moderate / high similarity band with matched themes —
            always with non-diagnostic language.
          </p>
        </article>
        <article className="card">
          <h2>Find care</h2>
          <p>
            Location-aware suggestions when your API has Google Places configured; otherwise
            curated fallbacks.
          </p>
        </article>
      </section>
    </div>
  )
}
