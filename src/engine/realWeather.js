// The weather where the visitor is, from the browser's location and the free Open-Meteo service.
// Only the position, rounded to about 10 km, is sent (to api.open-meteo.com). Nothing is stored except the
// resulting word ("rain", "clear"...) for this browser session. If the visitor says no, or anything fails,
// the palace falls back to the simulated weather of engine/weather.js.
const KEY = 'rajLocalWx'
const DENIED = 'rajGeoDenied'
const FRESH = 30 * 60 * 1000

// WMO weather codes -> the skies we have pictures for
export function skyOfCode(code) {
  if (code === 0 || code === 1) return 'clear'
  if (code === 2) return 'partly'
  if (code === 3) return 'overcast'
  if (code === 45 || code === 48) return 'fog'
  if (code === 65 || code === 82 || code === 67 || code === 57) return 'monsoon'
  if (code >= 95) return 'storm'
  if ((code >= 51 && code <= 66) || (code >= 80 && code <= 81)) return 'rain'
  if (code >= 71) return 'overcast' // snow and snow showers: no picture for them
  return null
}

export function cachedLocalWeather() {
  try {
    const v = JSON.parse(sessionStorage.getItem(KEY) || 'null')
    if (v && Date.now() - v.at < FRESH) return v.id
  } catch {
    /* no storage */
  }
  return null
}

// forget an earlier "no" (and the last answer) so the next request asks the browser again
export function resetLocalWeather() {
  try {
    sessionStorage.removeItem(DENIED)
    sessionStorage.removeItem(KEY)
  } catch {
    /* no storage */
  }
}

export function requestLocalWeather() {
  const cached = cachedLocalWeather()
  if (cached) return Promise.resolve(cached)
  try {
    if (sessionStorage.getItem(DENIED)) return Promise.resolve(null)
  } catch {
    /* no storage */
  }
  if (!('geolocation' in navigator)) return Promise.resolve(null)
  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const lat = pos.coords.latitude.toFixed(1)
          const lon = pos.coords.longitude.toFixed(1)
          const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=weather_code&timezone=auto`)
          const j = await res.json()
          const id = skyOfCode(j?.current?.weather_code)
          if (id) {
            try {
              sessionStorage.setItem(KEY, JSON.stringify({ id, at: Date.now() }))
            } catch {
              /* no storage */
            }
          }
          resolve(id)
        } catch {
          resolve(null)
        }
      },
      (err) => {
        if (err && err.code === 1) {
          try {
            sessionStorage.setItem(DENIED, '1')
          } catch {
            /* no storage */
          }
        }
        resolve(null)
      },
      { timeout: 10000, maximumAge: 30 * 60 * 1000 },
    )
  })
}
