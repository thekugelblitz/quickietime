import assert from 'node:assert/strict';
import { test } from 'node:test';
import { app } from '../src/server/app';
import { googleCallback } from '../lib/server/google-oauth';
import { sqlite } from '../lib/server/database';
import { hash, sessionUser } from '../lib/server/session';
import { saveSettings } from '../lib/server/settings';

process.env.NODE_ENV = 'test';
process.env.SITE_URL = 'https://qtai.click';
process.env.DATABASE_PATH = ':memory:';
process.env.SETTINGS_ENCRYPTION_KEY = 'a'.repeat(64);
delete process.env.GOOGLE_CLIENT_ID;
delete process.env.GOOGLE_CLIENT_SECRET;

const site = 'https://qtai.click';
const start = '/api/auth/google?return_to=%2Fdashboard';

test('Google sign-in routes are registered, state is browser-bound and a verified identity creates a session', async () => {
  assert.deepEqual(await (await app.request(site + '/api/auth/config')).json(), { googleAuthEnabled: false });
  assert.match((await app.request(site + start)).headers.get('location')!, /google_not_configured/);
  saveSettings({ GOOGLE_CLIENT_ID: 'test-client', GOOGLE_CLIENT_SECRET: 'test-secret' });
  assert.deepEqual(await (await app.request(site + '/api/auth/config')).json(), { googleAuthEnabled: true });
  const www = await app.request('https://www.qtai.click' + start);
  assert.equal(www.headers.get('location'), site + start);
  assert.equal(www.headers.get('set-cookie'), null);
  const response = await app.request(site + start);
  assert.equal(response.status, 302);
  const google = new URL(response.headers.get('location')!);
  assert.equal(google.origin, 'https://accounts.google.com');
  const callback = google.searchParams.get('redirect_uri')!;
  assert.equal(callback, site + '/api/auth/callback/google');
  const callbackURL = callback + '?code=example-code&state=' + google.searchParams.get('state');
  assert.match(response.headers.get('set-cookie')!, /HttpOnly; SameSite=Lax;.*Secure/);
  const flowCookie = response.headers.get('set-cookie')!.split(';')[0];
  const wrong = await app.request(callbackURL);
  assert.match(wrong.headers.get('location')!, /google_expired/);

  let calls = 0;
  const fetchGoogle: typeof fetch = async (url, init) => {
    calls++;
    if (calls === 1) {
      assert.equal(url, 'https://oauth2.googleapis.com/token');
      const body = init?.body as URLSearchParams;
      const verifier = body.get('code_verifier')!;
      assert.equal(Buffer.from(hash(verifier), 'hex').toString('base64url'), google.searchParams.get('code_challenge'));
      assert.equal(body.get('redirect_uri'), callback);
      return Response.json({ access_token: 'mock-access-token' });
    }
    assert.equal(url, 'https://openidconnect.googleapis.com/v1/userinfo');
    return Response.json({ sub: 'verified-user', email: 'tester@gmail.com', email_verified: true });
  };
  const request = new Request(callbackURL, { headers: { cookie: flowCookie } });
  const done = await googleCallback(request, fetchGoogle);
  assert.equal(done.headers.get('location'), site + '/dashboard');
  const cookies = done.headers.getSetCookie();
  assert.equal(cookies.length, 2);
  assert.match(cookies[0], /Max-Age=0/);
  assert.equal(sessionUser(cookies[1])?.email, 'tester@gmail.com');
  assert.match((await googleCallback(request, fetchGoogle)).headers.get('location')!, /google_expired/);
  assert.equal(calls, 2);
  assert.equal(sqlite().prepare('SELECT count(*) AS n FROM google_oauth_flows').get()?.n, 0);
});

test('Google callback does not attach an unverified or non-authoritative email to an account', async () => {
  for (const email_verified of [false, true]) {
    const startResponse = await app.request(site + start);
    const query = new URL(startResponse.headers.get('location')!).searchParams;
    const request = new Request(query.get('redirect_uri')! + '?code=mock&state=' + query.get('state'), {
      headers: { cookie: startResponse.headers.get('set-cookie')!.split(';')[0] },
    });
    const result = await googleCallback(request, async url => String(url).endsWith('/token')
      ? Response.json({ access_token: 'mock' })
      : Response.json({ sub: 'another-user', email: 'tester@example.com', email_verified }));
    assert.match(result.headers.get('location')!, email_verified ? /google_use_email/ : /google_failed/);
    assert.equal(result.headers.getSetCookie().length, 1);
    assert.equal(sqlite().prepare('SELECT count(*) AS n FROM accounts').get()?.n, 1);
  }
});
