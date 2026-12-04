# Search opportunities for QuickieTime

Research date: **4 December 2026**. Use this memo to choose experiments. Numbers below refer to the owner's supplied Search Console screenshots or the named source; they are not keyword-volume estimates.

## What the site's own data actually shows

| Landing page | Observed impressions / clicks | Decision |
| --- | ---: | --- |
| /tools/active-voice | 611 / 0 | Keep one converter covering both directions. The query screenshot includes “passive to active voice converter free” and “active to passive converter.” Use the existing homework exercise for the distinct learning intent. |
| /tools/reply | 330 / 0 | Inspect the queries for this exact page before changing it again; professional email replies and appointment follow-ups are candidate intents, not confirmed query-level winners. |
| /tools/rewrite | 89 / 0 | Differentiate keeping meaning from shortening length or changing tone. |
| /tools/translate-snippet | 69 / 0 | Test short-message translation wording rather than promising document or website translation. |
| /tools/analogies | 58 / 1 | Offer one concept for two audiences, with a note on where the comparison stops working. |
| /tools/polite-declines | 14 / 2 | Small but positive click signal: pair the generator with a practical article about declining a meeting. |
| /tools/resume-bullets | 9 / 1 | Test a guide about describing work without inventing metrics; one click cannot establish sustainable demand. |

The device screenshot totals 6 clicks on 1,650 impressions. The screenshots differ in scope; dates, average position, search appearance and recent performance were not available. Do not sum their tables, assume they cover this week, infer a site outage, or diagnose a snippet problem from zero clicks alone. A result often shown far below the first screen needs a different intervention from one regularly shown in the top few positions.

## Seasonal signals and what they justify

