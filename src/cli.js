import { scan } from './index.js'
import { printReport } from './report.js'

function parseArgs(argv) {
  const options = {
    color: Boolean(process.stdout.isTTY),
    fail: true,
    json: false,
    help: false,
    timeout: 10000,
    only: null,
    _: []
  }

  for (const arg of argv) {
    if (arg === '--json') options.json = true
    else if (arg === '--no-color') options.color = false
    else if (arg === '--no-fail') options.fail = false
    else if (arg === '--help' || arg === '-h') options.help = true
    else if (arg.startsWith('--timeout=')) options.timeout = Number(arg.slice(10))
    else if (arg.startsWith('--only=')) options.only = arg.slice(7).split(',').map((s) => s.trim())
    else if (arg.startsWith('-')) throw new Error(`Opción desconocida: ${arg}`)
    else options._.push(arg)
  }

  return options
}

function printHelp() {
  console.log(`
  rgpd-scan — escáner de cumplimiento web

  Uso:
    rgpd-scan <url|carpeta> [opciones]

  Ejemplos:
    rgpd-scan https://midominio.com
    rgpd-scan ./dist
    npx rgpd-scan https://midominio.com

  Opciones:
    --json             Salida en JSON
    --only=a,b         Ejecuta solo esas reglas
    --timeout=10000    Tiempo máximo por petición (ms)
    --no-color         Sin colores
    --no-fail          No devuelve código 1 cuando hay rojos
    -h, --help         Esta ayuda

  Reglas:
    external-fonts, analytics-consent, legal-pages, security-headers,
    mixed-content, secrets, external-assets, discovery
`)
}

export async function main(argv) {
  const options = parseArgs(argv)

  if (options.help) {
    printHelp()
    return
  }

  const target = options._[0] ?? '.'
  const result = await scan(target, options)

  if (options.json) {
    console.log(JSON.stringify(result, null, 2))
  } else {
    printReport(result, options)
  }

  if (options.fail && result.summary.red > 0) {
    process.exitCode = 1
  }
}
