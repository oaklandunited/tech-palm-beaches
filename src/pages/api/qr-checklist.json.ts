// Readiness self-check items, published for /api/report.php so the PHP mailer
// and the page always use the same wording.
import type { APIRoute } from 'astro';
import { checklist } from '../../data/quantum';
export const GET: APIRoute = () => new Response(JSON.stringify(checklist), { headers: { 'Content-Type': 'application/json' } });
