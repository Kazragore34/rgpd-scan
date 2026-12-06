export default {
  id: 'mixed-content',
  title: 'Contenido mixto (http dentro de https)',
  targets: ['url'],
  run(ctx) {
    if (!ctx.url?.startsWith('https://')) return []

    const all = ctx.all ?? ctx.html ?? ''
    const matches = [...all.matchAll(/(?:src|href)\s*=\s*["'](http:\/\/[^"']+)["']/gi)]

    if (matches.length === 0) return []

    const unique = [...new Set(matches.map((m) => m[1]))].slice(0, 5)

    return unique.map((url) => ({
      message: 'Recurso cargado por HTTP en una página HTTPS',
      evidence: url,
      severity: 'red',
      fix: 'Cambia la URL a https:// o sirve el recurso desde tu dominio.'
    }))
  }
}
