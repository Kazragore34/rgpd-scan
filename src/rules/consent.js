const TRACKERS = [
  { host: 'googletagmanager.com', name: 'Google Tag Manager / Analytics' },
  { host: 'google-analytics.com', name: 'Google Analytics' },
  { host: 'connect.facebook.net', name: 'Meta Pixel' },
  { host: 'static.hotjar.com', name: 'Hotjar' },
  { host: 'clarity.ms', name: 'Microsoft Clarity' },
  { host: 'analytics.tiktok.com', name: 'TikTok Pixel' },
  { host: 'snap.licdn.com', name: 'LinkedIn Insight' }
]

const GATED = /type\s*=\s*["']text\/plain|data-cookie|data-consent|data-category|data-blocked/i

const CONSENT_MANAGER =
  /(cookieyes|onetrust|iubenda|tarteaucitron|klaro|osano|axeptio|usercentrics|cookiebot|cookie-?consent|cookie-?banner|consent-?manager|preferencias de cookies|gestionar cookies|configurar cookies)/i

export default {
  id: 'analytics-consent',
  title: 'Analítica y píxeles antes del consentimiento',
  run(ctx) {
    const findings = []
    const all = ctx.all ?? ctx.html ?? ''
    const lower = all.toLowerCase()

    for (const tracker of TRACKERS) {
      if (!lower.includes(tracker.host)) continue

      const tags = [...all.matchAll(/<script\b[^>]*>/gi)]
        .map((m) => m[0])
        .filter((tag) => tag.toLowerCase().includes(tracker.host))

      const ungated = tags.filter((tag) => !GATED.test(tag))
      const hasGated = tags.some((tag) => GATED.test(tag))

      if (ungated.length > 0) {
        findings.push({
          message: `${tracker.name} se carga sin atributo de bloqueo por consentimiento`,
          evidence: ungated[0],
          severity: consentSeverity(lower),
          fix: 'No inyectes el script hasta el "sí": type="text/plain" + data-cookie-category, o carga dinámica tras aceptar.'
        })
      } else if (tags.length === 0 && !hasGated) {
        findings.push({
          message: `${tracker.name} aparece en el código pero no dentro de una etiqueta <script> verificable`,
          evidence: 'Puede cargarse desde JavaScript. Compruébalo en DevTools → Red con las cookies rechazadas.',
          severity: 'yellow',
          fix: 'Confirma que no sale ninguna petición antes de aceptar.'
        })
      }
    }

    const inline = /gtag\s*\(|dataLayer\s*\.\s*push|fbq\s*\(/i.test(all)
    const hasAnyTracker = TRACKERS.some((t) => lower.includes(t.host))
    if (inline && !hasAnyTracker) {
      findings.push({
        message: 'Se detecta código de medición en línea (gtag/dataLayer/fbq) sin script de terceros asociado',
        evidence: 'gtag()/dataLayer.push()/fbq() encontrado en el código',
        severity: consentSeverity(lower),
        fix: 'Envuelve la inicialización para que solo se ejecute tras el consentimiento.'
      })
    }

    return findings
  }
}

function consentSeverity(lower) {
  return CONSENT_MANAGER.test(lower) ? 'yellow' : 'red'
}