* **Gifting: publish one evergreen coworker guide.** Google's [November 2026 Holiday 100](https://blog.google/products-and-platforms/products/shopping/holiday-100-gift-guide-2026/) describes gift discovery using this year's Search trends. Its [3 December US Gemini report](https://blog.google/innovation-and-ai/products/gemini-app/holiday-trends-tips-prompts-2026/) separately identifies group exchanges and coworkers as common recipients; $25 was the most popular budget reported for both. This supports an editorial test around a real constraint (“coworker gift within a budget”). The latter dataset is **Gemini activity**, not Google Web Search volume. Link to the existing gift brainstormer; don't imply that QuickieTime has live inventory or prices.
* **Packing and ingredient-based meals: secondary experiments.** Packing and ingredient substitutions appear in the same Gemini report. An informative sample such as a three-night trip with one carry-on or a vegetarian dinner using only three named ingredients is a better next test than a page for every destination or ingredient. Do not conflate a dinner idea with a tested recipe or live weather.
* **Career writing: evergreen, not a Christmas trend.** Google's [historical December search analysis](https://blog.google/google-for-creators/content-inspiration-decembers-top-search-trends/) reported a recurring December dip for “resume.” That observation predates this release and concerns the broad term, not “resume bullet point generator.” Publish because of the site's observed click and the concrete writing problem; compare seasonal performance before judging it.
* **Sanity check on trends data.** [Google Trends methodology](https://support.google.com/trends/answer/4365533?hl=en) explains normalized relative interest; a zero can mean insufficient data. The [US five-year comparison for Secret Santa gifts and gifts for coworkers](https://trends.google.com/trends/explore?date=today%205-y&geo=US&q=secret%20santa%20gifts,gifts%20for%20coworkers) is reproducible; this audit could not read a live export. No growth percentages, exact-query trend shapes, search volumes or keyword difficulty scores are attributed to it. Repeat with India and locally natural terms, separate from US data, before investing in localization.

## How existing products frame these tasks

These first-party pages establish **what competing tools offer and what language they use**, not their traffic, ranking positions, or our ability to outrank them.

| Source and observed task | Distinct QuickieTime intent worth serving |
| --- | --- |
| [QuillBot Paraphraser](https://quillbot.com/paraphrasing-tool) gives the user modes to change wording. | “Rewrite a paragraph without changing meaning”: show the factual details a rewrite must preserve. Route “make this email sound polite” to tone instead. |
| [Grammarly email replies](https://www.grammarly.com/blog/product/grammarlygo-email-replies/) focuses on replying in context and voice. | Keep email drafting on the reply page; send an explicit refusal to the decline tool and a social invitation to RSVP. Help the reader avoid accidentally promising follow-up work. |
| [Mailchimp Subject Line Helper](https://mailchimp.com/features/subject-line-helper/) reviews wording and length and distinguishes testing from writing. | Target drafting subject lines for a specific message. Do not promise inbox placement or describe AI suggestions as A/B test results. |
| [Teal's AI bullet workflow](https://help.tealhq.com/en/articles/9519206-using-ai-bullets) starts from a job experience and warns that generated metrics can be inaccurate. | Help turn duties into credible accomplishments using scope, frequency, artifacts or outcomes the applicant can verify. |
| [Microsoft's SUMIFS reference](https://support.microsoft.com/en-us/excel/functions/sumifs-function) documents summing with multiple conditions. [Crontab.guru examples](https://crontab.guru/examples.html) let users start from a scheduling phrase. | For formulas, provide a miniature table with a hand-checkable expected total. For cron, use a readable schedule with explicit field order. Neither page needs a keyword variant per example. |
| [PackPoint](https://www.packpnt.com/) makes trip duration, activities and weather central to a packing list. | Focus the packing tool on the traveller's supplied trip details and luggage constraints. Distinguish that from a service that checks a forecast. |

## Which terms go where

Use the tool URL for **doing** the task, an article for **learning** to do it, and an example or input hint for refinements. For example:

| Query to test | Intended destination | Why |
| --- | --- | --- |
| passive to active converter / change active to passive | /tools/active-voice | Same control and output, opposite directions. |
| active and passive voice exercises with answers | /guides/english-homework-help | Practice, hints and explained answers; no AI call. |
| professional email reply generator | /tools/reply | A visitor has a message and needs a draft. |
| how to decline a meeting politely | Meeting-decline article → /tools/polite-declines | The reader first needs wording and a decision about whether to offer an alternative. |
| resume bullet point generator / turn job duties into resume bullets | /tools/resume-bullets | The visitor already has a duty and wants to transform it. |
| coworker gift ideas on a budget | Gift guide → /tools/gift-ideas | Examples first, then a personalized shortlist; seasonal test. |
| write Excel formula from description | /tools/excel-formulas | Generate a formula; use the SUMIFS article when the visitor needs a worked example. |

Other tool phrases are editorial hypotheses; test them on their existing canonical URLs before commissioning additional articles. Google's [guidance on generative AI content](https://developers.google.com/search/docs/fundamentals/using-gen-ai-content) and [generative search optimization guide](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) favor useful, distinct content and caution against publishing pages for every query variation. There is no guarantee of indexing, an AI citation or a position.

## Measure discovery separately from usefulness

1. Record the **confirmed production date**, hostname and release commit. Export the previous 28 complete days of Web Search results for each changed tool and its query groups, including clicks, impressions, average position, CTR, country and device. Retain the export and filters. Treat new article URLs separately.
2. Use URL Inspection on representative tool, article and lesson URLs: verify successful fetch, intended canonical, indexing status and last crawl. A successful public fetch or sitemap submission does not establish indexing.
3. Compare the first 28 complete days after rollout with the preceding 28. Examine query, position and device together. Where enough history exists, compare gifting with the same period last year. If impressions remain low, report counts instead of interpreting a percentage based on one or two clicks.
4. In GA4, where consent and verified instrumentation permit, distinguish **organic landing session**, **completed generation**, and **copied result**. Only report those events for surfaces actually instrumented. Do not collect visitor inputs, user IDs or outputs, and do not add tracking to the student exercise. GSC clicks are not GA4 sessions; compute conversion rates within a single measurement system.
5. If a page gains relevant impressions but few clicks at a comparable high position, inspect the actual result title and snippet. If clicks rise but generation does not, inspect the first-use flow, provider errors, delay and credit messaging. If neither moves after confirmed indexing, revisit relevance and distribution before creating more URLs.
