import type { APIRoute } from 'astro';
import { siteUrl } from '@/lib/site';
import { articles, faqItems } from '@/lib/content';
import { toolCatalog } from '@/lib/config';
import { utilityCatalog, utilityUrl } from '@/lib/utilities';
import { searchIntents } from '@/lib/search-intents';
import { guides } from '@/lib/tool-guides';
import { toolSeo } from '@/lib/seo';
import { englishPractice, voiceRounds } from '@/lib/english-practice';

export const GET: APIRoute = async () => {
  const text =
    `# QuickieTime public tool catalog and writing guidance\n\nSource: ${siteUrl}\n\n` +
    `Public catalog: ${toolCatalog.length} AI tools and ${utilityCatalog.length} free browser utilities. AI examples are editorial illustrations. All free utilities execute locally without a provider request.\n\n` +
    '# AI tools\n\n' +
    toolCatalog.map(t => {
      const intent = searchIntents[t.id];
      const guide = guides[t.id];
      const detail = toolSeo[t.id];
      return `## ${t.name}\nSource: ${siteUrl}/tools/${t.id}\n\n${t.description}\nLength: ${detail.limit}\n\n${intent.question}\n${intent.answer}\n\nExample input: ${t.example}\nIllustrative output: ${guide.output}\n\nReview: ${guide.note}`;
    }).join('\n\n---\n\n') +
    '\n\n# Free browser utilities\n\n' +
    utilityCatalog.map(t =>
      `## ${t.name}\nSource: ${siteUrl}${utilityUrl(t.id)}\n\n${t.description}\n\n${t.question}\n${t.answer}\n\nExample input: ${t.example}\nResult: ${t.output}`
    ).join('\n\n---\n\n') +
    '\n\n# Practical guides\n\n' +
    articles.map(a =>
      `## ${a.title}\nSource: ${siteUrl}/guides/${a.slug}\n\n${a.intro}\n\n` +
      a.sections.map(s => `### ${s.heading}\n\n${s.body.join('\n\n')}${s.example ? '\n\nIllustrative example:\n' + s.example : ''}`).join('\n\n') +
      '\n\nReview checklist:\n' + a.checklist.map(x => '- ' + x).join('\n') +
      (a.sources?.length ? '\n\nReferences:\n' + a.sources.map(s => `- ${s.title}: ${s.href}`).join('\n') : '')
    ).join('\n\n---\n\n') +
    `\n\n## ${englishPractice.title}\nSource: ${siteUrl}${englishPractice.path}\n\n${englishPractice.description}\n\n` +
    voiceRounds.map(round => `### ${round.title}\n\n` + round.questions.map(q =>
      `${q.prompt}\n${q.sentence}\nAnswer: ${q.choices[q.answer]}\nExplanation: ${q.explanation}`
    ).join('\n\n')).join('\n\n') +
    '\n\n# Frequently asked questions\n\n' +
    faqItems.map(([q, a]) => `## ${q}\n${a}`).join('\n\n');

  return new Response(text, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
