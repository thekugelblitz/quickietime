import type { Article } from './content';

export const searchGuides: Article[] = [
  {
    slug: 'resume-bullets-without-metrics',
    title: 'How to write resume bullets when you don’t have metrics',
    description: 'Turn a routine duty into a specific resume bullet using scope, evidence and an observable result. Includes three before-and-after examples.',
    tool: 'resume-bullets',
    category: 'Job applications',
    intro: '“Handled support tickets” tells a hiring manager almost nothing. Adding “improved satisfaction by 35%” makes it worse if you never measured satisfaction. A useful resume bullet lets someone picture your work and ask a follow-up you can actually answer.',
    sections: [
      { heading: 'Rebuild one shift from memory', body: ['Pick one assignment. What did you start with? What decision did you make? What did another person receive? For a support shift, the answers might be: unresolved refund requests, a check against the order history, and a handoff note for billing.', 'You now have something more useful than a list of duties. Keep the details you could explain in an interview; leave out customer names and internal records.'], example: 'Before: Handled tickets.\nAfter: Checked refund requests against order histories and sent billing a handoff note with the disputed charge and next step.' },
      { heading: 'Describe the change you observed', body: ['An outcome can be a reusable document, a clearer decision or a completed handoff. It does not have to be a percentage. If you know your checklist was used, say who used it. If you only know you wrote it, stop there.'], example: 'Before: Helped train employees.\nAfter, if you wrote the material: Created a shift-opening checklist covering till counts, returns and handover notes.\nAdd only if true: New cashiers used it during their first supervised opening.' },
      { heading: 'Match the evidence to the vacancy', body: ['For an operations role, a discrepancy you noticed may be the strongest detail. For a design role, the strongest detail might be the prototype you delivered. Use the same evidence and change what you foreground.', 'Suppose your internship involved a checkout prototype. “Owned the checkout redesign” implies decision-making authority. If you prototyped two error states and handed them to the designer, that narrower description makes a stronger, more credible bullet.'], example: 'Tool brief: UX internship. I prototyped the expired-card and declined-payment screens and annotated recovery steps for the lead designer. Write one resume bullet. Do not add metrics or claim I led the redesign.' },
    ],
    checklist: ['Can you describe a real instance of this work?', 'Does the verb reflect your part rather than the whole team’s?', 'Can you substantiate every number and outcome?', 'Would a stranger know what you delivered?'],
  },
  {
    slug: 'decline-a-meeting-by-email',
    title: 'How to decline a meeting politely: three email examples',
    description: 'Use different replies for a scheduling conflict, an optional meeting or a request outside your role. Includes short email templates and a calendar check.',
    tool: 'polite-declines',
    category: 'Workplace communication',
    intro: 'Before writing “Unfortunately, I’m unavailable,” decide what you are declining: this time, your attendance, or responsibility for the decision. Each needs a different reply. An accidental “let’s reschedule” simply puts the same meeting back on your calendar.',
    sections: [
      { heading: 'When you want the meeting but cannot make the time', body: ['Name the meeting, decline the slot and offer a replacement you can actually attend. Include a time zone if the participants work in different places. You do not owe a detailed account of the conflict.'], example: 'Hi Mira, I can’t make Tuesday’s 2 pm design review. I’d still like to review the checkout flow with you. Would Wednesday at 11 am IST work? — Dev' },
      { heading: 'When a written answer would do', body: ['If the organiser needs a single fact, give them that fact in the reply. This works better than promising to catch up later. Compare “I’ll try to join if I can” with a message the organiser can use immediately.'], example: 'Thanks for including me in the launch check-in. I’ll skip this one. My update for the notes: the help article is drafted and is waiting for product approval; the publication date is still open.' },
      { heading: 'When you are not the person who can decide', body: ['A short explanation of your role is enough. Avoid volunteering a colleague or promising their time. If you do not know who owns the decision, say so.'], example: 'Thanks for the invitation. I handle support documentation and can’t approve vendor renewals, so I’ll decline the pricing review. The purchasing team can confirm who owns the renewal.' },
      { heading: 'Keep the email and calendar consistent', body: ['If you intend to decline, update the calendar invitation too; an email alone may leave an accepted slot on the organiser’s calendar. For a recurring meeting, check whether you mean one occurrence or the whole series.', 'In the decline tool, include the kind of meeting, your relationship to the organiser and whether you want another slot. Remove any invented excuse or offer from the draft.'], example: 'Brief: Optional weekly check-in. I have already added my update to the agenda. Decline just this week. Friendly, two sentences, no offer to reschedule.' },
    ],
    checklist: ['Is the decision clear in the first two sentences?', 'Did you offer another time only if you want one?', 'Is any update or alternative real?', 'Does your calendar response match the email?'],
  },
  {
    slug: 'excel-sumifs-two-criteria-example',
    title: 'Excel SUMIFS with two criteria: a worked invoice example',
    description: 'Add only paid invoices from one region with SUMIFS. Follow a five-row example, check the expected total, and adapt it to Excel or Google Sheets.',
    tool: 'excel-formulas',
    category: 'Spreadsheet skills',
    intro: 'Imagine a sheet with invoices from two regions. You need the amount paid in the West, not the total billed there and not the number of payments. That distinction tells you which column to sum and which two columns to test.',
    sections: [
      { heading: 'Set up a small sheet with a known answer', body: ['Paste the tab-separated sample below into cell A1. If your spreadsheet puts everything into one column, split on tabs. Keep the amounts as numbers.', 'Before using a formula, circle the rows that satisfy both conditions: West and Paid. Those amounts are 120, 80 and 50. Your check total is 250.'], example: 'Region\tStatus\tAmount\nWest\tPaid\t120\nEast\tPaid\t70\nWest\tOpen\t200\nWest\tPaid\t80\nWest\tPaid\t50' },
      { heading: 'Write the sum range first, then pair each test with its range', body: ['In SUMIFS, the first argument contains the values to add. The remaining arguments are pairs: a column to check, then the value to match. The function adds a row only when both tests pass.', 'Put the formula below in any empty cell outside the source range. Each range starts at row 2 and ends at row 6. With a locale that uses semicolons between arguments, replace the commas with semicolons.'], example: '=SUMIFS(C2:C6,A2:A6,"West",B2:B6,"Paid")\nExpected result: 250' },
      { heading: 'Make the criteria editable and test the result', body: ['Put West in E2 and Paid in F2, then replace the quoted words with cell references. Change F2 to Open: the expected result becomes 200. Change E2 to East while F2 still says Open: now it should be 0.', 'If you get 450 for West/Paid, you probably summed every West invoice, including the unpaid one. If you get 3, you counted rows. If the result is unexpectedly zero, inspect the imported labels for trailing spaces and the amount cells for numbers stored as text.'], example: '=SUMIFS(C2:C6,A2:A6,E2,B2:B6,F2)' },
      { heading: 'Describe a real sheet without sharing its contents', body: ['The formula generator needs your spreadsheet app, column meanings, row range and desired result. It does not need invoice numbers or client information. Test the generated formula on a tiny sample before putting it into a report.'], example: 'Brief: Excel. A = region, B = payment status, C = numeric amount; data rows 2–500. E2 and F2 hold the selected region and status. Return the sum of matching amounts, not a row count.' },
    ],
    checklist: ['The sum range contains numbers.', 'All ranges refer to the same rows.', 'A sample with two matches adds both.', 'A combination with no matches returns zero.'],
  },
  {
    slug: 'coworker-gift-ideas-on-a-budget',
    title: 'Coworker gift ideas on a budget: a practical Secret Santa shortlist',
    description: 'Choose a useful office gift within a spending cap, even for a coworker you barely know. Includes three shortlists and a gift-generator brief.',
    tool: 'gift-ideas',
    category: 'Everyday planning',
    intro: 'A spending cap and a name from a hat can be a thin brief. You do not need to discover a coworker’s favourite brand. Start with one thing you have actually noticed, one constraint and a delivery plan. That is enough to eliminate most poor choices.',
    sections: [
      { heading: 'When you know one small habit', body: ['Someone who takes handwritten notes may appreciate page flags and a pocket notebook. A reader might prefer a flat bookmark to another object for their desk. For a coworker who shares recipes, try a small set of blank recipe cards with one of your own favourites on the first card.', 'Being specific helps more than adding objects. If you know someone works at a different desk every day, a portable notebook fits the habit better than a heavy desk organiser.'] },
      { heading: 'When you barely know the recipient', body: ['Favour something easy to carry, use or pass on. Three candidates: a plain notebook with a short handwritten note; a set of neutral cable ties for a shared desk; or a small local stationery voucher, if the exchange rules allow vouchers.', 'Compare a mug with a notebook: a mug needs cupboard space and may duplicate one they already own. A notebook is lighter but is still a poor fit for someone who works entirely on a tablet. If you have no useful clue, ask the organiser whether the exchange has a wishlist.'] },
      { heading: 'When the cap includes delivery', body: ['Work backwards. With a ₹500 cap and ₹90 delivery, ₹410 is left for the item and any wrapping. Those figures illustrate a budget, not a price quote. A local pickup can change which idea fits without changing the gift itself.', 'Check the actual checkout total and arrival date before buying. Avoid food, fragrances, fitted clothing and gifts that joke about someone’s identity or performance unless you know they are welcome.'], example: 'Brief: Office Secret Santa, ₹500 including delivery. Recipient commutes by bus, carries a small bag, and sketches during breaks. No food, mugs or vouchers. Suggest three portable options and a reason for each. Do not invent shop prices.' },
      { heading: 'Pick the idea you can explain in one sentence', body: ['“I noticed you sketch on the commute, so I picked something that fits in a coat pocket” is a better reason than “the AI ranked this first.” Treat generated suggestions as a shortlist; verify availability, appropriateness and the final price yourself.'] },
    ],
    checklist: ['Fits the exchange rules and total budget.', 'Can reach the recipient on time.', 'Is based on an observed interest or a low-assumption choice.', 'Does not require sharing private information about a colleague.'],
  },
];
