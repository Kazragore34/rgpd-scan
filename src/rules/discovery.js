export default {
  id: 'discovery',
  title: 'robots.txt y sitemap.xml',
  targets: ['url'],
  async run(ctx) {
    if (!ctx.fetchText) return []

    const origin = new URL(ctx.url).origin
    const findings = []

    const robots = await ctx.fetchText(`${origin}/robots.txt`)
    if (!robots) {
      findings.push({
        message: 'No se encuentra robots.txt',
        evidence: `${origin}/robots.txt no responde`,
        severity: 'yellow',
        fix: 'Publica un robots.txt que permita CSS y JS y enlace el sitemap.'
      })
    }

    const sitemap = await ctx.fetchText(`${origin}/sitemap.xml`)
    if (!sitemap) {
      findings.push({
        message: 'No se encuentra sitemap.xml',
        evidence: `${origin}/sitemap.xml no responde`,
        severity: 'yellow',
        fix: 'Genera un sitemap y envíalo a Search Console.'
      })
    }

    return findings
  }
}
