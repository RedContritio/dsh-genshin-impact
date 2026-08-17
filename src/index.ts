/**
 * Genshin Impact floating-ad plugin, node half.
 *
 * Pure client UI plugin: the empty apply exists so the host Loader can create
 * the `dsh.client` row (keeping its fiber live for the client-modules scan).
 * The browser half ships via `exports["./client"]`, discovered through the
 * package.json `dsh.client` declaration.
 */

/** Host plugin body — no host-side behavior for this surface plugin. */
export function apply(): void {}
