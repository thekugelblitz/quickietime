import { extraTools, getExtraTool } from '../lib/extra-tools';
import { utilityCatalog, utilityUrl } from '../lib/utilities';
import { runUtility, smsEstimate, lineDiff, convertTime } from '../lib/utility-engine';
import { validThread } from '../lib/thread';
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
    assert(read('index.html').includes('href="' + path + '"') || read('tools/index.html').includes('href="' + path + '"'));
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


test('all 43 added AI tasks have a usable option, bounded prompt, canonical page, and valid editorial result', async () => {
  assert.equal(extraTools.length,43);
  for (const tool of extraTools) {
    const brief = {...defaultBrief(tool.id),idea:tool.example,taskOption:tool.options[0]};
    assert(inputSchema.safeParse(brief).success,tool.id);
    assert.equal(outputBudget(brief,false).count,1,tool.id);
    assert(outputBudget(brief,false).words<=250,tool.id);
    assert.equal(brief.taskOption,tool.options[0]);
    let calls=0;
    const provider=createProvider({AI_PROVIDER:'openai',OPENAI_API_KEY:'test-only'},async (_url,init)=>{
      calls++;
      const payload=JSON.parse(String(init?.body));
      assert(payload.messages[0].content.includes(tool.instruction),tool.id);
      assert(payload.messages[0].content.includes(tool.options[0]),tool.id);
      return Response.json({choices:[{message:{content:JSON.stringify({results:[{text:tool.output,style:['Clear'],angle:'Example',confidence:0.9}]})}}]});
    });
    const generated=await provider.generateTaglines(brief,false);
    assert.equal(generated[0].text,tool.output,tool.id);
    assert.equal(calls,1,tool.id);
    const html=readFileSync('dist/tools/'+tool.id+'/index.html','utf8');
    assert(html.includes('id="qt-task-option"'),tool.id);
    if(tool.category==='Education & Learning') assert.doesNotMatch(html,/data-analytics-preference|googletagmanager\.com/);
  }
});

test('thread numbering and every full X post must fit; option-specific character targets are enforced',()=>{
  assert(validThread('1/3 One\n2/3 Two\n3/3 Three',3));
  assert(!validThread('1/3 One\n3/3 Two\n2/3 Three',3));
  assert(!validThread('1/3 '+ '好'.repeat(141)+'\n2/3 Two\n3/3 Three',3));
  assert(!validThread('1/3 One\n2/3 Two',3));
  assert.equal(outputBudget({...defaultBrief('seo-meta-description'),idea:'Tool'},false).characters,160);
  assert.equal(outputBudget({...defaultBrief('social-bio-shortener'),idea:'Profile',taskOption:'80'},false).characters,80);
  assert.equal(outputBudget({...defaultBrief('explain-100'),idea:'Concept'},false).characters,100);
});

test('every local utility works, has a canonical public page, and contains no analytics loader',()=>{
  const fixtures: Record<string,[string,any,(r:string)=>boolean]> = {
    'word-counter':['Hello world. This is a test.',{},r=>r.includes('6 words')],
    'case-converter':['hello WORLD',{mode:'Title case'},r=>r==='Hello World'],
    'whatsapp-formatter':['A meeting',{mode:'Bold'},r=>r==='*A meeting*'],
    'remove-duplicates':['a\nB\nA',{flag:true},r=>r==='a\nB'],
    'remove-line-breaks':['one\ntwo\n\nthree',{mode:'Keep paragraphs'},r=>r==='one two\n\nthree'],
    'text-compare':['one\ntwo',{secondary:'one\nthree'},r=>r==='  one\n- two\n+ three'],
    'text-cleaner':['  hello   world  \n\n\n next ',{},r=>r==='hello world\n\nnext'],
    'word-frequency':['Red blue red',{},r=>r.startsWith('red: 2')],
    'speech-duration':['One two three four five six seven eight nine ten',{number:120,extra:10},r=>r.includes('0m 15s')],
    'reading-time':['600',{mode:'Word count',number:200},r=>r.includes('3m 00s')],
    'sms-calculator':['a'.repeat(161),{},r=>r.includes('2 segment(s)')],
    'unicode-fonts':['Ab2',{mode:'Bold'},r=>r==='𝐀𝐛𝟐'],
    'text-repeater':['hello',{number:3,mode:'Comma'},r=>r==='hello, hello, hello'],
    'sort-lines':['item10\nitem2',{mode:'Natural'},r=>r==='item2\nitem10'],
    'keyword-density':['fast hosting fast hosting',{secondary:'fast hosting'},r=>r.includes('2 occurrence(s)')&&r.includes('100.00%')],
    'random-picker':['Alex\nSam\nAlex',{flag:true,number:2},r=>new Set(r.split('\n')).size===2&&r.includes('Alex')&&r.includes('Sam')],
    'nato-phonetic':['QTAI',{},r=>r==='Quebec Tango Alfa India'],
    'military-time':['3:30 PM',{mode:'To 24-hour'},r=>r==='1530 · 15:30']
  };
  const sitemap=readFileSync('dist/sitemap.xml','utf8');
  assert.equal(utilityCatalog.length,Object.keys(fixtures).length);
  for(const u of utilityCatalog){
    const [input,settings,check]=fixtures[u.id];
    const r=runUtility(u.id,input,settings);
    assert(check(r.text),u.id+': '+r.text);
    const path=utilityUrl(u.id);
    const html=readFileSync('dist'+path+'/index.html','utf8');
    assert(html.includes('id="utility-input"')&&html.includes('id="try-tool"'),u.id);
    assert(html.includes('rel="canonical" href="https://qtai.click'+path+'"'));
    assert(sitemap.includes('<loc>https://qtai.click'+path+'</loc>'));
    assert.doesNotMatch(html,/data-analytics-preference|googletagmanager\.com/);
  }
});

