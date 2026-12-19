/**
 * The runner game's pixel art: sprites as rows of characters ('.' is see-through, every other
 * character is a colour) and the colours and scenery for each site theme. One character is one
 * world unit, so the runner is RUN.PW by RUN.PH and the obstacles match partBox.
 */

export type Theme = 'dark' | 'light';

// Aditya in pixels: curly hair, glasses, beard, a lavender tee.
const HEAD = ['...h.hh.h...', '..hhhHhhhh..', '.hhhhhhhHhh.', 'hhHhhhhhhhhh', 'hhhsssssshhh', 'hhffffffffhh', 'hhfgGffgGfhh', 'hhsfsSSsfshh', '.hssbbbbssh.', '..bbbbbbbb..'];
const DEAD_HEAD = HEAD.map((row, i) => (i === 6 ? 'hhfxxffxxfhh' : row));
const BODY = ['.cccnccnccc.', 'sccccccccccs', '.cCccccccCc.', '..pppppppp..'];
const LEGS = { a: ['..pp...pp...', '.kk.....kk..'], b: ['....pppp....', '....kk.kk...'], up: ['..pp....pp..', '..kk....kk..'] };

export const SPRITES = {
  run1: [...HEAD, ...BODY, ...LEGS.a],
  run2: [...HEAD, ...BODY, ...LEGS.b],
  jump: [...HEAD, ...BODY, ...LEGS.up],
  dead: [...DEAD_HEAD, ...BODY, ...LEGS.a],
  bug1: ['...RRRR..', '..RRRRRR.', 'rwRRRRRRR', 'rrRRRRRRR', '.r.r.r.r.', 'r.r.r.r..'],
  bug2: ['...RRRR..', '..RRRRRR.', 'rwRRRRRRR', 'rrRRRRRRR', '.r.r.r.r.', '..r.r.r.r'],
  crate: ['EEEEEEEEEE', 'EeeeeeeeeE', 'EeeeEEeeeE', 'EeeeEEeeeE', 'EeeeEEeeeE', 'EeeeEEeeeE', 'EeeeeeeeeE', 'EeeeEEeeeE', 'EeeeeeeeeE', 'EEEEEEEEEE'],
  moon: ['...MMM...', '.MMMM....', '.MMM.....', 'MMM......', 'MMM......', 'MMM......', '.MMM.....', '.MMMM....', '...MMM...'],
  sun: ['...YYY...', '.YYYYYYY.', '.YYYYYYY.', 'YYYYYYYYY', 'YYYYYYYYY', 'YYYYYYYYY', '.YYYYYYY.', '.YYYYYYY.', '...YYY...'],
} satisfies Record<string, string[]>;

const DARK: Record<string, string> = {
  h: '#2f253f', H: '#4a3d66', s: '#c68a62', S: '#a8714e', f: '#0a0810', g: '#d9d3ff', G: '#9d93e8',
  b: '#2a1f2a', x: '#ff7d93', c: '#8b7ef2', C: '#6a5ed6', n: '#ece9ff', p: '#463d6e', k: '#ebe8ff',
  R: '#ff7d93', r: '#c4506a', w: '#fff3f5', E: '#ff7d93', e: '#2b0f18', M: '#ebe8ff', Y: '#fbbf24',
};
// On the pale sky the bugs and crates need deeper reds, and the shoes go dark so the feet don't vanish.
const LIGHT: Record<string, string> = { ...DARK, R: '#d93a58', r: '#9f2540', x: '#d93a58', E: '#d93a58', e: '#fde4ea', k: '#2a2440' };

/** Sprite character to colour, for a theme. */
export const colours = (theme: Theme) => (theme === 'light' ? LIGHT : DARK);

export interface Scene { sky: string; skyline: string; window: string; ground: string; pebble: string; star: string; glow: string; sky2: 'moon' | 'sun' }

const SCENES: Record<Theme, Scene> = {
  dark: { sky: '#07060d', skyline: '#110e1f', window: '#413b67', ground: '#4f497a', pebble: '#28272f', star: '#f4f2ff', glow: 'rgba(167,155,255,0.55)', sky2: 'moon' },
  light: { sky: '#eeebfb', skyline: '#dcd6f7', window: '#b7acf2', ground: '#8f84d9', pebble: '#cdc7e8', star: '#b3a9ee', glow: 'rgba(109,90,230,0.35)', sky2: 'sun' },
};

/** The scenery's colours for a theme: hex, except the glow, which is an rgba() for a canvas shadow. */
export const scene = (theme: Theme) => SCENES[theme];
