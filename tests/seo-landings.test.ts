import { searchIntents } from '../lib/search-intents';
import { searchGuides } from '../lib/search-guides';
import { toolCatalog } from '../lib/config';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';
import { app } from '../src/server/app';
import { defaultBrief, inputLimit } from '../lib/config';
import { landingToolIds, toolLandings } from '../lib/tool-landings';
import { trackToolEvent } from '../src/lib/tool-analytics';
import { englishPractice, voiceRounds } from '../lib/english-practice';

Object.assign(process.env, { NODE_ENV: 'test' });
process.env.DATABASE_PATH = ':memory:';
process.env.SITE_URL = 'https://qtai.click';
process.env.AI_PROVIDER = 'openai';
process.env.AI_MODEL = 'test-only';
process.env.OPENAI_API_KEY = 'test-only';

test('all three landing tools use the same bounded generation API and both voice modes reach the provider', async (t) => {
  const cases = [
    ...toolLandings['active-voice'].examples.map(example => ({ tool: 'active-voice' as const, example })),
    ...(['reply', 'polite-declines'] as const).map(tool => ({ tool, example: toolLandings[tool].examples[0] })),
  ];
  let call = 0;
  t.mock.method(globalThis, 'fetch', async (url: RequestInfo | URL, init?: RequestInit) => {
    assert.equal(url, 'https://api.openai.com/v1/chat/completions', 'Provider is entirely mocked');
    const { tool, example } = cases[call++];
    const body = JSON.parse(String(init?.body));
    const brief = JSON.parse(body.messages[1].content).brief;
    assert.equal(brief.idea, example.input);
    assert.equal(brief.tool, tool);
    if (tool === 'active-voice') {
      assert.match(body.messages[0].content, example.direction === 'active-to-passive' ? /Convert active voice to passive voice/ : /Convert passive voice to active voice/);
      assert.match(body.messages[0].content, /Do not invent a person or team/);
    }
    return Response.json({ choices: [{ message: { content: JSON.stringify({
      results: [{ text: example.output, style: ['Clear'], confidence: 0.9, angle: 'Illustrative result' }],
    }) } }] });
  });
  for (const [index, { tool, example }] of cases.entries()) {
    assert(example.input.length <= inputLimit(tool, false));
    const response = await app.request('https://qtai.click/api/generate', {
      method: 'POST', headers: { Origin: 'https://qtai.click', 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...defaultBrief(tool), idea: example.input, context: example.context, voiceDirection: example.direction }),
    });
    const body = await response.json();
    assert.equal(response.status, 200, JSON.stringify(body.error || {}));
    assert.equal(body.entry.results[0].text, example.output);
    assert.equal(body.entry.brief.voiceDirection, example.direction);
    assert.equal(body.remaining, 4 - index);
  }
  assert.equal(call, 5);
  const limited = await app.request('https://qtai.click/api/generate', {
    method: 'POST', headers: { Origin: 'https://qtai.click', 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...defaultBrief('reply'), idea: 'Please confirm.', voiceDirection: undefined }),
  });
  assert.equal(limited.status, 429);
  assert.equal(call, 5);
});

test('analytics events require consent and only include fixed fields on eligible landing pages', () => {
  const page = { location: { hostname: 'qtai.click', pathname: '/tools/reply' }, dataLayer: [] };
  let optedIn = false;
  let hasControl = true;
  const emit = (event: string, tool: string) => runInNewContext(
    '(' + trackToolEvent.toString() + ')(event, tool)',
    { window: page, event, tool, isLandingTool: (id: string) => landingToolIds.some(tool => tool === id),
      localStorage: { getItem: () => optedIn ? 'yes' : null }, document: { querySelector: () => hasControl ? {} : null } },
  );
  emit('qt_tool_result_copied', 'reply');
  optedIn = true;
  hasControl = false;
  emit('qt_tool_result_copied', 'reply');
  hasControl = true;
  emit('qt_tool_result_copied', 'active-voice');
  emit('arbitrary_event', 'reply');
  assert.equal(page.dataLayer.length, 0);
  emit('qt_tool_generation_completed', 'reply');
  assert.equal(JSON.stringify(page.dataLayer), JSON.stringify([{ event: 'qt_tool_generation_completed', tool_id: 'reply', tool_surface: 'landing' }]));
});

test('published HTML has visible task forms and examples, self-canonicals, crawlable links and a sitemap entry', () => {
  const read = (path: string) => readFileSync('dist/' + path, 'utf8');
  for (const tool of landingToolIds) {
    const path = '/tools/' + tool;
    const html = read(path.slice(1) + '/index.html');
    assert.match(html, /<title>[^<]+QuickieTime<\/title>/);
    assert.equal((html.match(/<h1[\s>]/g) || []).length, 1);
    assert(html.includes('rel="canonical" href="https://qtai.click' + path + '"'));
    assert(html.includes('id="qt-landing-input"'));
    assert(html.includes('id="try-tool"'));
    assert(html.includes('id="tool-examples-heading"'));
    assert(!html.includes('noindex'));
    assert(read('sitemap.xml').includes('<loc>https://qtai.click' + path + '</loc>'));
    assert(read('index.html').includes('href="' + path + '"'));
    for (const { href } of toolLandings[tool].related) assert(html.includes('href="' + href + '"'));
  }
  assert(read('tools/active-voice/index.html').includes('value="active-to-passive"'));
  assert(read('tools/rewrite/index.html').includes('Try the active and passive voice converter'));
});

