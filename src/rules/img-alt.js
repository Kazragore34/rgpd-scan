const IMG = /<img\b[^>]*>/gi
const HTML_FILE = /\.html?$/i

function attr(tag, name) {
  const m = tag.match(new RegExp(`\\s${name}(?:\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'>]+)))?(?=[\\s/>])`, 'i'))
  if (!m) return null
  return m[1] ?? m[2] ?? m[3] ?? ''
}

function isDecorative(tag) {
  const role = (attr(tag, 'role') ?? '').toLowerCase()
  return role === 'presentation' || role === 'none' || (attr(tag, 'aria-hidden') ?? '').toLowerCase() === 'true'
}

function lineOf(content, index) {
  return content.slice(0, index).split('\n').length
}

export default {
  id: 'img-alt',
  title: 'Imágenes con texto alternativo (alt)',
  run(ctx) {
    const findings = []
    // En modo URL el único archivo es la página; en modo carpeta solo miramos HTML.
    const files = ctx.url ? ctx.files : ctx.files.filter((f) => HTML_FILE.test(f.path))

    for (const file of files) {
      for (const m of file.content.matchAll(IMG)) {
        const tag = m[0]
        const alt = attr(tag, 'alt')
        // alt="" es la forma correcta de marcar una imagen decorativa.
        if (alt !== null && (alt === '' || alt.trim() !== '')) continue
        if (alt === null && isDecorative(tag)) continue

        const src = attr(tag, 'src') ?? '(sin src)'
        findings.push({
          message: alt === null
            ? `Imagen sin atributo alt: ${src}`
            : `Imagen con alt formado solo por espacios: ${src}`,
          evidence: `${file.path}:${lineOf(file.content, m.index)}`,
          severity: 'yellow',
          fix: 'Describe la imagen en alt="…"; si es decorativa, usa alt="" para que los lectores de pantalla la ignoren.'
        })
      }
    }

    return findings
  }
}
