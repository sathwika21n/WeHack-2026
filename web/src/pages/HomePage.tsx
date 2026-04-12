import { Link } from 'react-router-dom'

export function HomePage() {
  return (
    <div className="page stack">
      <section className="hero card">
        <p className="eyebrow">Private symptom check-in</p>
        <h1>Organize your story for a specialist visit</h1>
        <p className="lede">
          This app helps users turn their survey responses into a structured summary for a clinician visit. It also uses the entered health details to generate a screening-style ML prediction and guide next-step care conversations.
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
            The app uses the patient details entered in the survey, such as age, BMI, pain level, and related history, to run the trained model and estimate a low, moderate, or high pattern match. This is meant to support awareness and discussion with a clinician, not provide a diagnosis.
          </p>
        </article>
        <article className="card">
          <h2>Find care</h2>
          <p>
            Users can explore provider suggestions after completing the check-in and summary flow. The feature helps connect them with nearby gynecologic or reproductive care options so they can take the next step more easily.
          </p>
        </article>
      </section>
    </div>
  )
}
