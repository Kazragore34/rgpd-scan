import { readFile, readdir } from 'node:fs/promises'
import { join, extname } from 'node:path'

const HTML_EXT = new Set(['.html', '.htm'])
const TEXT_EXT = new Set(['.html', '.htm', '.css', '.js', '.mjs', '.json', '.svg'])

export async function loadTarget(target, options = {}) {
  if (/^https?:\/\//i.test(target)) {
    return loadUrl(target, options)
  }
  return loadDir(target)
}

async function loadUrl(url, { timeout = 10000 } = {}) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeout)

  try {
    const res = await fetch(url, {
      redirect: 'follow',
      signal: controller.signal,
      headers: { 'user-agent': 'rgpd-scan/0.1 (+https://github.com/Kazragore34/rgpd-scan)' }
    })

    const html = await res.text()
    const headers = {}
    res.headers.forEach((value, key) => {
      headers[key.toLowerCase()] = value
    })

    return {
      kind: 'url',
      url: res.url,
      status: res.status,
      headers,
      html,
      all: html,
      files: [{ path: res.url, content: html }],
      fetchText: (u) => fetchText(u, timeout)
    }
  } finally {
    clearTimeout(timer)
  }
}

async function fetchText(url, timeout = 10000) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeout)
  try {
    const res = await fetch(url, {
      redirect: 'follow',
      signal: controller.signal,
      headers: { 'user-agent': 'rgpd-scan/0.1' }
    })
    if (!res.ok) return null
    return await res.text()
  } catch {
    return null
  } finally {
    clearTimeout(timer)
  }
}

async function loadDir(dir) {
  const files = []

  async function walk(current) {
    const entries = await readdir(current, { withFileTypes: true })
    for (const entry of entries) {
      if (entry.name === 'node_modules' || entry.name === '.git' || entry.name === 'dist-old') {
        continue
      }
      if (entry.name.startsWith('.') && entry.isDirectory()) continue

      const full = join(current, entry.name)
      if (entry.isDirectory()) {
        await walk(full)
        continue
      }

      if (!TEXT_EXT.has(extname(entry.name).toLowerCase())) continue
      const content = await readFile(full, 'utf8').catch(() => '')
      if (content) files.push({ path: full, content })
    }
  }

  await walk(dir)

  if (files.length === 0) {
    throw new Error(`No se encontraron archivos HTML/CSS/JS en "${dir}"`)
  }

  const htmlFiles = files.filter((f) => HTML_EXT.has(extname(f.path).toLowerCase()))

  return {
    kind: 'dir',
    url: null,
    status: null,
    headers: {},
    html: htmlFiles.map((f) => f.content).join('\n'),
    all: files.map((f) => f.content).join('\n'),
    files,
    fetchText: null
  }
}
