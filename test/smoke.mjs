/**
 * Build smoke test: verifies the produced artifacts are well-formed without
 * booting a full DSH process.
 *
 * - lib/index.js exposes a node-half `apply`.
 * - lib/client.js registers a `__ModuleLoader__.load` handoff whose factory
 *   materializes to `{ apply, inject: ['slots'] }`.
 */
import { readFileSync } from 'node:fs'

const nodeHalf = await import('../lib/index.js')
if (typeof nodeHalf.apply !== 'function') {
  throw new Error('smoke: node half (lib/index.js) is missing `apply`')
}

const code = readFileSync(new URL('../lib/client.js', import.meta.url), 'utf8')

let handoff = null
const sandboxWindow = {
  __ModuleLoader__: {
    load(value) {
      handoff = value
    },
  },
}
// Evaluate the bundle as a classic script (it only touches `window` at load).
new Function('window', code)(sandboxWindow)

if (handoff === null) {
  throw new Error('smoke: client bundle did not register a __ModuleLoader__ handoff')
}
if (handoff.id !== 'dsh-genshin-impact') {
  throw new Error(`smoke: unexpected handoff id "${handoff.id}"`)
}
if (typeof handoff.factory !== 'function') {
  throw new Error('smoke: handoff has no factory')
}

// Materialize: require() is stubbed with an empty object — the bundle must not
// read any external member until a component actually renders.
const exports = handoff.factory(() => ({}))
if (typeof exports.apply !== 'function') {
  throw new Error('smoke: client bundle is missing `apply`')
}
if (!Array.isArray(exports.inject) || !exports.inject.includes('slots')) {
  throw new Error("smoke: client bundle 'inject' should include 'slots', got " + JSON.stringify(exports.inject))
}

console.log('smoke ok: node half apply + client bundle factory materialize correctly')
console.log('  inject =', JSON.stringify(exports.inject))
