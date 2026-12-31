/** Home screen icons, drawn from the favicon. */

/** The sizes to draw: 180 for iOS, 192 and 512 for the web manifest. */
export const ICONS = { 'apple-touch-icon': 180, 'icon-192': 192, 'icon-512': 512 } as const;

/**
 * The favicon without its rounded corners. Phones cut their own shape out of a
 * home screen icon, and iOS fills see-through corners with black.
 */
export const fullBleed = (svg: string) => svg.replace(/(<rect\b[^>]*?)\s+rx="[^"]*"/, '$1');
