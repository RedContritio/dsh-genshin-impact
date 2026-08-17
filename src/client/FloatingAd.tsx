/**
 * The floating ad itself. A frame-wide `shell.overlay` list entry with two
 * presentations:
 *
 * - Desktop: the classic 弹窗广告 drifting banner — it bounces around the
 *   viewport and pauses while hovered/focused.
 * - Mobile: a fixed, centered modal over a gray overlay (no drifting — a
 *   bouncing banner is hostile on a touch screen). Closing it schedules a
 *   random re-pop 1–10 minutes later, the classic interstitial annoyance.
 *
 * Copy lines are grounded in real in-game facts (main-story primogem total,
 * the opening 5-star Traveler self-select, Paimon as companion) and sit in the
 * bottom-left so the key art stays visible. A single quiet corner × closes it.
 *
 * Movement is JS-driven (requestAnimationFrame + `transform`); all visual
 * effects are CSS animations. The component owns only local, remount-safe
 * state — no store, no external subscription — so it needs none of the shared
 * runtime services beyond the slot registration its `apply` performs.
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { ART_ICON_URL } from './assets.ts'
import { detectDevice, detectMobile, resolveTarget } from './platform.ts'
import { injectStyles } from './styles.ts'

/** Click lifecycle: idle → working (opened the destination) → back to idle. */
type Status = 'idle' | 'working'

/** Padding, in px, the desktop banner keeps off every viewport edge. */
const EDGE_GAP = 8

/** Approximate banner width, px — the first-frame position guess before measurement. */
const AD_WIDTH = 340

/** Mobile re-pop delay range, ms (1–10 minutes, random pick per close). */
const REPOP_MIN_MS = 60_000
const REPOP_MAX_MS = 600_000

/** Deterministic golden-particle configs rising off the CTA (left%, delay, duration). */
const PARTICLES = Array.from({ length: 12 }, (_, i) => ({
  left: 6 + i * 8,
  delay: (i % 4) * 0.45,
  duration: 1.6 + (i % 3) * 0.5,
}))

/**
 * The floating Genshin-style ad.
 * @returns the ad element, or `null` while hidden.
 */
export function FloatingAd(): React.JSX.Element | null {
  const [mobile] = useState(detectMobile)
  const [visible, setVisible] = useState(true)
  const [paused, setPaused] = useState(false)
  const [status, setStatus] = useState<Status>('idle')
  const [deviceLabel, setDeviceLabel] = useState('')

  const rootRef = useRef<HTMLDivElement | null>(null)
  const pos = useRef({ x: 0, y: 0 })
  const vel = useRef({ vx: 1.1, vy: 0.7 })
  // Mirror `paused` so the single rAF loop reads the latest value without
  // restarting on every hover toggle.
  const pausedRef = useRef(paused)
  pausedRef.current = paused

  useEffect(() => {
    injectStyles()
  }, [])

  // Mobile: re-pop after each close, random 1–10 minutes.
  useEffect(() => {
    if (!mobile || visible) return
    const ms = REPOP_MIN_MS + Math.floor(Math.random() * (REPOP_MAX_MS - REPOP_MIN_MS + 1))
    const timer = window.setTimeout(() => setVisible(true), ms)
    return () => window.clearTimeout(timer)
  }, [mobile, visible])

  // Mobile: lock background scrolling while the modal overlay is up.
  useEffect(() => {
    if (!mobile || !visible) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = previous }
  }, [mobile, visible])

  // Desktop: drift loop (skipped on mobile — the modal does not move).
  useEffect(() => {
    if (mobile) return
    // First paint starts near the top-right corner; the loop clamps it in bounds.
    if (typeof window !== 'undefined') {
      pos.current = { x: Math.max(EDGE_GAP, window.innerWidth - AD_WIDTH - EDGE_GAP), y: EDGE_GAP }
    }
    let raf = 0
    const step = (): void => {
      const el = rootRef.current
      if (el !== null && !pausedRef.current) {
        const w = el.offsetWidth || AD_WIDTH
        const h = el.offsetHeight || 260
        const vw = window.innerWidth
        const vh = window.innerHeight
        const p = pos.current
        const v = vel.current
        let nx = p.x + v.vx
        let ny = p.y + v.vy
        if (nx < EDGE_GAP) {
          nx = EDGE_GAP
          v.vx = Math.abs(v.vx)
        } else if (nx + w > vw - EDGE_GAP) {
          nx = vw - w - EDGE_GAP
          v.vx = -Math.abs(v.vx)
        }
        if (ny < EDGE_GAP) {
          ny = EDGE_GAP
          v.vy = Math.abs(v.vy)
        } else if (ny + h > vh - EDGE_GAP) {
          ny = vh - h - EDGE_GAP
          v.vy = -Math.abs(v.vy)
        }
        p.x = nx
        p.y = ny
        el.style.transform = `translate3d(${nx}px, ${ny}px, 0)`
      }
      raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [mobile])

  const handleClick = useCallback((): void => {
    if (status === 'working') return
    const target = resolveTarget(detectDevice())
    setDeviceLabel(target.label)
    setStatus('working')
    window.open(target.url, '_blank', 'noopener,noreferrer')
    window.setTimeout(() => setStatus('idle'), 2500)
  }, [status])

  const closeReal = useCallback((event: React.MouseEvent<HTMLButtonElement>): void => {
    event.stopPropagation()
    setVisible(false)
  }, [])

  if (!visible) return null

  const cta = status === 'working' ? `正在为你准备 ${deviceLabel}…` : '立即下载 · 领取豪华礼包'

  const content = (
    <>
      <span className="gad-sparkle gad-sparkle-1" aria-hidden="true">✦</span>
      <span className="gad-sparkle gad-sparkle-2" aria-hidden="true">✦</span>

      <div className="gad-header">
        <img
          className="gad-icon"
          src={ART_ICON_URL}
          alt=""
          draggable={false}
          onError={(event) => { event.currentTarget.style.display = 'none' }}
        />
        <div className="gad-titles">
          <div className="gad-title">原神</div>
          <div className="gad-subtitle">全新版本 · 现已上线</div>
        </div>
        <button type="button" className="gad-close" aria-label="关闭广告" onClick={closeReal}>×</button>
      </div>

      <ul className="gad-lines">
        <li>上万原石，点击就送。</li>
        <li>注册即送自选五星！</li>
        <li>可爱跟宠免费陪玩！</li>
      </ul>

      <div className="gad-note">
        <span className="gad-note-text">官方正版 · 今日新区火爆开启</span>
      </div>

      <div className="gad-cta-shell" aria-hidden="true">
        {PARTICLES.map((p, i) => (
          <span
            key={i}
            className="gad-particle"
            style={{ left: `${p.left}%`, animationDelay: `${p.delay}s`, animationDuration: `${p.duration}s` }}
          />
        ))}
        <div className="gad-cta">{cta}</div>
      </div>
    </>
  )

  if (mobile) {
    return (
      <div className="gad-mobile-overlay">
        <div
          className="gad-card"
          role="button"
          tabIndex={0}
          aria-label="原神浮动广告，点击下载"
          onClick={handleClick}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault()
              handleClick()
            }
          }}
        >
          {content}
        </div>
      </div>
    )
  }

  return (
    <div
      ref={rootRef}
      className="gad-root"
      role="button"
      tabIndex={0}
      aria-label="原神浮动广告，点击下载"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onClick={handleClick}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          handleClick()
        }
      }}
    >
      <div className="gad-card">{content}</div>
    </div>
  )
}
