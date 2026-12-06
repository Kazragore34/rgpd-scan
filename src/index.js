import { loadTarget } from './load.js'
import { rules } from './rules/index.js'

const RANK = { green: 0, yellow: 1, red: 2 }

function worst(findings) {
  let status = 'green'
  for (const f of findings) {
    const sev = f.severity ?? 'red'
    if (RANK[sev] > RANK[status]) status = sev
  }
  return status
}

function summarize(results) {
  const summary = { green: 0, yellow: 0, red: 0, 'n/a': 0, findings: 0 }
  for (const r of results) {
    summary[r.status] += 1
    summary.findings += r.findings.length
  }
  return summary
}

/**
 * Escanea una URL o un directorio.
 * @param {string} target
 * @param {{ timeout?: number, only?: string[] }} [options]
 */
export async function scan(target, options = {}) {
  const ctx = await loadTarget(target, options)
  const results = []

  for (const rule of rules) {
    if (options.only && !options.only.includes(rule.id)) continue

    if (rule.targets && !rule.targets.includes(ctx.kind)) {
      results.push({
        id: rule.id,
        title: rule.title,
        status: 'n/a',
        note: 'No aplica a este tipo de objetivo',
        findings: []
      })
      continue
    }

    let findings
    try {
      findings = await rule.run(ctx)
    } catch (err) {
      findings = [
        {
          message: `No se pudo evaluar: ${err.message}`,
          severity: 'yellow'
        }
      ]
    }

    results.push({
      id: rule.id,
      title: rule.title,
      status: worst(findings),
      findings
    })
  }

  return {
    target,
    kind: ctx.kind,
    finalUrl: ctx.url ?? null,
    scannedAt: new Date().toISOString(),
    summary: summarize(results),
    results
  }
}

export { rules }
