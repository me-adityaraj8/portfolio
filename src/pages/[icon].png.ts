/** Home screen icons, drawn from the favicon at build time. */
import type { APIRoute, GetStaticPaths } from 'astro';
import { Resvg } from '@resvg/resvg-js';
import favicon from '../../public/favicon.svg?raw';
import { ICONS, fullBleed } from '../lib/icon';

export const getStaticPaths = (() =>
  Object.entries(ICONS).map(([icon, size]) => ({ params: { icon }, props: { size } }))) satisfies GetStaticPaths;

export const GET: APIRoute = ({ props }) => {
  const png = new Resvg(fullBleed(favicon), { fitTo: { mode: 'width', value: props.size as number } }).render().asPng();
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
