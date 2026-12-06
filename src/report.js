const COLOR = {
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  gray: '\x1b[90m',
  bold: '\x1b[1m',
  reset: '\x1b[0m'
}

const ICON = { green: '🟢', yellow: '🟡', red: '🔴', 'n/a': '⚪' }

const LABEL = {
  green: 'correcto',
  yellow: 'mejorable',
  red: 'falta o incumple',
  'n/a': 'no aplica'
}

function paint(text, color, enabled) {
  if (!enabled) return text
  return `${COLOR[color]}${text}${COLOR.reset}`
}

export function printReport(result, { color = false } = {}) {
  const { summary } = result

  console.log('')
  console.log(paint('  rgpd-scan 0.1.0', 'bold', color))
  console.log(paint(`  Objetivo: ${result.finalUrl ?? result.target}`, 'gray', color))
  console.log(paint(`  Fecha: ${new Date(result.scannedAt).toLocaleString('es-ES')}`, 'gray', color))
  console.log('')

  for (const item of result.results) {
    const icon = ICON[item.status]
    const title = paint(item.title, item.status === 'n/a' ? 'gray' : item.status, color)
    console.log(`  ${icon} ${title}`)

    if (item.note) {
      console.log(paint(`     ${item.note}`, 'gray', color))
    }

    for (const finding of item.findings) {
      const sev = finding.severity ?? 'red'
      const mark = paint('•', sev, color)
      console.log(`     ${mark} ${finding.message}`)
      if (finding.evidence) {
        console.log(paint(`       ${truncate(String(finding.evidence), 110)}`, 'gray', color))
      }
      if (finding.fix) {
        console.log(paint(`       → ${finding.fix}`, 'gray', color))
      }
    }
    console.log('')
  }

  const verdict = verdictFor(summary)
  console.log(
    `  Resumen: ${summary.green} verde · ${summary.yellow} amarillo · ` +
      `${summary.red} rojo · ${summary['n/a']} no aplica`
  )
  console.log(`  Veredicto: ${paint(verdict.text, verdict.color, color)}`)
  console.log(paint(`  Hallazgos: ${summary.findings}`, 'gray', color))
  console.log('')
}

function verdictFor(summary) {
  if (summary.red > 0) {
    return { text: 'NO LISTO — hay bloqueantes en rojo', color: 'red' }
  }
  if (summary.yellow > 0) {
    return { text: 'LISTO CON RESERVAS — revisa los amarillos', color: 'yellow' }
  }
  return { text: 'LISTO — sin hallazgos', color: 'green' }
}

function truncate(text, max) {
  const clean = text.replace(/\s+/g, ' ').trim()
  return clean.length > max ? `${clean.slice(0, max - 1)}…` : clean
}

export { LABEL }
