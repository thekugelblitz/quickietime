import { extraRecord } from './extra-tools';
import type { Tool } from './config';

// One canonical tool per task. Editorial search targets, not volume estimates.
export const searchIntents = {
  "fix-grammar": {
    "title": "Grammar and Spelling Checker for Short Text",
    "question": "How do I fix grammar without changing my tone?",
    "answer": "Keep greetings, contractions and specialist terms you want to preserve. Compare the edit against the original before accepting changes to names or meaning.",
    "related": [
      "rewrite",
      "shift-tone"
    ]
  },
  "shift-tone": {
    "title": "Tone Rewriter for Emails and Messages",
    "question": "How can I make an email sound professional but still firm?",
    "answer": "Name the action and deadline before choosing a warmer tone. “Please send the draft by Thursday” makes a clearer request than “when you have a chance.”",
    "related": [
      "reply",
      "polite-declines"
    ]
  },
  "shorten-text": {
    "title": "Free AI Text Shortener by Character Limit",
    "question": "How can I shorten text without losing an important condition?",
    "answer": "Mark exceptions before cutting words. “Free on orders over $50” cannot become “free on orders”; removing the threshold changes the offer.",
    "related": [
      "rewrite",
      "tldr"
    ]
  },
  "tweet-writer": {
    "title": "AI Tweet Generator & Shortener for X (Twitter)",
    "question": "How can I fit a tweet into 280 characters?",
    "answer": "Keep the main point and any essential link, remove repeated context, and use the weighted counter. Choose a smaller custom ceiling if you want room to add a hashtag or update later.",
    "related": ["shorten-text", "social", "content-hooks"]
  },
  "expand-bullets": {
    "title": "Bullet Points to Paragraph Converter",
    "question": "How do I turn bullet points into a project update?",
    "answer": "Put the decision first, supporting facts second and the next action last. Leave unrelated bullets out rather than inventing a connection.",
    "related": [
      "action-items",
      "rewrite"
    ]
  },
  "rsvp-reply": {
    "title": "RSVP Reply Generator for Invitations",
    "question": "What should I write when I cannot attend a wedding?",
    "answer": "Thank the host, say clearly that you cannot attend, and offer a warm wish. Only propose meeting another day if you mean to arrange it.",
    "related": [
      "polite-declines",
      "shift-tone"
    ]
  },
  "headlines": {
    "title": "Blog Headline and Article Title Generator",
    "question": "How do I title an article without overpromising?",
    "answer": "Write down the one question the article actually answers. A guide comparing two plans can promise a comparison; it cannot promise the cheapest plan for every reader.",
    "related": [
      "content-hooks",
      "email-subjects"
    ]
  },
  "social": {
    "title": "AI Social Media Caption Generator",
    "question": "Can the same launch announcement work as a tweet and a LinkedIn post?",
    "answer": "Keep one verifiable fact in both. Use the shorter X version for the announcement and spend the extra space on LinkedIn explaining who benefits.",
    "related": [
      "content-hooks",
      "shorten-text"
    ]
  },
  "rewrite": {
    "title": "Paragraph Rewriter for Clearer Writing",
    "question": "How do I paraphrase a paragraph without changing its meaning?",
    "answer": "List any dates, names and qualifications that must survive the rewrite. A new sentence can be clearer while still preserving words such as “may” or “only.”",
    "related": [
      "shorten-text",
      "fix-grammar"
    ]
  },
  "active-voice": {
    "title": "Free Active and Passive Voice Converter",
    "question": "Can I change passive to active voice without knowing the doer?",
    "answer": "You can use “someone” if an unspecified actor makes sense. If naming the doer matters, ask who performed the action before rewriting the sentence.",
    "related": [
      "fix-grammar",
      "rewrite"
    ]
  },
  "translate-snippet": {
    "title": "Sentence Translator for Short Messages",
    "question": "How can I translate a customer message without changing an order number?",
    "answer": "Give the target language and mark order IDs, product names and placeholders that must stay unchanged. Check dates and negatives in the translation.",
    "related": [
      "shift-tone",
      "language-drills"
    ]
  },
  "tldr": {
    "title": "TL;DR Generator: Summarize Text in 3 Bullets",
    "question": "What belongs in a three-bullet email summary?",
    "answer": "Start with what changed, what it means for the reader and what happens next. If the email gives no next step, say so instead of assigning one.",
    "related": [
      "summarize",
      "action-items"
    ]
  },
  "summarize": {
    "title": "Text Summarizer for Paragraphs and Notes",
    "question": "Can I summarize an article by pasting its link?",
    "answer": "Paste the passage itself. The summarizer works from supplied text; an article title or URL alone does not give it the source to summarize.",
    "related": [
      "tldr",
      "meeting-takeaways"
    ]
  },
  "meeting-takeaways": {
    "title": "Meeting Notes to Decisions and Action Items",
    "question": "How do I separate decisions from proposals in meeting notes?",
    "answer": "Look for language of agreement. “We could ship Friday” is a proposal; “We agreed to ship Friday” records a decision. Keep unnamed owners unassigned.",
    "related": [
      "meeting-agendas",
      "action-items"
    ]
  },
  "explain-jargon": {
    "title": "Jargon and Acronym Explainer in Plain English",
    "question": "How do I find the right meaning of an acronym?",
    "answer": "Include the sentence and the field where you saw it. “ARR” in a subscription revenue report needs different context from an abbreviation on a timetable.",
    "related": [
      "eli5",
      "analogies"
    ]
  },
  "eli5": {
    "title": "Explain Like I’m Five (ELI5) Generator",
    "question": "How can I explain a difficult concept to a beginner?",
    "answer": "Give one concept and one thing the listener already understands. Ask for a short comparison and where it stops being accurate.",
    "related": [
      "analogies",
      "explain-jargon"
    ]
  },
  "book-summary": {
    "title": "Book Takeaways and Key Ideas Generator",
    "question": "How can I make study notes from a book chapter?",
    "answer": "Supply the chapter topic and your own notes if the answer needs to match a particular edition. Verify names and quotations against your copy.",
    "related": [
      "summarize",
      "eli5"
    ]
  },
  "explain-code": {
    "title": "Code Explainer: Understand a Code Snippet",
    "question": "What should I include for a line-by-line code explanation?",
    "answer": "Give the language, a short self-contained snippet and a sample input. Trace the returned value yourself to check the explanation against the code.",
    "related": [
      "regex-generator",
      "excel-formulas"
    ]
  },
  "review-pros-cons": {
    "title": "Customer Review Summarizer: Pros and Cons",
    "question": "How do I summarize mixed customer reviews fairly?",
    "answer": "Keep minority complaints visible and avoid calling a point common unless the sample supports that. Three pasted reviews describe those reviews, not all buyers.",
    "related": [
      "summarize",
      "tldr"
    ]
  },
  "gift-ideas": {
    "title": "Gift Idea Generator by Budget and Interests",
    "question": "How do I find a thoughtful gift for a coworker I barely know?",
    "answer": "Set a budget and choose a small detail you actually know, such as a desk hobby. Avoid guessing clothing sizes, dietary needs or personal preferences.",
    "related": [
      "icebreakers",
      "packing-checklist"
    ]
  },
  "dinner-recipes": {
    "title": "Recipe Ideas From Ingredients You Have",
    "question": "How do I get dinner ideas without buying extra ingredients?",
    "answer": "List what is on hand, your equipment and any ingredients you cannot use. Say whether pantry staples such as oil or spices may be assumed.",
    "related": [
      "packing-checklist",
      "micro-habits"
    ]
  },
  "icebreakers": {
    "title": "Team Meeting Icebreaker Generator",
    "question": "What makes a good icebreaker for a remote team?",
    "answer": "Choose a question anyone can answer briefly or pass on. “What small shortcut saved you time this week?” works without asking anyone to share private details.",
    "related": [
      "meeting-agendas",
      "trivia-generator"
    ]
  },
  "tagline": {
    "title": "Business Tagline and Slogan Generator",
    "question": "What makes a short brand slogan easier to remember?",
    "answer": "Start with one real difference. A bakery that opens before sunrise has more to say than a bakery described only as “high quality.” Read the line aloud next to the name.",
    "related": [
      "headlines",
      "bio-writer"
    ]
  },
  "email-subjects": {
    "title": "Email Subject Line Generator for Newsletters",
    "question": "How do I write a subject line for a renewal reminder?",
    "answer": "Put the real event and timing first. “Your plan renews Friday” gives the reader more useful information than a vague claim that something urgent has happened.",
    "related": [
      "headlines",
      "reply"
    ]
  },
  "analogies": {
    "title": "Analogy Generator With Everyday Examples",
    "question": "How do I check whether an analogy actually explains my topic?",
    "answer": "Match the relationship, not just the appearance. A library index helps explain finding a record; it does not explain how the original record was created.",
    "related": [
      "eli5",
      "explain-jargon"
    ]
  },
  "workout-alternatives": {
    "title": "Exercise Alternatives by Available Equipment",
    "question": "How do I ask for an equipment-free exercise variation?",
    "answer": "Name the movement, available space and equipment you want to avoid. Treat the suggestions as options to review, especially when an injury affects exercise choice.",
    "related": [
      "micro-habits",
      "packing-checklist"
    ]
  },
  "playlist-themes": {
    "title": "Playlist Theme and Music Mood Ideas",
    "question": "How do I plan a playlist that changes mood gradually?",
    "answer": "Describe the opening mood, peak and ending. An idea for a quiet dinner can still have an arc without turning into a dance playlist.",
    "related": [
      "gift-ideas",
      "icebreakers"
    ]
  },
  "content-hooks": {
    "title": "Opening Hook Generator for Videos and Posts",
    "question": "How can I write a video hook that pays off?",
    "answer": "Start with what the viewer will actually see. “Here is where our signup form lost a whole step” sets up a demonstration you can show on screen.",
    "related": [
      "social",
      "headlines"
    ]
  },
  "excel-formulas": {
    "title": "Excel and Google Sheets Formula Generator",
    "question": "What details help generate a spreadsheet formula that works?",
    "answer": "Name the spreadsheet app, the column letters and one expected result from sample rows. State how empty cells or missing matches should be handled.",
    "related": [
      "format-converter",
      "dummy-data"
    ]
  },
  "regex-generator": {
    "title": "Regex Pattern Generator With Match Examples",
    "question": "How do I describe a regular expression clearly?",
    "answer": "Give two strings that should match and one near miss that should fail. Say whether you want a whole-field match or an extract from longer text.",
    "related": [
      "explain-code",
      "dummy-data"
    ]
  },
  "format-converter": {
    "title": "Text to CSV, JSON or Markdown Table Converter",
    "question": "How do I convert a list to CSV without breaking names that contain commas?",
    "answer": "Supply the column names and one complete record. Inspect the result to make sure commas inside a value remain part of that field when the CSV is imported.",
    "related": [
      "dummy-data",
      "excel-formulas"
    ]
  },
  "sql-queries": {
    "title": "SQL Query Generator From Plain English",
    "question": "What should I include when asking for a reporting query?",
    "answer": "Give the database dialect, table names, join keys and the intended row granularity. Specify whether you want one row per customer or one row per order.",
    "related": [
      "dummy-data",
      "excel-formulas"
    ]
  },
  "placeholder-text": {
    "title": "Placeholder Copy Generator for Website Mockups",
    "question": "What can I use instead of lorem ipsum in a prototype?",
    "answer": "Describe the screen and the available space. For a receipt screen, ask for a merchant label, a short status and an empty-state message instead of a generic paragraph.",
    "related": [
      "dummy-data",
      "bio-writer"
    ]
  },
  "dummy-data": {
    "title": "Mock Data Generator for Sample Records",
    "question": "How do I make realistic test data without using customer records?",
    "answer": "Describe the fields and use invented values. Include an edge case such as a long display name or a blank optional field to test the layout.",
    "related": [
      "format-converter",
      "placeholder-text"
    ]
  },
  "cron-syntax": {
    "title": "Five-Field Cron Expression Generator",
    "question": "How do I write a weekday cron schedule and check its timing?",
    "answer": "Specify both the local time you intend and the time zone used by your scheduler. A five-field expression by itself does not record a time zone.",
    "related": [
      "cli-commands",
      "explain-code"
    ]
  },
  "css-fixes": {
    "title": "CSS Layout Help for Flexbox and Grid",
    "question": "Why does a long label push a layout wider than its container?",
    "answer": "Include the parent layout, the child styles and a sample long label. A useful fix must fit the narrow viewport without hiding information the user needs.",
    "related": [
      "placeholder-text",
      "explain-code"
    ]
  },
  "cli-commands": {
    "title": "Terminal Command Helper for Shell Tasks",
    "question": "How do I ask for a command that fits my operating system?",
    "answer": "State your shell, operating system and the expected output. For a file search, request a listing first so you can inspect the paths before doing anything with them.",
    "related": [
      "cron-syntax",
      "regex-generator"
    ]
  },
  "polite-declines": {
    "title": "Polite Decline Generator: Say No at Work",
    "question": "How do I politely decline work without implying I can take it later?",
    "answer": "Thank the requester and say what you cannot take on. Leave out “maybe next month” unless you actually want them to ask again.",
    "related": [
      "reply",
      "rsvp-reply"
    ]
  },
  "meeting-agendas": {
    "title": "30-Minute Meeting Agenda Generator",
    "question": "How do I fit a decision and next steps into a 30-minute meeting?",
    "answer": "Specify the decision before listing topics. Reserve the closing minutes for confirming the outcome, the owner and what happens next.",
    "related": [
      "meeting-takeaways",
      "icebreakers"
    ]
  },
  "resume-bullets": {
    "title": "Resume Bullet Point Generator for Work",
    "question": "How do I write a resume achievement when I have no metrics?",
    "answer": "Name what you changed, who used it and an observable outcome. A checklist adopted for every shift is stronger than an invented efficiency percentage.",
    "related": [
      "cover-letter-openers",
      "bio-writer"
    ]
  },
  "cover-letter-openers": {
    "title": "Cover Letter Opening Paragraph Generator",
    "question": "How do I start a cover letter without repeating my resume?",
    "answer": "Pair one specific responsibility from the role with one relevant example from your experience. Save the rest of your background for the body.",
    "related": [
      "resume-bullets",
      "bio-writer"
    ]
  },
  "bio-writer": {
    "title": "Professional Bio Generator for Speakers",
    "question": "What belongs in a third-person speaker bio?",
    "answer": "Lead with the name, area of work and reason this person is speaking on the topic. Add one supporting detail that the event organizer can verify.",
    "related": [
      "resume-bullets",
      "shorten-text"
    ]
  },
  "action-items": {
    "title": "Turn Notes Into an Action Item Checklist",
    "question": "How do I turn rough notes into tasks without inventing deadlines?",
    "answer": "Use a verb and a deliverable for each task. If the notes do not name an owner or date, leave that part open rather than guessing.",
    "related": [
      "meeting-takeaways",
      "expand-bullets"
    ]
  },
  "reply": {
    "title": "Free AI Email Reply Generator",
    "question": "How do I follow up on an unanswered email without sounding impatient?",
    "answer": "Mention the original request once, state what decision you need and give a real deadline if one exists. Avoid implying the recipient promised a reply.",
    "related": [
      "polite-declines",
      "shift-tone"
    ]
  },
  "language-drills": {
    "title": "Language Conversation Practice Generator",
    "question": "How can I practice useful travel phrases before a trip?",
    "answer": "Choose one situation, such as asking which platform a train leaves from. Practice the question, a likely reply and a follow-up rather than unrelated vocabulary.",
    "related": [
      "translate-snippet",
      "packing-checklist"
    ]
  },
  "trivia-generator": {
    "title": "Trivia Question Generator With Answers",
    "question": "How do I prepare a fair trivia round for mixed skill levels?",
    "answer": "Name the topic and audience, then check each answer against a reliable source before hosting. Reject questions with more than one plausible answer.",
    "related": [
      "icebreakers",
      "language-drills"
    ]
  },
  "packing-checklist": {
    "title": "Travel Packing List Generator",
    "question": "What should I include in a carry-on packing list for three days?",
    "answer": "Give the trip length, expected weather, planned activities and laundry access. Check the resulting list against your own airline allowance.",
    "related": [
      "language-drills",
      "gift-ideas"
    ]
  },
  "micro-habits": {
    "title": "Five-Minute Habit Ideas for Daily Routines",
    "question": "How do I turn a broad goal into a tiny daily action?",
    "answer": "Attach one small action to an existing cue. “After lunch, write tomorrow’s first task” is easier to repeat and check than “be more organized.”",
    "related": [
      "action-items",
      "workout-alternatives"
    ]
  },
  "devil-advocate": {
    "title": "Counterargument Generator for Debate Practice",
    "question": "How do I test an argument rather than just argue the opposite?",
    "answer": "State your claim and its strongest supporting reason. Look for an objection that changes the conclusion if true, then identify what evidence would settle it.",
    "related": [
      "analogies",
      "review-pros-cons"
    ]
  },
  "math-solver": {
    "title": "Step-by-Step Math Word Problem Solver",
    "question": "How do I check a percentage discount word problem?",
    "answer": "Write down the starting amount, the percentage and whether the question asks for the saving or the final price. Check both against the original amount.",
    "related": [
      "excel-formulas",
      "eli5"
    ]
  },
  "prompt-optimizer": {
    "title": "AI Prompt Rewriter for Clearer Instructions",
    "question": "How do I improve a vague prompt without making it longer?",
    "answer": "Replace generic praise such as “write something great” with the audience, input and expected format. Keep one clear acceptance check.",
    "related": [
      "rewrite",
      "shorten-text"
    ]
  },
  ...extraRecord(t => ({ title: t.title, question: t.question, answer: t.answer, related: t.related as Tool[] })),
} satisfies Record<Tool, {title:string; question:string; answer:string; related:Tool[]}>;
