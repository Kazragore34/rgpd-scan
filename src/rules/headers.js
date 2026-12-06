const REQUIRED = [
  {
    key: 'content-security-policy',
    label: 'Content-Security-Policy',
    severity: 'red',
    example: "default-src 'self'; img-src 'self' data:; frame-ancestors 'none'"
  },
  {
    key: 'strict-transport-security',
    label: 'Strict-Transport-Security',
    severity: 'red',
    example: 'max-age=31536000; includeSubDomains'
  },
  {
    key: 'x-content-type-options',
    label: 'X-Content-Type-Options',
    severity: 'yellow',
    example: 'nosniff'
  },
  {
    key: 'referrer-policy',
    label: 'Referrer-Policy',
    severity: 'yellow',
    example: 'strict-origin-when-cross-origin'
  },
  {
    key: 'permissions-policy',
    label: 'Permissions-Policy',
    severity: 'yellow',
    example: 'camera=(), microphone=(), geolocation=()'
  }
]

export default {
  id: 'security-headers',
  title: 'Cabeceras de seguridad',
  targets: ['url'],
  run(ctx) {
    const headers = ctx.headers ?? {}
    const findings = []

    if (!ctx.url?.startsWith('https://')) {
      findings.push({
        message: 'La página no se sirve por HTTPS',
        evidence: ctx.url ?? '',
        severity: 'red',
        fix: 'Fuerza HTTPS con un 301 y activa HSTS.'
      })
    }

    for (const header of REQUIRED) {
      if (!headers[header.key]) {
        findings.push({
          message: `Falta la cabecera ${header.label}`,
          evidence: 'No aparece en la respuesta HTTP',
          severity: header.severity,
          fix: `Añádela con el valor: ${header.example}`
        })
      }
    }

    const csp = headers['content-security-policy'] ?? ''
    const hasFrameProtection = Boolean(headers['x-frame-options']) || /frame-ancestors/i.test(csp)
    if (!hasFrameProtection) {
      findings.push({
        message: 'No hay protección contra clickjacking',
        evidence: 'Sin X-Frame-Options ni frame-ancestors en la CSP',
        severity: 'yellow',
        fix: "Añade frame-ancestors 'none' a la CSP o X-Frame-Options: DENY."
      })
    }

    return findings
  }
}
