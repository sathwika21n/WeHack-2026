import { useCallback, useState } from 'react'
import { fetchPlacesGynecologists, fetchProviderSuggestions } from '../api/client'
import type { ProviderSuggestion } from '../types'

function isUrl(value?: string | null) {
  return Boolean(value && value.startsWith('http'))
}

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
    <div className="page care-page stack">
      <section className="care-hero">
        <div className="care-hero__content stack tight">
          <p className="eyebrow">Nearby Care Search</p>
          <h1>Find care</h1>
          <p className="lede">
            Search nearby specialists through your FastAPI service. When Google Places is available,
            you’ll get live practices with direct map links.
          </p>
          <div className="row">
            <button
              type="button"
              className="btn btn--primary"
              disabled={loading}
              onClick={loadNearby}
            >
              Use my location
            </button>
            <button
              type="button"
              className="btn btn--ghost"
              disabled={loading}
              onClick={loadGeneral}
            >
              General suggestions
            </button>
          </div>
        </div>

        <div className="care-map card">
          <div className="care-map__topbar">
            <span className="care-map__dot" />
            <span className="care-map__dot" />
            <span className="care-map__dot" />
          </div>
          <div className="care-map__canvas">
            <div className="care-map__roads" />
            <div className="care-map__pin care-map__pin--primary">You</div>
            <div className="care-map__pin care-map__pin--teal">Care</div>
            <div className="care-map__pin care-map__pin--orange">Care</div>
            <div className="care-map__legend">
              <span>Live Places results</span>
              <strong>{items?.length ?? 0} matches</strong>
            </div>
          </div>
        </div>
      </section>

      {loading ? <p className="muted">Loading nearby practices…</p> : null}
      {error ? <p className="error">{error}</p> : null}
      {usedPlaces && items?.length ? (
        <p className="muted small">Showing live Google Places results near your location.</p>
      ) : null}

      <section className="care-results stack">
        <div className="row row--spread">
          <div className="stack tight">
            <p className="eyebrow">Results</p>
            <h2 className="section-title">Nearby practices</h2>
          </div>
          {items?.length ? <p className="muted small">{items.length} locations found</p> : null}
        </div>

        <ul className="care-results__list">
          {items?.map((p, i) => {
            const mapsUrl = isUrl(p.note) ? p.note : undefined
            return (
              <li key={`${p.name}-${i}`} className="care-result card">
                <div className="care-result__marker">{i + 1}</div>
                <div className="care-result__body stack tight">
                  <div>
                    <h3>{p.name}</h3>
                    {p.address ? <p className="care-result__address">{p.address}</p> : null}
                  </div>
                  <div className="care-result__actions">
                    {mapsUrl ? (
                      <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="care-link"
                      >
                        Open in Google Maps
                      </a>
                    ) : null}
                    {p.note && !mapsUrl ? <p className="muted small">{p.note}</p> : null}
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      </section>

      {!loading && items === null && !error ? (
        <p className="muted">Choose a search option above to load nearby suggestions.</p>
      ) : null}
    </div>
  )
}
