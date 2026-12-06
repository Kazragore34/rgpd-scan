const PATTERNS = [
  {
    name: 'Clave secreta de Stripe (live)',
    re: /sk_live_[0-9a-zA-Z]{16,}/,
    severity: 'red'
  },
  {
    name: 'Clave de servicio de Supabase',
    re: /service_role["']?\s*[:=]\s*["'][A-Za-z0-9\-_.]{20,}/,
    severity: 'red'
  },
  {
    name: 'Token de GitHub',
    re: /ghp_[0-9A-Za-z]{36}/,
    severity: 'red'
  },
  {
    name: 'Access key de AWS',
    re: /AKIA[0-9A-Z]{16}/,
    severity: 'red'
  },
  {
    name: 'Clave privada',
    re: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,
    severity: 'red'
  },
  {
    name: 'Clave de API de Google',
    re: /AIza[0-9A-Za-z_-]{35}/,
    severity: 'yellow'
  }
]

export default {
  id: 'secrets',
  title: 'Secretos expuestos en el cliente',
  run(ctx) {
    const findings = []

    for (const file of ctx.files) {
      for (const pattern of PATTERNS) {
        const match = file.content.match(pattern.re)
        if (!match) continue

        findings.push({
          message: `Posible ${pattern.name} en código enviado al navegador`,
          evidence: `${file.path}: ${match[0].slice(0, 12)}…`,
          severity: pattern.severity,
          fix: 'Muévela al servidor y RÓTALA: borrarla del código no la elimina del historial.'
        })
      }
    }

    return findings
  }
}
