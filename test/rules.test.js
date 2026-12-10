import { test } from 'node:test'
import assert from 'node:assert/strict'
import { scan } from '../src/index.js'
import noopener from '../src/rules/noopener.js'
import imgAlt from '../src/rules/img-alt.js'
import thirdPartyIframes from '../src/rules/third-party-iframes.js'

function byId(result) {
  return Object.fromEntries(result.results.map((r) => [r.id, r]))
}

test('detecta los problemas de una página mala', async () => {
  const result = await scan('./test/fixtures/bad')
  const rules = byId(result)

  assert.equal(rules['external-fonts'].status, 'red')
  assert.equal(rules['analytics-consent'].status, 'red')
  assert.equal(rules['legal-pages'].status, 'red')
  assert.equal(rules.secrets.status, 'red')
  assert.equal(rules.noopener.status, 'yellow')
  assert.equal(rules['img-alt'].status, 'yellow')
  assert.equal(rules['third-party-iframes'].status, 'red')
  assert.ok(result.summary.red >= 4)
})

test('no marca una página correcta', async () => {
  const result = await scan('./test/fixtures/good')
  const rules = byId(result)

  assert.equal(rules['external-fonts'].status, 'green')
  assert.equal(rules['analytics-consent'].status, 'green')
  assert.equal(rules['legal-pages'].status, 'green')
  assert.equal(rules.secrets.status, 'green')
  assert.equal(rules.noopener.status, 'green')
  assert.equal(rules['img-alt'].status, 'green')
  assert.equal(rules['third-party-iframes'].status, 'green')
  assert.equal(result.summary.red, 0)
})

test('las reglas de red no aplican en modo carpeta', async () => {
  const result = await scan('./test/fixtures/good')
  const rules = byId(result)

  assert.equal(rules['security-headers'].status, 'n/a')
  assert.equal(rules.discovery.status, 'n/a')
})

test('--only limita las reglas ejecutadas', async () => {
  const result = await scan('./test/fixtures/bad', { only: ['external-fonts'] })
  assert.equal(result.results.length, 1)
  assert.equal(result.results[0].id, 'external-fonts')
})

test('el resumen cuenta los estados', async () => {
  const result = await scan('./test/fixtures/good')
  const total = result.summary.green + result.summary.yellow + result.summary.red + result.summary['n/a']
  assert.equal(total, result.results.length)
})

test('noopener: marca solo enlaces externos en pestaña nueva sin rel', () => {
  const html = [
    '<a href="https://a.example" target="_blank">sin rel</a>',
    "<a target='_blank' href='//b.example'>protocolo relativo</a>",
    '<a href="https://c.example" target="_blank" rel="noopener">noopener</a>',
    '<a href="https://d.example" target="_blank" rel="external noreferrer">noreferrer</a>',
    '<a href="/interno" target="_blank">interno</a>',
    '<a href="https://e.example">misma pestaña</a>'
  ].join('\n')
  const findings = noopener.run({ files: [{ path: 'index.html', content: html }] })

  assert.deepEqual(
    findings.map((f) => f.evidence),
    ['index.html:1', 'index.html:2']
  )
  assert.ok(findings.every((f) => f.severity === 'yellow'))
})

test('img-alt: marca imágenes sin alt y respeta las decorativas', () => {
  const html = [
    '<img src="/a.png">',
    '<img src="/b.png" alt="   ">',
    '<img src="/c.png" alt="Logo">',
    "<img src='/d.png' alt=''>",
    '<img src="/e.png" role="presentation">',
    '<img src="/f.png" aria-hidden="true">',
    '<img src="/g.png" data-alt="x">'
  ].join('\n')
  const findings = imgAlt.run({ files: [{ path: 'index.html', content: html }] })

  assert.deepEqual(
    findings.map((f) => f.evidence),
    ['index.html:1', 'index.html:2', 'index.html:7']
  )
  assert.ok(findings.every((f) => f.severity === 'yellow'))
})

test('img-alt: en modo carpeta ignora archivos que no son HTML', () => {
  const findings = imgAlt.run({ files: [{ path: 'app.js', content: 'const t = "<img src=x>"' }] })
  assert.equal(findings.length, 0)
})

test('iframes: marca proveedores conocidos sin bloqueo y distingue youtube-nocookie', () => {
  const html = [
    '<iframe src="https://www.youtube.com/embed/abc"></iframe>',
    '<iframe src="https://www.youtube-nocookie.com/embed/abc"></iframe>',
    '<iframe src="https://player.vimeo.com/video/1"></iframe>',
    '<iframe src="https://www.google.com/maps/embed"></iframe>',
    '<iframe src="https://calendly.com/acme/30min"></iframe>',
    '<iframe data-cookie-category="marketing" src="https://www.youtube.com/embed/abc"></iframe>',
    '<iframe src="/mapa-local.html"></iframe>'
  ].join('\n')
  const findings = thirdPartyIframes.run({ files: [{ path: 'index.html', content: html }] })

  assert.deepEqual(
    findings.map((f) => `${f.evidence.split(' ')[0]}:${f.severity}`),
    ['index.html:1:red', 'index.html:2:yellow', 'index.html:3:red', 'index.html:4:red', 'index.html:5:red']
  )
})
