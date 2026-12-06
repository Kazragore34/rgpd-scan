import { test } from 'node:test'
import assert from 'node:assert/strict'
import { scan } from '../src/index.js'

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
  assert.ok(result.summary.red >= 4)
})

test('no marca una página correcta', async () => {
  const result = await scan('./test/fixtures/good')
  const rules = byId(result)

  assert.equal(rules['external-fonts'].status, 'green')
  assert.equal(rules['analytics-consent'].status, 'green')
  assert.equal(rules['legal-pages'].status, 'green')
  assert.equal(rules.secrets.status, 'green')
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
