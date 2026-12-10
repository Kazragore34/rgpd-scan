const IFRAME = /<iframe\b[^>]*>/gi
const HTML_FILE = /\.html?$/i

// El atributo de bloqueo es la señal de que el iframe solo se carga tras el consentimiento.
const GATED = /type\s*=\s*["']text\/plain|data-cookie|data-consent|data-category|data-blocked/i

// youtube-nocookie no coloca cookies de seguimiento antes de la interacción:
// sigue siendo un recurso de terceros, pero menos grave (amarillo).
const PROVIDERS = [
  { host: 'youtube.com', name: 'YouTube' },
  { host: 'youtube-nocookie.com', name: 'YouTube (nocookie reembebido)', severity: 'yellow' },
  { host: 'vimeo.com', name: 'Vimeo' },
  { host: 'google.com/maps', name: 'Google Maps' },
  { host: 'maps.google.', name: 'Google Maps' },
  { host: 'calendly.com', name: 'Calendly' },
  { host: 'facebook.com/plugins', name: 'Facebook' },
  { host: 'platform.twitter.com', name: 'X (Twitter)' },
  { host: 'tiktok.com/embed', name: 'TikTok' }
]

const CONSENT_MANAGER =
  /(cookieyes|onetrust|iubenda|tarteaucitron|klaro|osano|axeptio|usercentrics|cookiebot|cookie-?consent|cookie-?banner|consent-?manager|preferencias de cookies|gestionar cookies|configurar cookies)/i

function attr(tag, name) {
  const m = tag.match(new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'>]+))`, 'i'))
  return m ? (m[1] ?? m[2] ?? m[3]) : null
}

function lineOf(content, index) {
  return content.slice(0, index).split('\n').length
}

export default {
  id: 'third-party-iframes',
  title: 'Iframes de terceros antes del consentimiento',
  run(ctx) {
    const findings = []
    const files = ctx.url
      ? [{ path: 'index.html', content: ctx.html ?? '' }]
      : ctx.files.filter((f) => HTML_FILE.test(f.path))
    const all = ctx.all ?? ctx.html ?? ''
    const hasConsentManager = CONSENT_MANAGER.test(all.toLowerCase())

    for (const file of files) {
      for (const m of file.content.matchAll(IFRAME)) {
        const tag = m[0]
        if (GATED.test(tag)) continue
        const src = (attr(tag, 'src') ?? '').trim().toLowerCase()
        if (!src) continue
        const provider = PROVIDERS.find((p) => src.includes(p.host))
        if (!provider) continue

        const severity =
          provider.severity ?? (hasConsentManager ? 'yellow' : 'red')
        findings.push({
          message: `${provider.name} se carga en un iframe sin bloqueo previo al consentimiento`,
          evidence: `${file.path}:${lineOf(file.content, m.index)} — ${src.slice(0, 80)}`,
          severity,
          fix: 'Carga el iframe solo tras aceptar las cookies (fachada clicable o carga dinámica) y verifícalo en DevTools → Red con las cookies rechazadas: no debe salir ninguna petición al proveedor.'
        })
      }
    }

    return findings
  }
}
