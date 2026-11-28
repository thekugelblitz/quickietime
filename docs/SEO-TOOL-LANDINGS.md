# Measure whether organic visitors use the tools

The first release improves three existing canonical URLs: `/tools/active-voice`, `/tools/reply`, and `/tools/polite-declines`. Each has a working tool, specific metadata, visible examples, and links to related tasks. Existing studio URLs and saved drafts still work. The first two pages had 611 and 330 impressions respectively and zero clicks in the supplied report; the date range and average position were not visible. Do not treat these as a complete baseline.

## Google Search Console

1. Before changing reporting filters, record the production release date. Select Search results → Web → last 28 days. Record impressions, clicks, CTR and average position for each exact tool page. Open Queries under each page filter for query-level comparison.
2. After deployment, use URL Inspection to confirm the preferred canonical, indexability, and the rendered content for each changed URL. The three URLs remain in the existing sitemap. Request indexing for the updated pages once if needed.
3. Compare the first complete 28 days after the release to the preceding 28. Check the voice page separately for passive→active and active→passive terms. Compare reply queries before adding more email-specific pages. For the same query and device, use position as context for changes in CTR and clicks.

## Tag Manager and GA4

QuickieTime only adds the following events to the data layer when a visitor has opted into analytics. The payload contains fixed event and tool identifiers, no input, output, credentials, email addresses or user IDs.

| Custom event | Fires when |
| --- | --- |
| `qt_tool_generation_completed` | The server returns a draft with actual text. |
| `qt_tool_result_copied` | The clipboard write succeeds, once per result. Treat this as a signal of useful output. |
| `qt_tool_signup_clicked` | The visitor follows the sign-in link from a tool. This is interest, not a completed signup. |

In GTM container `GTM-MVVKCK5M`, make Data Layer Variables named `tool_id` and `tool_surface`. Add three Custom Event triggers with the exact names above, and route them to GA4 Event tags using your published Google tag. Pass the two fields as event parameters; register tool ID as an event-scoped custom dimension if you want it in GA4 reports. Use Tag Assistant and GA4 DebugView to verify the events before publishing. Check that nothing fires before opt-in and that no tag reads user text from the DOM.

Use organic landing sessions → successful generation → successful copy to measure actual tool use among consenting visitors. Report sign-in clicks separately. Search Console clicks and GA4 counts use different definitions and coverage, so avoid dividing one by the other as an exact conversion rate.

## Verification

Run `pnpm build` followed by `pnpm test:seo`. The focused suite checks the built HTML, the actual generation API with simulated provider responses, guest quota enforcement, and consented data-layer events. It makes no live provider or payment calls.
