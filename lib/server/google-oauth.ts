import { randomBytes, randomUUID } from 'node:crypto';
import { z } from 'zod';
import { sqlite } from './database';
import { setting } from './settings';
import { clientIp, createSession, hash, rateLimit, safeReturn } from './session';

const callbackPath = '/api/auth/callback/google';
const ttl = 600_000;
const cookieName = 'qt_google_flow';
const tokenPattern = /^[a-f0-9]{64}$/;
const identitySchema = z.object({
  sub: z.string().min(1).max(255),
  email: z.string().email().max(254),
  email_verified: z.literal(true),
  hd: z.string().min(1).optional(),
});

function canonicalOrigin() {
  const site = new URL(process.env.SITE_URL || 'https://qtai.click');
  if (site.protocol !== 'https:' && !(site.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(site.hostname))) {
    throw new Error('Google sign-in requires an HTTPS site URL.');
  }
  return site;
}

function redirect(url: string, cookies: string[] = []) {
  const headers = new Headers({ Location: url, 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' });
  for (const cookie of cookies) headers.append('Set-Cookie', cookie);
  return new Response(null, { status: 302, headers });
}

function flowCookie(value: string, site: URL) {
  return `${cookieName}=${value}; Path=/api/auth/; HttpOnly; SameSite=Lax; Max-Age=${value ? ttl / 1000 : 0}${site.protocol === 'https:' ? '; Secure' : ''}`;
}

function returnTo(raw: string) {
  if (raw.length > 1024 || /[\\\x00-\x1f\x7f]/.test(raw)) return '/?resume=1';
  const path = safeReturn(raw);
  return path.startsWith('/api/') ? '/?resume=1' : path;
}

export function googleConfigured() {
  return Boolean(setting('GOOGLE_CLIENT_ID') && setting('GOOGLE_CLIENT_SECRET'));
}

export function googleStart(request: Request) {
  const site = canonicalOrigin();
  const url = new URL(request.url);
  const next = returnTo(url.searchParams.get('return_to') || '/?resume=1');
  if (url.hostname === 'www.' + site.hostname) {
    return redirect(site.origin + '/api/auth/google?' + new URLSearchParams({ return_to: next }));
  }
  if (!googleConfigured()) return redirect(site.origin + '/auth?error=google_not_configured');
  if (!rateLimit('google:start:' + hash(clientIp(request)), 20, 60_000)) {
    return redirect(site.origin + '/auth?error=google_rate_limited');
  }
  const state = randomBytes(32).toString('hex');
  const browser = randomBytes(32).toString('hex');
  const verifier = randomBytes(32).toString('base64url');
  const db = sqlite();
  db.prepare('DELETE FROM google_oauth_flows WHERE expires_at <= ?').run(Date.now());
  db.prepare('INSERT INTO google_oauth_flows VALUES (?,?,?,?,?)')
    .run(hash(state), hash(browser), verifier, next, Date.now() + ttl);
  const google = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  google.search = new URLSearchParams({
    client_id: setting('GOOGLE_CLIENT_ID'), redirect_uri: site.origin + callbackPath,
    response_type: 'code', scope: 'openid email', state,
    code_challenge: Buffer.from(hash(verifier), 'hex').toString('base64url'),
    code_challenge_method: 'S256', prompt: 'select_account',
  }).toString();
  return redirect(google.href, [flowCookie(browser, site)]);
}

export async function googleCallback(request: Request, transport: typeof fetch = fetch) {
  const site = canonicalOrigin();
  const query = new URL(request.url).searchParams;
  const state = query.get('state') || '';
  const code = query.get('code') || '';
  const browser = request.headers.get('cookie')?.split(';').map(x => x.trim())
    .find(x => x.startsWith(cookieName + '='))?.slice(cookieName.length + 1) || '';
  const fail = (error: string, next = '/?resume=1') => redirect(
    site.origin + '/auth?' + new URLSearchParams({ error, return_to: next }),
    [flowCookie('', site)],
  );
  if (!tokenPattern.test(state) || !tokenPattern.test(browser)) return fail('google_expired');
  const db = sqlite();
  const flow = db.prepare('DELETE FROM google_oauth_flows WHERE state_hash=? AND browser_hash=? AND expires_at>? RETURNING verifier, return_to')
    .get(hash(state), hash(browser), Date.now());
  if (!flow) return fail('google_expired');
  const next = returnTo(String(flow.return_to));
  if (query.has('error')) return fail('google_cancelled', next);
  if (!code || code.length > 4096 || !googleConfigured()) return fail('google_failed', next);

  try {
    const token = await transport('https://oauth2.googleapis.com/token', {
      method: 'POST',
      redirect: 'error',
      signal: AbortSignal.timeout(12_000),
      body: new URLSearchParams({
        code, client_id: setting('GOOGLE_CLIENT_ID'),
        client_secret: setting('GOOGLE_CLIENT_SECRET'), redirect_uri: site.origin + callbackPath,
        grant_type: 'authorization_code', code_verifier: String(flow.verifier),
      }),
    });
    if (!token.ok) return fail('google_failed', next);
    const { access_token: accessToken } = await token.json();
    if (typeof accessToken !== 'string' || !accessToken) return fail('google_failed', next);
    const profile = await transport('https://openidconnect.googleapis.com/v1/userinfo', {
      headers: { Authorization: 'Bearer ' + accessToken },
      redirect: 'error',
      signal: AbortSignal.timeout(12_000),
    });
    if (!profile.ok) return fail('google_failed', next);
    const identity = identitySchema.parse(await profile.json());
    const email = identity.email.toLowerCase();
    db.exec('BEGIN IMMEDIATE');
    try {
      let account = db.prepare('SELECT a.id, a.suspended FROM google_identities g JOIN accounts a ON a.id=g.user_id WHERE g.subject=?')
        .get(identity.sub);
      if (!account) {
        // Google is authoritative for Gmail and managed Workspace addresses only.
        if (!email.endsWith('@gmail.com') && !identity.hd) {
          db.exec('ROLLBACK');
          return fail('google_use_email', next);
        }
        db.prepare('INSERT INTO accounts (id,email,created_at) VALUES (?,?,?) ON CONFLICT(email) DO NOTHING')
          .run(randomUUID(), email, new Date().toISOString());
        account = db.prepare('SELECT id, suspended FROM accounts WHERE email=?').get(email);
        if (!account || account.suspended || db.prepare('SELECT 1 FROM google_identities WHERE user_id=?').get(String(account.id))) {
          db.exec('ROLLBACK');
          return fail('google_use_email', next);
        }
        db.prepare('INSERT INTO google_identities (subject,user_id) VALUES (?,?)').run(identity.sub, String(account.id));
      }
      if (account.suspended) {
        db.exec('ROLLBACK');
        return fail('google_failed', next);
      }
      const session = createSession(String(account.id));
      db.exec('COMMIT');
      const cookie = `qt_session=${session}; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000${site.protocol === 'https:' ? '; Secure' : ''}`;
      return redirect(site.origin + next, [flowCookie('', site), cookie]);
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }
  } catch {
    return fail('google_failed', next);
  }
}