test('local utilities handle extended SMS symbols, Unicode, midnight/noon and safety limits',()=>{
  assert.equal(smsEstimate('^'.repeat(80)).units,160);
  assert.equal(smsEstimate('^'.repeat(81)).segments,2);
  assert.equal(smsEstimate('😀'.repeat(35)).segments,1);
  assert.equal(smsEstimate('😀'.repeat(36)).segments,2);
  assert.equal(convertTime('12 AM','To 24-hour'),'0000 · 00:00');
  assert.equal(convertTime('12:00 PM','To 24-hour'),'1200 · 12:00');
  assert.equal(convertTime('0000','To 12-hour'),'12:00 AM');
  assert.throws(()=>convertTime('25:00','To 12-hour'));
  assert.throws(()=>runUtility('text-repeater','a'.repeat(2000),{number:100}));
  assert.throws(()=>runUtility('random-picker','one',{number:2}));
  assert.throws(()=>lineDiff('x\n'.repeat(301),'y'));
  assert.equal(runUtility('text-cleaner','👩‍💻  hello',{flag:true}).text,'👩‍💻 hello');
});

test('studio and public catalog expose the same live tool count without legacy counts', async () => {
  const { allTools, allToolCategories } = await import('../lib/catalog');
  assert.equal(allTools.length, toolCatalog.length + utilityCatalog.length);
  assert.equal(new Set(allTools.map(t => t.id)).size, allTools.length);
  assert.equal(allTools.filter(t => t.category === 'Free utilities').length, utilityCatalog.length);
  assert(allToolCategories.includes('Free utilities'));
  const homepage = readFileSync('dist/index.html', 'utf8');
  assert.match(homepage, new RegExp(`Browse all ${allTools.length} tools`));
  assert.match(homepage, new RegExp(`${allTools.length} TOOLS · ${toolCatalog.length} AI`));
  assert.doesNotMatch(homepage, /All 50 Tools|50 SPECIALIZED AI MICRO-TOOLS|>50 Tools</);
});

test('all editorial guides are discoverable, useful and link to the correct AI or local tool', async () => {
  const { articles } = await import('../lib/content');
  const { getUtility } = await import('../lib/utilities');
  const read = (path: string) => readFileSync('dist' + path, 'utf8');
  const sitemap = read('/sitemap.xml');
  const guidesIndex = read('/guides/index.html');
  const summary = read('/llms.txt');
  const full = read('/llms-full.txt');
  for (const article of articles) {
    const path = '/guides/' + article.slug;
    const u = getUtility(article.tool);
    const toolPath = u ? utilityUrl(u.id) : '/tools/' + article.tool;
    const html = read(path + '/index.html');
    assert(html.includes('href="' + toolPath + '"'), path);
    assert(read(toolPath + '/index.html').includes('href="' + path + '"'), path);
    assert(guidesIndex.includes('href="' + path + '"'), path);
    assert(sitemap.includes('<loc>https://qtai.click' + path + '</loc>'), path);
    assert(summary.includes('https://qtai.click' + path), path);
    assert(full.includes('Source: https://qtai.click' + path), path);
    assert(html.includes('id="review-checklist"'), path);
    if (u) {
      assert(html.includes('href="' + toolPath + '#try-tool"'), path);
      assert.doesNotMatch(html, /googletagmanager\.com/);
    }
    for (const source of article.sources ?? []) {
      assert(html.includes('href="' + source.href + '"'), path);
      assert(full.includes(source.href), path);
    }
  }
  for (const tool of toolCatalog) {
    const url = 'https://qtai.click/tools/' + tool.id;
    assert(summary.includes(url), url);
    assert(full.includes('Source: ' + url), url);
  }
  for (const utility of utilityCatalog) {
    const url = 'https://qtai.click' + utilityUrl(utility.id);
    assert(summary.includes(url), url);
    assert(full.includes('Source: ' + url), url);
  }
  assert(summary.includes('https://qtai.click/llms-full.txt'));
  assert(read('/robots.txt').includes('Sitemap: https://qtai.click/sitemap.xml'));
});

test('plain-text sitemap lists the same unique canonical URLs as XML', () => {
  const xml = readFileSync('dist/sitemap.xml', 'utf8');
  const plain = readFileSync('dist/sitemap.txt', 'utf8');
  const xmlUrls = Array.from(xml.matchAll(/<loc>([^<]+)<\/loc>/g), ([, url]) => url);
  const textUrls = plain.trimEnd().split('\n');

  assert.equal(plain, textUrls.join('\n') + '\n');
  assert.deepEqual(textUrls, xmlUrls);
  assert.equal(new Set(textUrls).size, textUrls.length);
  for (const url of textUrls) {
    assert.equal(new URL(url).origin, 'https://qtai.click');
    assert.doesNotMatch(url, /[\s?#]/);
  }
});
