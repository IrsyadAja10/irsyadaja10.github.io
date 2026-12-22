import type { APIRoute } from 'astro';
import { studies } from '../data/projects';

export const GET: APIRoute = ({ site }) => {
  const pages = ['/', ...studies.map((p) => `/work/${p.id}/`)];
  const urls = pages.map((path) => `<url><loc>${new URL(path, site).href}</loc></url>`).join('');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>\n`);
};
