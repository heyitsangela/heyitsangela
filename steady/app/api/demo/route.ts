import { env } from 'cloudflare:workers';
import type { D1Database } from '@cloudflare/workers-types';
import { act, seed, snapshot, readProfile, RuleError, type State } from '../../../lib/model';

type Row = { version: number; state: string };
const db = () => (env as unknown as { DB: D1Database }).DB;
const headers = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
const json = (body: unknown, status = 200, cookie?: string) => new Response(JSON.stringify(body), { status, headers: { ...headers, ...(cookie ? { 'Set-Cookie': cookie } : {}) } });
function session(request: Request) { const match = request.headers.get('cookie')?.match(/(?:^|;\s*)steady_demo=([a-f0-9-]{36})(?:;|$)/); return match?.[1]; }
function cookie(request: Request, key: string) { return `steady_demo=${key}; Path=/; HttpOnly; SameSite=Strict; Max-Age=604800${new URL(request.url).protocol === 'https:' ? '; Secure' : ''}`; }
async function load(key: string): Promise<Row> {
  const row = await db().prepare('SELECT version, state FROM demo_spaces WHERE id = ?').bind(key).first<Row>();
  if (row) return row;
  await db().prepare('INSERT OR IGNORE INTO demo_spaces (id, version, state) VALUES (?, 0, ?)').bind(key, JSON.stringify(seed())).run();
  return (await db().prepare('SELECT version, state FROM demo_spaces WHERE id = ?').bind(key).first<Row>())!;
}
export async function GET(request: Request) {
  const key = session(request) || crypto.randomUUID();
  try {
    const row = await load(key); const s = JSON.parse(row.state) as State;
    const url = new URL(request.url), actor = url.searchParams.get('actor') || 'maya';
    const target = url.searchParams.get('profile');
    const result = target ? readProfile(s, actor, target) : snapshot(s, actor);
    return json(result, 200, cookie(request, key));
  } catch (e) { return json({ error: e instanceof RuleError ? e.message : 'The demo could not load. Please try again.' }, e instanceof RuleError ? e.status : 500, cookie(request, key)); }
}
export async function POST(request: Request) {
  const key = session(request);
  if (!key) return json({ error: 'Open the demo before making changes.' }, 401);
  if (request.headers.get('origin') !== new URL(request.url).origin) return json({ error: 'This request must come from your demo.' }, 403);
  if (!request.headers.get('content-type')?.includes('application/json')) return json({ error: 'Send JSON.' }, 415);
  if (Number(request.headers.get('content-length') || 0) > 20000) return json({ error: 'That request is too large.' }, 413);
  try {
    const raw = await request.text(); if (raw.length > 20000) return json({ error: 'That request is too large.' }, 413);
    const { actor, action, ...input } = JSON.parse(raw);
    for (let attempt = 0; attempt < 5; attempt++) {
      const row = await load(key); const current = JSON.parse(row.state) as State;
      snapshot(current, actor); // Validate the selected synthetic demo role before any mutation.
      const next = act(current, actor, action, input);
      const result = await db().prepare('UPDATE demo_spaces SET state = ?, version = version + 1 WHERE id = ? AND version = ?').bind(JSON.stringify(next), key, row.version).run();
      if (result.meta.changes === 1) return json(snapshot(next, actor), 200);
    }
    return json({ error: 'Another action just completed. Refresh and try again.' }, 409);
  } catch (e) { return json({ error: e instanceof RuleError ? e.message : e instanceof SyntaxError ? 'Check the submitted data.' : 'That change could not be saved. Try again.' }, e instanceof RuleError ? e.status : e instanceof SyntaxError ? 400 : 500); }
}
