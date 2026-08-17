/**
 * Official Genshin launcher art, resolved from the miHoYo launcher API
 * (`hyp-api.mihoyo.com/hyp/hyp-connect/api/getGames?launcher_id=jGHBHlcOq1`,
 * biz `hk4e_cn` → display.background / display.icon).
 *
 * `build.mjs` fetches the CURRENT URLs at build time and injects them through
 * the esbuild `define` globals below; the static exports here are the
 * last-known-good fallback when the fetch is offline or fails. The ad keeps a
 * gradient fallback behind the art, so even a stale URL degrades to the styled
 * card instead of a broken image.
 *
 * Art is © miHoYo / COGNOSPHERE, used here for a personal, parody floating ad.
 */

/** Build-time injected current background URL (`undefined` when not injected). */
declare const __DSH_ART_BACKGROUND__: string | undefined
/** Build-time injected current icon URL (`undefined` when not injected). */
declare const __DSH_ART_ICON__: string | undefined

/** Static fallback key art (the ad's hero image), used when no fresh art resolves. */
const FALLBACK_BACKGROUND_URL = 'https://launcher-webstatic.mihoyo.com/launcher-public/2026/07/22/a36b618a05cc80cb87c2955351abd67b_2358889847008472507.webp'

/** Static fallback game icon (the ad's corner emblem). */
const FALLBACK_ICON_URL = 'https://launcher-webstatic.mihoyo.com/launcher-public/2025/10/14/9ebf1bc5af2d83ca5fca21adb49cf341_1713549758249501746.png'

/** Wide key art — the ad's hero image (latest from the launcher API when available). */
export const ART_BACKGROUND_URL = typeof __DSH_ART_BACKGROUND__ === 'string' ? __DSH_ART_BACKGROUND__ : FALLBACK_BACKGROUND_URL

/** Square game icon — the ad's corner emblem (latest from the launcher API when available). */
export const ART_ICON_URL = typeof __DSH_ART_ICON__ === 'string' ? __DSH_ART_ICON__ : FALLBACK_ICON_URL
