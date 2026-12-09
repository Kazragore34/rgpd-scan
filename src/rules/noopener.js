const ANCHOR = /<a\b[^>]*>/gi

function attr(tag, name) {
  const m = tag.match(new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'>]+))`, 'i'))
  return m ? (m[1] ?? m[2] ?? m[3]) : null
}

function lineOf(content, index) {
  return content.slice(0, index).split('\n').length
}

export default {
  id: 'noopener',
  title: 'Enlaces externos en pestaña nueva con rel="noopener"',
  run(ctx) {
    const findings = []

    for (const file of ctx.files) {
      for (const m of file.content.matchAll(ANCHOR)) {
        const tag = m[0]
        if ((attr(tag, 'target') ?? '').toLowerCase() !== '_blank') continue

        const href = (attr(tag, 'href') ?? '').trim()
        if (!/^(?:https?:)?\/\//i.test(href)) continue

        const rel = (attr(tag, 'rel') ?? '').toLowerCase().split(/\s+/)
        if (rel.includes('noopener') || rel.includes('noreferrer')) continue

        findings.push({
          message: `Enlace externo con target="_blank" sin rel="noopener noreferrer": ${href}`,
          evidence: `${file.path}:${lineOf(file.content, m.index)}`,
          severity: 'yellow',
          fix: 'Añade rel="noopener noreferrer" al enlace para que la página abierta no pueda usar window.opener ni reciba tu URL en Referer.'
        })
      }
    }

    return findings
  }
}
