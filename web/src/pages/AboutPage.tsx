export function AboutPage() {
  return (
    <div className="page narrow card stack">
      <h1>About</h1>
      <p>
        Endometriosis Analyser is a hackathon-style web client for a FastAPI backend. It helps
        users document symptoms and optionally view a similarity band against anonymised reference
        patterns — always framed as a reason you might want to speak to a specialist, not as a
        diagnosis.
      </p>
      <h2>Medical disclaimer</h2>
      <p>
        This application is not a medical device. It does not diagnose, treat, or prevent any
        disease. For emergencies, contact local emergency services.
      </p>
      <h2>Privacy</h2>
      <p>
        Data is sent to the API you configure via <code>VITE_API_URL</code>. Use HTTPS, minimise
        retention, and obtain appropriate legal review before production use.
      </p>
    </div>
  )
}
