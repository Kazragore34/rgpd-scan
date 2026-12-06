const FONT_HOSTS = [
  'fonts.googleapis.com',
  'fonts.gstatic.com',
  'use.typekit.net',
  'p.typekit.net',
  'fast.fonts.net',
  'fonts.bunny.net',
  'kit.fontawesome.com',
  'use.fontawesome.com'
]

export default {
  id: 'external-fonts',
  title: 'Fuentes y tipografías autoalojadas',
  run(ctx) {
    const findings = []
    const seen = new Set()

    for (const file of ctx.files) {
      const lower = file.content.toLowerCase()
      for (const host of FONT_HOSTS) {
        if (lower.includes(host) && !seen.has(host)) {
          seen.add(host)
          findings.push({
            message: `Fuente servida desde un dominio externo: ${host}`,
            evidence: file.path,
            fix: 'Descarga el .woff2, guárdalo en /fonts y declara @font-face en tu CSS.'
          })
        }
      }
    }

    return findings
  }
}
