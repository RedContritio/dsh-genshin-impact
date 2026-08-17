/**
 * Genshin floating-ad plugin, browser half: contributes the ad into the
 * frame-wide `shell.overlay` slot declared by `dsh-client-ui-layout`.
 *
 * `shell.overlay` is a list slot scoped to the root, so a fresh `id` is added
 * beside any shipped entries instead of replacing them — the additive seat for
 * exactly this kind of frame-wide surface.
 */

/**
 * Local minimal view of the DSH client context surface this plugin uses. Kept
 * local because the DSH workspace packages are not published to npm (a
 * standalone package cannot import their types); at runtime the real client
 * root context satisfies this shape.
 */
interface SlotOptions {
  name: string
  id: string
  order?: number
}

/** The subset of the slots service the ad needs. */
interface SlotsService {
  register(options: SlotOptions, component: unknown): () => void
  inject(name: string, factory: () => () => void): void
}

/** The client root context surface consumed by `apply`. */
interface ClientContext {
  slots: SlotsService
}

import { FloatingAd } from './FloatingAd.tsx'

/** Services required before the ad can mount (the slots registry). */
export const inject = ['slots']

/**
 * Client plugin body. `shell.overlay` is declared by `dsh-client-ui-layout`'s
 * root entry, and apply order is unconstrained, so register through
 * `slots.inject` to wait for (and roll back with) that declaration.
 * @param ctx - client root context.
 */
export function apply(ctx: ClientContext): void {
  ctx.slots.inject('shell.overlay', () => ctx.slots.register({
    name: 'shell.overlay',
    id: 'genshin-ad',
    order: 900,
  }, FloatingAd))
}
