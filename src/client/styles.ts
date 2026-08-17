/**
 * Scoped styles for the floating ad. Injected once per load into a
 * `<style data-plugin>` tag so the client loader's unload path can remove
 * plugin-owned styles on teardown. Class names are prefixed `gad-` to avoid
 * colliding with shell styles; the ad is self-contained.
 *
 * The visual follows the classic 弹窗广告 (popup ad) formula over the official
 * Genshin launcher key art: grounded copy lines, a single low-contrast corner
 * ×, and a full-width CTA at the bottom that pulses with a golden glow while
 * particles rise off it.
 */
import { ART_BACKGROUND_URL } from './assets.ts'

/** The package id, matching the bundle banner and the served plugin route. */
const PLUGIN_ID = 'dsh-genshin-impact'

const CSS = `
.gad-root {
  position: fixed;
  left: 0;
  top: 0;
  z-index: 9999;
  pointer-events: auto;
  will-change: transform;
  font-family: system-ui, -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif;
  cursor: pointer;
  user-select: none;
  -webkit-user-select: none;
}

.gad-card {
  position: relative;
  display: flex;
  flex-direction: column;
  width: 340px;
  min-height: 260px;
  padding: 12px 14px;
  border-radius: 14px;
  overflow: hidden;
  color: #ffffff;
  background-color: #123a6b;
  background-image:
    linear-gradient(
      180deg,
      rgba(5, 14, 34, 0.34) 0%,
      rgba(5, 14, 34, 0.02) 28%,
      rgba(5, 14, 34, 0.02) 54%,
      rgba(5, 14, 34, 0.62) 80%,
      rgba(4, 9, 24, 0.94) 100%
    ),
    url("${ART_BACKGROUND_URL}");
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  border: 1px solid rgba(255, 209, 102, 0.85);
  box-shadow:
    0 10px 30px rgba(0, 0, 0, 0.5),
    0 0 16px rgba(255, 209, 102, 0.3),
    inset 0 0 0 1px rgba(255, 255, 255, 0.08);
}

/* Mobile presentation: a fixed gray overlay with the popup centered — no
   drifting. Opts back into pointer events (the shell.overlay layer is
   click-through by default). */
.gad-mobile-overlay {
  position: fixed;
  inset: 0;
  z-index: 9998;
  pointer-events: auto;
  background: rgba(0, 0, 0, 0.62);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

/* Shine sweep across the banner. */
.gad-card::after {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(115deg, transparent 34%, rgba(255, 255, 255, 0.12) 48%, transparent 62%);
  transform: translateX(-120%);
  animation: gad-shine 3.6s ease-in-out infinite;
  pointer-events: none;
}

.gad-header {
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
}

.gad-icon {
  flex: 0 0 auto;
  width: 46px;
  height: 46px;
  border-radius: 10px;
  object-fit: cover;
  background: #123a6b;
  border: 1px solid rgba(255, 209, 102, 0.9);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.45), 0 0 10px rgba(255, 209, 102, 0.4);
}

.gad-titles {
  flex: 1 1 auto;
  min-width: 0;
}

.gad-title {
  font-size: 26px;
  font-weight: 800;
  letter-spacing: 3px;
  line-height: 1;
  color: #ffd166;
  text-shadow: 0 1px 0 rgba(0, 0, 0, 0.6), 0 2px 6px rgba(0, 0, 0, 0.7), 0 0 12px rgba(255, 209, 102, 0.5);
}

.gad-subtitle {
  margin-top: 5px;
  font-size: 12px;
  letter-spacing: 1px;
  color: rgba(255, 255, 255, 0.92);
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.8);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* Close button: tiny and low-contrast so it blends into the art, the way a
   classic popup's corner × does. No strong border, no glow. */
.gad-close {
  flex: 0 0 auto;
  width: 18px;
  height: 18px;
  display: grid;
  place-items: center;
  padding: 0;
  border: none;
  border-radius: 4px;
  background: rgba(0, 0, 0, 0.25);
  color: rgba(255, 255, 255, 0.6);
  font-size: 12px;
  line-height: 1;
  cursor: pointer;
  opacity: 0.75;
}

/* Grounded, tempting copy lines, classic 弹窗 style. */
.gad-lines {
  /* Push the copy to the bottom-left so the key art stays visible above. */
  margin-top: auto;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.gad-lines li {
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.5px;
  color: #ffe9b0;
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.85);
}

.gad-lines li::before {
  content: "★ ";
  color: #ffd166;
}

/* Small-print row above the CTA. */
.gad-note {
  margin-top: 10px;
  display: flex;
  align-items: center;
  gap: 6px;
}

.gad-note-text {
  flex: 1 1 auto;
  font-size: 10px;
  letter-spacing: 1px;
  text-align: center;
  color: rgba(255, 255, 255, 0.6);
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.8);
}

/* CTA shell holds the rising particles; the button sits on top. */
.gad-cta-shell {
  position: relative;
  margin-top: 10px;
}

.gad-particle {
  position: absolute;
  bottom: 4px;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 35%, #fffbe8 0%, #ffd166 55%, rgba(255, 209, 102, 0) 100%);
  opacity: 0;
  pointer-events: none;
  animation-name: gad-particle-rise;
  animation-timing-function: ease-in;
  animation-iteration-count: infinite;
}

/* Full-width CTA at the very bottom of the card, with a pulsing golden glow. */
.gad-cta {
  padding: 12px 0;
  border-radius: 10px;
  text-align: center;
  font-size: 17px;
  font-weight: 800;
  letter-spacing: 2px;
  color: #3a2500;
  background: linear-gradient(180deg, #ffe89a 0%, #ffd166 45%, #f0a83a 100%);
  animation: gad-cta-glow 1.8s ease-in-out infinite;
}

.gad-sparkle {
  position: absolute;
  color: rgba(255, 230, 150, 0.85);
  pointer-events: none;
  font-size: 12px;
}

.gad-sparkle-1 {
  top: 46px;
  left: 8px;
}

.gad-sparkle-2 {
  bottom: 66px;
  right: 10px;
}

@keyframes gad-shine {
  0%, 55% { transform: translateX(-120%); }
  85%, 100% { transform: translateX(120%); }
}

@keyframes gad-particle-rise {
  0% { transform: translateY(0) scale(1); opacity: 0; }
  15% { opacity: 0.95; }
  100% { transform: translateY(-52px) scale(0.35); opacity: 0; }
}

@keyframes gad-cta-glow {
  0%, 100% {
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.45), 0 0 6px rgba(255, 209, 102, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.6);
  }
  50% {
    box-shadow: 0 4px 18px rgba(0, 0, 0, 0.45), 0 0 20px rgba(255, 209, 102, 0.95), inset 0 1px 0 rgba(255, 255, 255, 0.6);
  }
}
`

/**
 * Inject the ad's stylesheet exactly once. `injectStyles` is called from the
 * component's mount effect; the idempotence guard makes repeated mounts safe.
 */
export function injectStyles(): void {
  if (typeof document === 'undefined') return
  const tagId = `style-plugin-${PLUGIN_ID}`
  if (document.getElementById(tagId) !== null) return
  const tag = document.createElement('style')
  tag.id = tagId
  tag.dataset.plugin = PLUGIN_ID
  tag.textContent = CSS
  document.head.appendChild(tag)
}
