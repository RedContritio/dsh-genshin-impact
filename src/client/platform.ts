/**
 * Device detection and download-target resolution for the floating ad.
 *
 * Everything here runs in the browser, so "download" means: pick the official
 * destination the detected device can actually play, and open it in a new tab.
 * The official store/page then owns the real download (browsers block silent
 * auto-downloads, and the official launcher API is CORS-restricted from the
 * browser). Direct link resolution from the launcher API belongs on the host
 * (Node) side and is deliberately out of scope for this client-only bundle.
 */

/** Device categories the ad can target. */
export type DeviceKind =
  | 'android'
  | 'ios'
  | 'windows'
  | 'macos'
  | 'playstation'
  | 'xbox'
  | 'linux'
  | 'other'

/** One resolved download destination. */
export interface DownloadTarget {
  /** Detected device category. */
  device: DeviceKind
  /** Human label shown on the ad while it "prepares" the download. */
  label: string
  /** Official download destination (store page or official site). */
  url: string
}

/**
 * Classify the running device from its user agent. iPadOS 13+ reports
 * "Macintosh" in its user agent, so a multitouch-capable "Macintosh" is
 * treated as iOS. Checks are ordered so the console brands (PlayStation/Xbox)
 * win over the desktop OS tokens their browsers also carry.
 * @param ua - `navigator.userAgent` (parameterized for tests).
 * @param multitouch - `navigator.maxTouchPoints > 1` (parameterized for tests).
 * @returns the detected device category.
 */
export function detectDevice(ua: string = navigator.userAgent, multitouch: boolean = navigator.maxTouchPoints > 1): DeviceKind {
  if (/Android/i.test(ua)) return 'android'
  if (/iPhone|iPad|iPod/i.test(ua)) return 'ios'
  if (/PlayStation/i.test(ua)) return 'playstation'
  if (/Xbox/i.test(ua)) return 'xbox'
  if (/Windows/i.test(ua)) return 'windows'
  if (/Macintosh|Mac OS X/i.test(ua)) return multitouch ? 'ios' : 'macos'
  if (/Linux/i.test(ua)) return 'linux'
  return 'other'
}

/**
 * Whether the running device wants the mobile presentation (a modal overlay
 * instead of the drifting banner). Coarse-pointer media query catches touch
 * phones and tablets (including iPadOS, which lies about its user agent);
 * the UA match is the fallback for older browsers.
 * @param ua - `navigator.userAgent` (parameterized for tests).
 * @param coarsePointer - whether the primary pointer is coarse (touch).
 * @returns true when the ad should render as a fixed centered modal.
 */
export function detectMobile(
  ua: string = navigator.userAgent,
  coarsePointer: boolean = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches,
): boolean {
  return coarsePointer || /Android|iPhone|iPad|iPod|Mobile/i.test(ua)
}

/**
 * Official, stable destinations per device. These are the canonical
 * store/官网 landing pages rather than versioned file URLs (which rotate every
 * patch). Adjust them here if your audience is a specific region — the ad has
 * no other hardcoded URLs.
 */
const TARGETS: Record<DeviceKind, DownloadTarget> = {
  android: {
    device: 'android',
    label: '安卓版 · 原神',
    url: 'https://ys.mihoyo.com/main/',
  },
  ios: {
    device: 'ios',
    label: 'iOS 版 · 原神',
    url: 'https://apps.apple.com/app/id1517783697',
  },
  windows: {
    device: 'windows',
    label: 'Windows 版 · 原神',
    url: 'https://ys.mihoyo.com/main/',
  },
  macos: {
    device: 'macos',
    label: 'macOS 版 · 原神',
    url: 'https://apps.apple.com/app/id1517783697',
  },
  playstation: {
    device: 'playstation',
    label: 'PlayStation 版 · 原神',
    url: 'https://store.playstation.com/search/genshin',
  },
  xbox: {
    device: 'xbox',
    label: 'Xbox 版 · 原神',
    url: 'https://www.xbox.com/search?q=genshin',
  },
  linux: {
    device: 'linux',
    label: '云·原神',
    url: 'https://ys.mihoyo.com/cloud/',
  },
  other: {
    device: 'other',
    label: '云·原神',
    url: 'https://ys.mihoyo.com/cloud/',
  },
}

/**
 * Resolve the download destination for a device. Linux and unknown platforms
 * have no native client, so they fall back to 云·原神 (the cloud client), as
 * the ad's final safety net.
 * @param device - the detected device category.
 * @returns the matching destination.
 */
export function resolveTarget(device: DeviceKind): DownloadTarget {
  return TARGETS[device]
}
