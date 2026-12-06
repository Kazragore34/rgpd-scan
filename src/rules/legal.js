const CATEGORIES = [
  {
    id: 'aviso-legal',
    label: 'Aviso legal',
    re: /aviso[\s_-]?legal|legal[\s_-]?notice|mentions?[\s_-]?l[eé]gales|imprint/i,
    severity: 'red'
  },
  {
    id: 'privacidad',
    label: 'Política de privacidad',
    re: /privacidad|privacy[\s_-]?policy|protecci[oó]n de datos/i,
    severity: 'red'
  },
  {
    id: 'cookies',
    label: 'Política de cookies',
    re: /pol[ií]tica de cookies|cookie[\s_-]?policy|configurar cookies/i,
    severity: 'red'
  },
  {
    id: 'terminos',
    label: 'Términos y condiciones',
    re: /t[eé]rminos|condiciones de (venta|contrataci[oó]n)|terms (of|and)/i,
    severity: 'yellow'
  }
]

export default {
  id: 'legal-pages',
  title: 'Enlaces a textos legales',
  run(ctx) {
    const html = ctx.html ?? ''
    const links = [...html.matchAll(/<a\b[^>]*>([\s\S]*?)<\/a>/gi)]

    if (links.length === 0) {
      return [
        {
          message: 'No se han encontrado enlaces en la página',
          evidence: 'Si es una SPA, los enlaces se generan en el navegador y este análisis no los ve.',
          severity: 'yellow',
          fix: 'Revisa los textos legales a mano o escanea el HTML ya renderizado.'
        }
      ]
    }

    const corpus = links.map((m) => `${m[0]} ${m[1]}`).join(' ')
    const findings = []

    for (const category of CATEGORIES) {
      if (!category.re.test(corpus)) {
        findings.push({
          message: `No se enlaza ${category.label}`,
          evidence: 'Revisado el texto y el href de todos los <a> de la página',
          severity: category.severity,
          fix: 'Añade el enlace en el footer y en los formularios.'
        })
      }
    }

    return findings
  }
}