test('English homework practice ships with a complete no-login exercise and no analytics loader', () => {
  const path = englishPractice.path;
  const html = readFileSync('dist' + path + '/index.html', 'utf8');
  const questions = voiceRounds.flatMap(round => [...round.questions]);
  assert.equal(questions.length, 8);
  assert.match(html, /<title>English Practice: Active and Passive Voice — QuickieTime<\/title>/);
  assert(html.includes('rel="canonical" href="https://qtai.click' + path + '"'));
  assert(!html.includes('noindex'));
  assert.doesNotMatch(html, /data-analytics-preference|googletagmanager\.com|<form[\s>]/);
  assert.equal((html.match(/<details data-hint/g) || []).length, questions.length);
  const cards = Array.from(html.matchAll(/<fieldset data-question data-answer="(\d+)"[^>]*>([\s\S]*?)<\/fieldset>/g));
  assert.equal(cards.length, questions.length);
  for (const [index, [, answer, card]] of cards.entries()) {
    assert.equal(Number(answer), questions[index].answer);
    assert(card.includes(`name="voice-question-${index + 1}" value="${answer}"`));
    assert(card.includes('Answer and explanation'));
  }
  assert(html.includes('href="/tools/active-voice#try-tool"'));
  for (const index of ['guides/index.html', 'tools/active-voice/index.html']) {
    assert(readFileSync('dist/' + index, 'utf8').includes('href="' + path + '"'));
  }
  const sitemap = readFileSync('dist/sitemap.xml', 'utf8');
  assert.equal(sitemap.split('<loc>https://qtai.click' + path + '</loc>').length - 1, 1);
  assert(readFileSync('dist/llms.txt', 'utf8').includes('https://qtai.click' + path));
});


test('every catalog entry has a distinct search title, visible task question and a path to the tool', () => {
  assert.deepEqual(Object.keys(searchIntents).sort(), toolCatalog.map(t => t.id).sort());
  const titles = new Set<string>();
  const sitemap = readFileSync('dist/sitemap.xml', 'utf8');
  const escape = (s: string) => s.replaceAll('&', '&amp;');
  for (const {id} of toolCatalog) {
    const html = readFileSync('dist/tools/' + id + '/index.html', 'utf8');
    const intent = searchIntents[id];
    assert(html.includes('<title>' + escape(intent.title) + ' | QuickieTime</title>'),id);
    assert(html.includes(escape(intent.question)),id);
    assert(html.includes('id="try-tool"') || html.includes('href="/?tool=' + id + '"'),id);
    assert(sitemap.includes('<loc>https://qtai.click/tools/' + id + '</loc>'));
    titles.add(intent.title);
  }
  assert.equal(titles.size,toolCatalog.length);
  for (const guide of searchGuides) {
    const url = '/guides/' + guide.slug;
    const html = readFileSync('dist' + url + '/index.html','utf8');
    assert(html.includes('rel="canonical" href="https://qtai.click' + url + '"'));
    assert(html.includes('href="/tools/' + guide.tool + '"'));
    assert(sitemap.includes('<loc>https://qtai.click' + url + '</loc>'));
    assert(readFileSync('dist/tools/' + guide.tool + '/index.html','utf8').includes('href="' + url + '"'));
  }
});

test('every public sitemap URL has concise, distinct search metadata and its own canonical', () => {
  const sitemap = readFileSync('dist/sitemap.xml', 'utf8');
  const paths = Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g), ([, url]) => new URL(url).pathname);
  assert(paths.length > 50, 'Verify beyond the OpenSEO crawl cap');
  const pageTitles = new Set<string>();
  for (const path of paths) {
    const html = readFileSync('dist' + (path === '/' ? '' : path) + '/index.html', 'utf8');
    const title = html.match(/<title>([^<]+)<\/title>/)?.[1]?.replace(/&(?:amp|quot|#39|#x27);/g, 'x');
    assert(title && title.length <= 60, path);
    assert(!pageTitles.has(title), path);
    pageTitles.add(title);
    assert(html.includes('rel="canonical" href="https://qtai.click' + (path === '/' ? '' : path) + '"'), path);
    assert(!html.includes('noindex'), path);
    const description = html.match(/<meta name="description" content="([^"]+)"/)?.[1]?.replace(/&(?:amp|quot|#39|#x27);/g, 'x');
    assert(description && description.length <= 160, path);
    if (path === '/') assert(description.length >= 70, path);
  }
});
