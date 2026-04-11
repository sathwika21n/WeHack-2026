import { useCallback, useState } from 'react'
import { fetchPlacesGynecologists, fetchProviderSuggestions } from '../api/client'
import type { ProviderSuggestion } from '../types'

export function CarePage() {
  const [items, setItems] = useState<ProviderSuggestion[] | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [usedPlaces, setUsedPlaces] = useState(false)

  const loadGeneral = useCallback(async () => {
    setLoading(true)
    setError(null)
    setUsedPlaces(false)
    try {
      const list = await fetchProviderSuggestions()
      setItems(list)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load')
      setItems(null)
    } finally {
      setLoading(false)
    }
  }, [])

  const loadNearby = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
        if (!navigator.geolocation) {
          reject(new Error('Geolocation not supported'))
          return
        }
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: false,
          timeout: 12_000,
        })
      })
      const lat = pos.coords.latitude
      const lng = pos.coords.longitude
      let list: ProviderSuggestion[]
      try {
        list = await fetchPlacesGynecologists(lat, lng)
        setUsedPlaces(true)
      } catch {
        list = await fetchProviderSuggestions(lat, lng)
        setUsedPlaces(false)
      }
      setItems(list)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Location or API failed')
      setItems(null)
    } finally {
      setLoading(false)
    }
  }, [])

  return (
    <div className="page stack">
      <header className="stack tight">
        <h1>Find care</h1>
        <p className="lede muted">
          Results come from your FastAPI service: Google Places when configured, otherwise mock
          suggestions. Always verify credentials and insurance.
        </p>
      </header>

      <div className="row">
        <button type="button" className="btn btn--primary" disabled={loading} onClick={loadNearby}>
          Use my location
        </button>
        <button type="button" className="btn btn--ghost" disabled={loading} onClick={loadGeneral}>
          General suggestions
        </button>
      </div>

      {loading ? <p className="muted">Loading…</p> : null}
      {error ? <p className="error">{error}</p> : null}
      {usedPlaces && items?.length ? (
        <p className="muted small">Nearby search via Places API (if key configured).</p>
      ) : null}

      <ul className="list-cards">
        {items?.map((p, i) => (
          <li key={`${p.name}-${i}`} className="card">
            <h2>{p.name}</h2>
            {p.address ? (
              <p>
                {p.address.startsWith('http') ? (
                  <a href={p.address} target="_blank" rel="noreferrer">
                    {p.address}
                  </a>
                ) : (
                  p.address
                )}
              </p>
            ) : null}
            {p.note ? <p className="muted small">{p.note}</p> : null}
          </li>
        ))}
      </ul>

      {!loading && items === null && !error ? (
        <p className="muted">Choose a button above to load suggestions from the API.</p>
      ) : null}
    </div>
  )
}
