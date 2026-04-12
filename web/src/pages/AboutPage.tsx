export function AboutPage() {
  return (
    <div className="page narrow card stack">
      <h1>About</h1>
      <p>
        This app helps users turn their survey responses into a structured summary for a clinician visit. It also uses the entered health details to generate a screening-style ML prediction and guide next-step care conversations.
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
