export default {
  id: 'external-assets',
  title: 'Recursos de terceros y hotlinking',
  run(ctx) {
    const findings = []
    const html = ctx.html ?? ''
    const ownHost = ctx.url ? safeHost(ctx.url) : null

    const images = [...html.matchAll(/<img\b[^>]*\bsrc\s*=\s*["'](https?:\/\/[^"']+)["']/gi)]
    const hosts = new Set()

    for (const match of images) {
      const host = safeHost(match[1])
      if (!host || host === ownHost) continue
      hosts.add(host)
    }

    for (const host of hosts) {
      findings.push({
        message: `Imagen servida desde un dominio externo: ${host}`,
        evidence: 'Hotlinking: depende de un tercero y filtra la IP del visitante.',
        severity: 'yellow',
        fix: 'Descarga la imagen y alójala en tu propio servidor.'
      })
    }

    const scripts = [...html.matchAll(/<script\b[^>]*\bsrc\s*=\s*["'](https?:\/\/[^"']+)["'][^>]*>/gi)]
    for (const match of scripts) {
      const tag = match[0]
      const host = safeHost(match[1])
      if (!host || host === ownHost) continue
      if (/integrity\s*=/i.test(tag)) continue

      findings.push({
        message: `Script externo sin SRI: ${host}`,
        evidence: match[1],
        severity: 'yellow',
        fix: 'Añade integrity + crossorigin, o mejor, autoaloja la librería.'
      })
    }

    return findings
  }
}

function safeHost(url) {
  try {
    return new URL(url, 'https://example.invalid').host
  } catch {
    return null
  }
}
