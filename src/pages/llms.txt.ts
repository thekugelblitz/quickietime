import type { APIRoute } from 'astro';
import { utilityCatalog, utilityUrl } from '@/lib/utilities';
import { siteUrl } from '@/lib/site';
import { toolCatalog } from '@/lib/config';
import { allTools } from '@/lib/catalog';
import { articles, useCases } from '@/lib/content';
import { englishPractice } from '@/lib/english-practice';

export const GET: APIRoute = async () => {
  const text = `# QuickieTime

> QuickieTime provides ${allTools.length} focused tools: ${toolCatalog.length} AI tools and ${utilityCatalog.length} free browser-only utilities. Each AI tool has task-specific controls, free daily allowances and private saved work.

## AI tools
- [Browse all AI tools](${siteUrl}/tools)
${toolCatalog.map((t) => `- [${t.name}](${siteUrl}/tools/${t.id}): ${t.description}`).join('\n')}

## Free browser-only utilities
- [Browse all free utilities](${siteUrl}/utilities)
${utilityCatalog.map(t=>`- [${t.name}](${siteUrl}${utilityUrl(t.id)}): ${t.description}`).join('\n')}

These utilities process text locally; no login, credit or provider request is required.

## Writing guides
- [All practical guides](${siteUrl}/guides)
- [${englishPractice.title}](${siteUrl}${englishPractice.path}): ${englishPractice.description}
${articles.map((a) => `- [${a.title}](${siteUrl}/guides/${a.slug}): ${a.description}`).join('\n')}

## Workflows
${useCases.map((u) => `- [${u.title}](${siteUrl}/use-cases/${u.slug})`).join('\n')}

## Product and trust
- [Plans and limits](${siteUrl}/pricing)
- [FAQs](${siteUrl}/faq)
- [Examples](${siteUrl}/examples)
- [How it works](${siteUrl}/how-it-works)
- [About](${siteUrl}/about)
- [Privacy](${siteUrl}/privacy)
- [Terms](${siteUrl}/terms)
- [Refunds](${siteUrl}/refund-policy)
- [Responsible AI](${siteUrl}/responsible-ai)
- [Editorial policy](${siteUrl}/editorial-policy)
- [Contact](${siteUrl}/contact)
- [Full guide text](${siteUrl}/llms-full.txt)

## Accurate product facts
Guests receive 5 credits per day; verified-email accounts receive 20. Reset: midnight UTC.
A hosted generation or requested AI transformation costs one credit; failures are refunded. Signed-in users can configure an eligible bring-your-own-key (BYOK) provider in their dashboard and use their own provider quota. Manual editing, copying, downloads and version saves are free.
Taglines: 5, 10 or 16 words per idea. Headlines: 110 characters each. Email subjects: 70 characters each. X Tweet Writer defaults to 280 weighted characters and supports custom targets. Text Shortener supports custom targets up to 2,000 characters. X Thread Generator checks each numbered post against 280 weighted characters.
Long drafts/caption batches: 300 guest or 700 signed-in words total. Summaries are shorter than their source.
The summarizer uses pasted text only and does not fetch URLs. The site does not publish or send generated content for users.
Public examples are editorial illustrations, not testimonials or guaranteed output.
Optional one-time credit packs are configured by the operator. Purchased credits have no expiry and are used after daily free credits. Current prices are on the pricing page. No recurring subscriptions.
Only public editorial examples and tool descriptions are included here. Private account data and saved user generations are excluded.
`;

  return new Response(text, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
