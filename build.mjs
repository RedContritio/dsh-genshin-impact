/**
 * Self-contained build for the Genshin floating-ad plugin (no monorepo
 * context, no project references). Produces two artifacts:
 *
 * - lib/index.js  — the node half (ESM): the host Loader imports this to
 *   create the `dsh.client` row.
 * - lib/client.js — the browser half (CJS): served at
 *   /plugins/dsh-genshin-impact/client.js and handed to
 *   `window.__ModuleLoader__.load({ id, factory })` by the banner/footer.
 *
 * Shared platform modules are left external so the bundle's `require()` reaches
 * the loader's frozen module table instead of inlining a duplicate copy.
 *
 * The client build auto-fetches the CURRENT official launcher art: it queries
 * the miHoYo launcher API for `hk4e_cn` and injects the latest key-art
 * background and game-icon URLs through esbuild `define`. Results are cached
 * for 6 hours; a fetch failure falls back to the cache, then to the static
 * fallbacks in `src/client/assets.ts`.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { build } from 'esbuild'

const ID = 'dsh-genshin-impact'

/** Module-table seed specifiers the shell shares (kept external). */
const EXTERNALS = [
  'react',
  'react/jsx-runtime',
  'react-dom',
  'react-dom/client',
  '@deepseek-ai/cordis',
  '@deepseek-ai/dsh-client-ui-slots',
  '@deepseek-ai/dsh-client-web-react',
  '@deepseek-ai/dsh-client-ui-primitives',
  '@deepseek-ai/dsh-client-ui-attachment',
  '@deepseek-ai/dsh-client-schema-form',
  '@deepseek-ai/dsh-client-runtime/client',
]

/** The launcher API's Genshin (hk4e_cn) art entry point. */
const ART_API_URL = 'https://hyp-api.mihoyo.com/hyp/hyp-connect/api/getGames?launcher_id=jGHBHlcOq1&language=zh-cn'
/** Local cache of the last successfully fetched art URLs. */
const ART_CACHE_FILE = '.art-cache.json'
/** How long a cache entry stays fresh, ms (6 hours). */
const ART_CACHE_TTL_MS = 6 * 60 * 60 * 1000
/** Fetch timeout, ms — a slow API must not block the build. */
const ART_FETCH_TIMEOUT_MS = 10_000

/**
 * Read the art cache, or null when absent/malformed.
 * @returns the cached entry `{ background, icon, fetchedAt }`, or null.
 */
function readArtCache() {
  try {
    const raw = JSON.parse(readFileSync(ART_CACHE_FILE, 'utf8'))
    if (typeof raw.background === 'string' && typeof raw.icon === 'string') {
      return { background: raw.background, icon: raw.icon, fetchedAt: raw.fetchedAt ?? 0 }
    }
  } catch {
    // no cache yet — first build
  }
  return null
}

/**
 * Persist a fresh art entry.
 * @param value - the entry to write.
 */
function writeArtCache(value) {
  try {
    writeFileSync(ART_CACHE_FILE, `${JSON.stringify(value, null, 2)}\n`)
  } catch {
    // cache write is best-effort; the build continues with the fetched URLs
  }
}

/**
 * Resolve the current official Genshin art URLs. Fresh cache wins; otherwise
 * fetch the launcher API and fall back to cache → null on failure.
 * @returns the art entry `{ background, icon, fetchedAt }`, or null.
 */
async function resolveArtUrls() {
  const cached = readArtCache()
  if (cached !== null && Date.now() - cached.fetchedAt < ART_CACHE_TTL_MS) {
    console.log('[build] reusing cached Genshin art (fetched < 6h ago)')
    return cached
  }
  try {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), ART_FETCH_TIMEOUT_MS)
    const response = await fetch(ART_API_URL, {
      headers: { 'User-Agent': 'Mozilla/5.0' },
      signal: controller.signal,
    })
    clearTimeout(timer)
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    const data = await response.json()
    const game = data?.data?.games?.find(g => g?.biz === 'hk4e_cn')
    const background = game?.display?.background?.url
    const icon = game?.display?.icon?.url
    if (typeof background !== 'string' || typeof icon !== 'string') {
      throw new Error('hk4e_cn art fields missing in launcher API response')
    }
    const fresh = { background, icon, fetchedAt: Date.now() }
    writeArtCache(fresh)
    console.log('[build] fetched latest Genshin art from the official launcher API')
    return fresh
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error)
    if (cached !== null) {
      console.warn(`[build] launcher API fetch failed (${reason}) — reusing cached Genshin art`)
      return cached
    }
    console.warn(`[build] launcher API fetch failed (${reason}) — using static fallback art`)
    return null
  }
}

// Node half.
await build({
  entryPoints: ['src/index.ts'],
  outfile: 'lib/index.js',
  bundle: true,
  format: 'esm',
  platform: 'node',
  target: 'es2022',
  sourcemap: true,
})

// Latest official art, injected into the browser half only.
const art = await resolveArtUrls()

// Browser half.
await build({
  entryPoints: ['src/client/index.ts'],
  outfile: 'lib/client.js',
  bundle: true,
  format: 'cjs',
  platform: 'browser',
  target: 'es2020',
  external: EXTERNALS,
  jsx: 'automatic',
  sourcemap: true,
  define: {
    // `undefined` falls back to the static URLs in assets.ts.
    __DSH_ART_BACKGROUND__: art?.background !== undefined ? JSON.stringify(art.background) : 'undefined',
    __DSH_ART_ICON__: art?.icon !== undefined ? JSON.stringify(art.icon) : 'undefined',
  },
  // banner opens the factory closure and declares the CJS module/exports pair
  // esbuild's output writes into; footer returns it and closes the handoff.
  // (esbuild's `intro`/`outro` are transform-only, so the declaration rides the
  // banner, which is emitted before the bundle body.)
  banner: {
    js: `window.__ModuleLoader__.load({ id: ${JSON.stringify(ID)}, factory: (require) => { var module = { exports: {} }; var exports = module.exports;`,
  },
  footer: {
    js: 'return module.exports; } });',
  },
})

console.log('[build] lib/index.js + lib/client.js written')
