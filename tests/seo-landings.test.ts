import { countCharacters, fitsCharacterLimit } from '../lib/character-count';
import { inputSchema, outputBudget } from '../lib/config';
import { createProvider } from '../lib/server/provider';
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


test('X weighted counting recognizes long URLs, emoji sequences, CJK, and exact limits', () => {
  assert.equal(countCharacters('a'.repeat(280),true),280);
  assert(fitsCharacterLimit('a'.repeat(280),280,true));
  assert(!fitsCharacterLimit('a'.repeat(281),280,true));
  assert.equal(countCharacters('你好',true),4);
  assert.equal(countCharacters('👩‍💻',true),2);
  assert.equal(countCharacters('https://example.com/'+'a'.repeat(100),true),23);
  assert.equal(countCharacters('é',true),1);
  assert.equal(countCharacters('A 😀\n'),4);
  assert(!fitsCharacterLimit('你好',3,true));
  assert(fitsCharacterLimit('a'.repeat(500),500,true));
  assert(!fitsCharacterLimit('a\uFFFE',280,true));
});

test('character targets are validated and provider returns only complete drafts that fit', async () => {
  assert(!inputSchema.safeParse({...defaultBrief('tweet-writer'),idea:'Post',maxCharacters:2001}).success);
  assert(!inputSchema.safeParse({...defaultBrief('tweet-writer'),idea:'Post',maxCharacters:2.5}).success);
  assert.equal(outputBudget(defaultBrief('tweet-writer'),false).characters,280);
  assert.equal(outputBudget({...defaultBrief('shorten-text'),maxCharacters:50},false).characters,50);
  const mock = (responses: string[]) => {
    let calls = 0;
    const prompts: string[] = [];
    const provider = createProvider({AI_PROVIDER:'openai',OPENAI_API_KEY:'test-only'}, async (_url,init) => {
      prompts.push(JSON.parse(String(init?.body)).messages[0].content);
      const text = responses[calls++];
      return Response.json({choices:[{message:{content:JSON.stringify({results:[{text,style:['Clear'],angle:'Draft',confidence:0.9}]})}}]});
    });
    return {provider,prompts,calls:()=>calls};
  };
  const x = mock(['你好你好你好', '你好']);
  const tweet = {...defaultBrief('tweet-writer'),idea:'Say hello in Chinese',maxCharacters:4};
  assert.equal((await x.provider.generateTaglines(tweet,false))[0].text,'你好');
  assert.equal(x.calls(),2);
  assert.match(x.prompts[0], /X weighted counting/);
  assert.match(x.prompts[1], /"characters":12/);
  const url = 'https://example.com/'+'a'.repeat(100);
  const links = mock([url]);
  assert.equal((await links.provider.generateTaglines({...tweet,maxCharacters:23},false))[0].text,url);
  assert.equal(links.calls(),1);
  const short = mock(['Too many characters','Short']);
  const brief = {...defaultBrief('shorten-text'),idea:'Please make this message much shorter.',maxCharacters:5};
  assert.equal((await short.provider.generateTaglines(brief,false))[0].text,'Short');
  assert.equal(short.calls(),2);
  const fail = mock(['Too long','Still too long']);
  await assert.rejects(fail.provider.generateTaglines(brief,false), {code:'OUTPUT_LIMIT'});
  assert.equal(fail.calls(),2);
});

test('both character-limit pages expose free counters and all editorial examples fit their budgets', () => {
  for (const tool of ['tweet-writer','shorten-text'] as const) {
    const html = readFileSync('dist/tools/'+tool+'/index.html','utf8');
    assert(html.includes('id="qt-max-characters"'));
    assert(html.includes('id="qt-output"'));
    assert(html.includes('Check as draft'));
    for (const example of toolLandings[tool].examples) {
      assert(fitsCharacterLimit(example.output,example.maxCharacters!,tool==='tweet-writer'),example.label);
    }
  }
});


test('generation endpoint stores the selected character ceiling and refunds an unrepairable draft', async t => {
  t.mock.method(globalThis, 'fetch', async (_url: RequestInfo | URL, init?: RequestInit) => {
    const prompt = JSON.parse(String(init?.body)).messages[0].content;
    const source = JSON.parse(JSON.parse(String(init?.body)).messages[1].content).brief;
    const text = source.idea === 'Write one word' ? 'Hi' : 'This output cannot fit';
    assert.match(prompt, /and 2 characters/);
    return Response.json({choices:[{message:{content:JSON.stringify({results:[{text,style:['Clear'],angle:'Draft',confidence:0.9}]})}}]});
  });
  // An isolated in-memory guest bucket, separate from the exhausted quota test above.
  const oldTrust = process.env.TRUST_PROXY;
  process.env.TRUST_PROXY = 'true';
  const run = (idea: string) => app.request('https://qtai.click/api/generate',{
    method:'POST',headers:{Origin:'https://qtai.click','Content-Type':'application/json','X-Real-IP':'192.0.2.81'},
    body:JSON.stringify({...defaultBrief('tweet-writer'),idea,maxCharacters:2})
  });
  try {
    const good = await run('Write one word');
    assert.equal(good.status,200);
    const body = await good.json();
    assert.equal(body.entry.brief.maxCharacters,2);
    assert.equal(body.entry.results[0].text,'Hi');
    assert.equal(body.remaining,4);
    const bad = await run('Write a long post');
    assert.equal(bad.status,502);
    assert.equal((await bad.json()).error.code,'OUTPUT_LIMIT');
    const next = await run('Write one word');
    assert.equal(next.status,200);
    assert.equal((await next.json()).remaining,3);
  } finally {
    if(oldTrust === undefined) delete process.env.TRUST_PROXY; else process.env.TRUST_PROXY = oldTrust;
  }
});
