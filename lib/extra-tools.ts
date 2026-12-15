// Public, editorial examples are illustrative; the AI is not invoked to render a page.
export type ExtraToolDefinition = {
  id: string; name: string; title: string; category: 'Education & Learning' | 'Social & SEO' | 'Work & Business' | 'Creative & Communication';
  description: string; inputLabel: string; optionLabel: string; options: readonly string[];
  example: string; output: string; instruction: string; question: string; answer: string; related: readonly string[];
  wordLimit: number; characterLimit?: number;
};
export const extraTools = [
  {
    "id": "direct-indirect-speech",
    "name": "Direct & Indirect Speech Converter",
    "title": "Direct and Indirect Speech Converter",
    "category": "Education & Learning",
    "description": "Convert reported speech between direct and indirect forms, keeping the speaker and time references accurate.",
    "inputLabel": "Sentence or dialogue",
    "optionLabel": "Conversion direction",
    "options": [
      "Direct to indirect",
      "Indirect to direct"
    ],
    "example": "Maya said, \"I am finishing my homework now.\"",
    "output": "Maya said that she was finishing her homework then.",
    "instruction": "Convert according to the chosen direction. Preserve meaning, speaker, tense relationships, pronouns and time references. If context is ambiguous, state the assumption in angle. Return converted text and one brief explanation in angle.",
    "question": "When does reported speech change tense?",
    "answer": "Backshift depends on reporting time and context. A statement that remains true may keep its original tense.",
    "related": [
      "active-voice",
      "tense-converter"
    ],
    "wordLimit": 120
  },
  {
    "id": "tense-converter",
    "name": "Sentence Tense Converter",
    "title": "Sentence Tense Converter",
    "category": "Education & Learning",
    "description": "Change a sentence to a selected verb tense and check the resulting meaning.",
    "inputLabel": "Sentence to convert",
    "optionLabel": "Target tense",
    "options": [
      "Simple past",
      "Simple present",
      "Simple future",
      "Present continuous",
      "Past continuous",
      "Present perfect",
      "Past perfect",
      "Future continuous"
    ],
    "example": "I visit the library on Mondays.",
    "output": "I visited the library on Mondays.",
    "instruction": "Rewrite in the requested tense while preserving actor and action. Adapt time markers only if needed and explain ambiguity in angle.",
    "question": "How do I change a sentence to past tense?",
    "answer": "Use the corresponding past verb form and check irregular verbs. Time expressions may need adjustment.",
    "related": [
      "direct-indirect-speech",
      "fix-grammar"
    ],
    "wordLimit": 100
  },
  {
    "id": "similar-questions",
    "name": "Similar Question Generator",
    "title": "AI Similar Question Generator",
    "category": "Education & Learning",
    "description": "Create new practice questions from one example while testing the same underlying skill.",
    "inputLabel": "Example question and topic",
    "optionLabel": "Difficulty",
    "options": [
      "Same level",
      "Easier",
      "Harder"
    ],
    "example": "A notebook costs ₹80. What is the price of 3 notebooks?",
    "output": "1. A pen costs ₹25. What do 4 pens cost?\n2. A book costs ₹60. What do 5 books cost?\n3. A folder costs ₹35. What do 2 folders cost?\nAnswers: ₹100; ₹300; ₹70.",
    "instruction": "Create exactly three new analogous questions, not near duplicates. Preserve the tested skill, vary facts or numbers, and include an answer key after questions. Recalculate numerical answers.",
    "question": "How do I make a similar question for practice?",
    "answer": "Identify the skill in the original question, then vary the values or scenario without changing that skill.",
    "related": [
      "mcq-generator",
      "homework-hints"
    ],
    "wordLimit": 160
  },
  {
    "id": "mcq-generator",
    "name": "Multiple Choice Question Generator",
    "title": "AI MCQ Generator With Answers",
    "category": "Education & Learning",
    "description": "Make three multiple-choice questions from notes or a topic with an answer key and explanations.",
    "inputLabel": "Topic or brief notes",
    "optionLabel": "Difficulty",
    "options": [
      "Beginner",
      "Intermediate",
      "Advanced"
    ],
    "example": "Water changes to vapor during evaporation. Condensation changes vapor to liquid.",
    "output": "1. Which process changes liquid to vapor? A) Freezing B) Evaporation C) Condensation D) Melting\n2. Which process makes droplets from vapor? A) Melting B) Boiling C) Condensation D) Freezing\n3. Which direction describes condensation? A) Gas to liquid B) Liquid to gas C) Solid to gas D) Liquid to solid\nAnswer key: 1 B; 2 C; 3 A.",
    "instruction": "Create exactly three questions with four distinct labeled options and one unambiguous correct answer each. Separate the answer key with brief explanations. Use supplied notes first; do not invent source facts.",
    "question": "What makes a good multiple-choice question?",
    "answer": "Use one clearly correct option and plausible distractors. Review the answer key before sharing with students.",
    "related": [
      "similar-questions",
      "flashcard-generator"
    ],
    "wordLimit": 240
  },
  {
    "id": "flashcard-generator",
    "name": "Flashcard Generator",
    "title": "AI Flashcard Maker From Notes",
    "category": "Education & Learning",
    "description": "Create compact question-and-answer flashcards from a topic or study notes.",
    "inputLabel": "Study notes or topic",
    "optionLabel": "Card type",
    "options": [
      "Question and answer",
      "Term and definition"
    ],
    "example": "Photosynthesis uses sunlight, water and carbon dioxide to make sugars; oxygen is released.",
    "output": "Q: What energy source powers photosynthesis?\nA: Sunlight.\nQ: What gas is taken in?\nA: Carbon dioxide.\nQ: What gas is released?\nA: Oxygen.",
    "instruction": "Return three to five short question-answer cards with one fact per card. Use supplied notes and mark uncertain facts. No unsupported quotations.",
    "question": "How can I turn notes into flashcards?",
    "answer": "Ask one focused recall question per fact. Hide answers while practicing and review them against the notes.",
    "related": [
      "mcq-generator",
      "vocabulary-builder"
    ],
    "wordLimit": 180
  },
  {
    "id": "fill-in-blanks",
    "name": "Fill-in-the-Blanks Generator",
    "title": "Fill-in-the-Blanks Worksheet Maker",
    "category": "Education & Learning",
    "description": "Build a small cloze exercise from a passage or grammar topic, with a separate answer key.",
    "inputLabel": "Passage or grammar topic",
    "optionLabel": "Focus",
    "options": [
      "Key vocabulary",
      "Verb forms",
      "Prepositions"
    ],
    "example": "A plant needs water, light and air to grow.",
    "output": "A plant needs ___, ___ and ___ to grow.\nAnswer key: water, light, air.",
    "instruction": "Create a useful exercise with three to five numbered blanks or clearly distinguishable blanks and a separate answer key. Keep source facts and include word bank only when helpful.",
    "question": "How do I choose words to leave blank?",
    "answer": "Choose words tied to the learning objective, and keep enough context to identify each answer.",
    "related": [
      "mcq-generator",
      "tense-converter"
    ],
    "wordLimit": 150
  },
  {
    "id": "question-answer",
    "name": "Question to Answer Generator",
    "title": "AI Question Answer Generator",
    "category": "Education & Learning",
    "description": "Get a concise answer and explanation for a short study question.",
    "inputLabel": "Question to understand",
    "optionLabel": "Answer style",
    "options": [
      "Short answer",
      "Explain your answer",
      "Key points"
    ],
    "example": "Why do we see lightning before hearing thunder?",
    "output": "Light travels much faster than sound, so the flash reaches us before the sound of thunder.",
    "instruction": "Explain the answer accurately in accessible language. For learning, show the key reasoning or concepts; flag uncertainty and never fabricate citations. Avoid claiming an unseen text contains the answer.",
    "question": "Can I use this to review homework?",
    "answer": "Read the explanation, check it against your source, and write your own answer in classwork.",
    "related": [
      "homework-hints",
      "similar-questions"
    ],
    "wordLimit": 180
  },
  {
    "id": "reading-comprehension",
    "name": "Reading Comprehension Generator",
    "title": "Reading Comprehension Worksheet Maker",
    "category": "Education & Learning",
    "description": "Generate a short reading passage or questions from supplied text, with an answer key.",
    "inputLabel": "Topic or source passage",
    "optionLabel": "Reading level",
    "options": [
      "Beginner",
      "Intermediate",
      "Advanced"
    ],
    "example": "A library starts a book exchange for local families.",
    "output": "Passage: A library opened a shelf where families could leave books and take others. Volunteers sorted the books each Saturday.\nQuestions: 1. What did the shelf allow? 2. Who sorted books? 3. When?\nAnswers: 1. Exchange books. 2. Volunteers. 3. Saturdays.",
    "instruction": "When supplied a source passage use it; for a topic write an original brief passage. Ask three comprehension questions grounded in it and include a separate answer key. Do not attribute invented facts to real books.",
    "question": "How do I make reading comprehension questions?",
    "answer": "Ask about explicit details, a main idea and a simple inference; ensure each answer is supported by the passage.",
    "related": [
      "fill-in-blanks",
      "mcq-generator"
    ],
    "wordLimit": 250
  },
  {
    "id": "vocabulary-builder",
    "name": "Vocabulary Builder",
    "title": "AI Vocabulary Builder & Word Examples",
    "category": "Education & Learning",
    "description": "Learn a word through a definition, synonyms, antonyms and example usage.",
    "inputLabel": "Word or phrase",
    "optionLabel": "Learning level",
    "options": [
      "Everyday English",
      "School English",
      "Advanced English"
    ],
    "example": "Resilient",
    "output": "Meaning: able to recover after difficulty.\nSynonyms: adaptable, hardy.\nAntonym: fragile.\nExample: The resilient team adapted after the setback.",
    "instruction": "Explain the word in the chosen level. Give relevant synonyms, an antonym if one exists, and a natural sentence. Distinguish senses; avoid artificial antonyms or false etymology.",
    "question": "How should I learn unfamiliar vocabulary?",
    "answer": "Use the word in a sentence and compare synonyms in context, because similar words are rarely interchangeable in every sentence.",
    "related": [
      "language-drills",
      "flashcard-generator"
    ],
    "wordLimit": 130
  },
  {
    "id": "homework-hints",
    "name": "Homework Hint Generator",
    "title": "AI Homework Helper With Hints",
    "category": "Education & Learning",
    "description": "Work through a homework question with staged hints that support independent learning.",
    "inputLabel": "Homework question and your attempt",
    "optionLabel": "Hint depth",
    "options": [
      "One hint",
      "Three hints",
      "Check my approach"
    ],
    "example": "Find the area of a rectangle that is 8 cm long and 5 cm wide.",
    "output": "Hint: Think about how many unit squares fit along each row and how many rows there are.",
    "instruction": "Provide scaffolded hints at the requested depth. Do not give the final answer in hint modes. For check-my-approach, identify the first mistake or next step. Keep explanations age-appropriate and encourage checking with course materials.",
    "question": "How can AI help me without doing my homework?",
    "answer": "Share your attempt and ask for a hint that identifies the next step, then solve independently.",
    "related": [
      "question-answer",
      "math-solver"
    ],
    "wordLimit": 120
  },
  {
    "id": "text-difficulty",
    "name": "Reading Level Converter",
    "title": "Simplify Text by Reading Level",
    "category": "Education & Learning",
    "description": "Rewrite difficult text in simpler English at a chosen reading level.",
    "inputLabel": "Text to simplify",
    "optionLabel": "Target reading level",
    "options": [
      "Primary school",
      "Middle school",
      "High school",
      "Plain adult English"
    ],
    "example": "Evaporation occurs when molecules in a liquid gain sufficient energy to enter the gaseous phase.",
    "output": "Evaporation happens when tiny particles in water gain enough energy to become water vapor.",
    "instruction": "Simplify vocabulary and sentence structure for the requested reading level. Preserve essential meaning and technical facts. Explain necessary specialist terms without making them inaccurate.",
    "question": "Can I simplify a paragraph without losing meaning?",
    "answer": "Keep the central idea and explain needed technical words in familiar language; do not simply remove them.",
    "related": [
      "eli5",
      "explain-jargon"
    ],
    "wordLimit": 180
  },
  {
    "id": "instagram-bio",
    "name": "Instagram Bio Generator",
    "title": "AI Instagram Bio Generator",
    "category": "Social & SEO",
    "description": "Write a short Instagram profile bio with personality that fits a 150-character writing target.",
    "inputLabel": "Profile niche, interests and details",
    "optionLabel": "Bio style",
    "options": [
      "Minimal",
      "Playful",
      "Professional",
      "Creative"
    ],
    "example": "Ceramic artist in Jaipur. Handmade mugs, workshops on Saturdays.",
    "output": "Ceramics in Jaipur ☕ Handmade mugs & Saturday workshops",
    "instruction": "Write one bio within 150 Unicode code points including newlines, matching selected style. Do not invent links, awards or credentials.",
    "question": "What should an Instagram bio include?",
    "answer": "Say who you are and what visitors can expect, then include a short call to action only if needed.",
    "related": [
      "bio-writer",
      "shorten-text"
    ],
    "wordLimit": 100,
    "characterLimit": 150
  },
  {
    "id": "youtube-description",
    "name": "YouTube Description Generator",
    "title": "AI YouTube Video Description Generator",
    "category": "Social & SEO",
    "description": "Draft a concise video description from the actual video topic and verified details.",
    "inputLabel": "What happens in your video?",
    "optionLabel": "Style",
    "options": [
      "Tutorial",
      "Review",
      "Vlog",
      "Educational"
    ],
    "example": "A 5-minute walkthrough on changing a WordPress site title from settings.",
    "output": "Learn how to change your WordPress site title from the dashboard. Follow the steps in this short walkthrough and check your site after saving.",
    "instruction": "Create a helpful two-paragraph video description that accurately reflects the video, audience and takeaway. Do not invent timestamps, links, affiliate claims or calls to action not requested.",
    "question": "What goes into a YouTube description?",
    "answer": "Start with the video topic and benefit. Add links or chapters only when you know the exact destinations and times.",
    "related": [
      "youtube-title",
      "content-hooks"
    ],
    "wordLimit": 180
  },
  {
    "id": "youtube-title",
    "name": "YouTube Title Generator",
    "title": "AI YouTube Video Title Generator",
    "category": "Social & SEO",
    "description": "Turn a video topic into a concise, accurate title that fits a 100-character writing target.",
    "inputLabel": "Video topic and takeaway",
    "optionLabel": "Title style",
    "options": [
      "Clear tutorial",
      "Curiosity",
      "Educational",
      "Review"
    ],
    "example": "A beginners guide to setting up a home office on a budget.",
    "output": "How to Set Up a Home Office on a Budget",
    "instruction": "Return exactly one accurate compelling title within 100 Unicode code points. Avoid fabricated numbers, clickbait or claims beyond the source.",
    "question": "How do I write a good YouTube title?",
    "answer": "Name the payoff the actual video delivers and use words viewers would recognize. Remove unnecessary promises.",
    "related": [
      "youtube-description",
      "headlines"
    ],
    "wordLimit": 65,
    "characterLimit": 100
  },
  {
    "id": "twitter-thread",
    "name": "X / Twitter Thread Generator",
    "title": "AI Twitter Thread Generator",
    "category": "Social & SEO",
    "description": "Turn one idea or paragraph into numbered X posts, each checked against the 280-weighted-character limit.",
    "inputLabel": "Topic or paragraph for the thread",
    "optionLabel": "Number of posts",
    "options": [
      "3",
      "4",
      "5"
    ],
    "example": "Three habits for a cleaner desk: put tools away, sort cables, clear the surface at night.",
    "output": "1/3 A cleaner desk starts with a home for every tool.\n2/3 Sort your cables so the ones you use are easy to reach.\n3/3 Clear the surface before you finish for the day.",
    "instruction": "Create exactly the selected number of posts. One post per nonempty line. Prefix each with i/N and a space, starting 1/N. Each full line including number must fit 280 X weighted characters. Latin chars generally 1; recognized URLs 23; CJK and emoji generally 2. No header, no blank labels, no markup. Preserve facts.",
    "question": "How do I turn a paragraph into a Twitter thread?",
    "answer": "Give each numbered post one point and check each against the weighted limit individually.",
    "related": [
      "tweet-writer",
      "content-hooks"
    ],
    "wordLimit": 250
  },
  {
    "id": "linkedin-post",
    "name": "LinkedIn Post Generator",
    "title": "AI LinkedIn Post Generator",
    "category": "Social & SEO",
    "description": "Write a professional LinkedIn post from one real experience or update.",
    "inputLabel": "Experience, announcement or idea",
    "optionLabel": "Post style",
    "options": [
      "Professional",
      "Personal reflection",
      "Educational",
      "Announcement"
    ],
    "example": "Our support team documented the ten most common login issues.",
    "output": "Our support team noticed the same login questions coming up repeatedly. We wrote a guide to the ten most common issues so customers have a clear starting point. Small documentation improvements can make support easier for everyone.",
    "instruction": "Draft one natural LinkedIn post with a strong opening, useful takeaway and optional relevant question. Preserve the actual experience; do not invent achievements, metrics or engagement claims.",
    "question": "What makes a LinkedIn post engaging?",
    "answer": "Share a specific experience and a useful takeaway. Use a question only if you want a real discussion.",
    "related": [
      "social",
      "content-hooks"
    ],
    "wordLimit": 210
  },
  {
    "id": "reddit-post",
    "name": "Reddit Post Generator",
    "title": "AI Reddit Post Title and Body Generator",
    "category": "Social & SEO",
    "description": "Draft a Reddit title and body with useful context for a community discussion.",
    "inputLabel": "Community topic and what you want to ask",
    "optionLabel": "Post type",
    "options": [
      "Question",
      "Discussion",
      "Help request",
      "Experience"
    ],
    "example": "Looking for advice on organizing cables behind a small desk.",
    "output": "Title: How do you organize cables behind a very small desk?\nBody: I have a small desk with a power strip and several chargers. What low-cost solutions have worked for you?",
    "instruction": "Return a clear Title and Body. Fit the chosen type and respect community rules; no fabricated personal experiences, deceptive marketing or vote manipulation.",
    "question": "What makes a useful Reddit question?",
    "answer": "Give enough context for readers to offer relevant advice and check the subreddit rules before posting.",
    "related": [
      "content-hooks",
      "question-answer"
    ],
    "wordLimit": 200
  },
  {
    "id": "hashtag-generator",
    "name": "Hashtag Generator",
    "title": "AI Social Media Hashtag Generator",
    "category": "Social & SEO",
    "description": "Suggest relevant hashtags for a topic and platform without claiming that they are trending.",
    "inputLabel": "Post topic and audience",
    "optionLabel": "Platform",
    "options": [
      "Instagram",
      "LinkedIn",
      "X",
      "General"
    ],
    "example": "Handmade ceramic mugs and pottery workshops.",
    "output": "#HandmadeCeramics #PotteryWorkshop #CeramicMugs #ClayArt #HandmadeCrafts",
    "instruction": "Suggest five distinct relevant hashtags on one line, no spaces within a hashtag. No claims of trending status or search volume. Avoid spammy irrelevant tags.",
    "question": "How should I choose hashtags?",
    "answer": "Choose tags related to the actual post and community. Relevance is more useful than stuffing unrelated popular words.",
    "related": [
      "social",
      "instagram-bio"
    ],
    "wordLimit": 60
  },
  {
    "id": "comment-generator",
    "name": "Social Media Comment Generator",
    "title": "AI Social Media Comment Generator",
    "category": "Social & SEO",
    "description": "Draft a thoughtful comment on a post, with a selected tone and no invented relationship.",
    "inputLabel": "Post text or summary",
    "optionLabel": "Comment tone",
    "options": [
      "Supportive",
      "Playful",
      "Thoughtful",
      "Professional"
    ],
    "example": "A colleague posted photos from their first art exhibition.",
    "output": "Congratulations on your first exhibition! It’s wonderful to see the process turn into a finished collection.",
    "instruction": "Write one relevant comment based on the source. Never invent firsthand experience or familiarity. Avoid harassment, spam or engagement manipulation.",
    "question": "How do I write a meaningful comment?",
    "answer": "Mention a real detail in the post and respond in your own voice instead of using a generic reaction.",
    "related": [
      "reply",
      "what-do-i-reply"
    ],
    "wordLimit": 90
  },
  {
    "id": "poll-generator",
    "name": "Poll Question Generator",
    "title": "AI Social Media Poll Question Generator",
    "category": "Social & SEO",
    "description": "Generate a neutral poll question and clear, distinct answer choices.",
    "inputLabel": "Poll topic",
    "optionLabel": "Choice count",
    "options": [
      "2 options",
      "3 options",
      "4 options"
    ],
    "example": "Ask coworkers when they prefer our weekly check-in.",
    "output": "Which time works best for our weekly check-in?\nA. Morning\nB. Afternoon",
    "instruction": "Generate one neutral poll question with exactly the selected number of mutually distinct options, concise enough to paste into a poll. Do not lead the respondent.",
    "question": "How do I avoid biased poll questions?",
    "answer": "Ask one question at a time and make response choices balanced and clear.",
    "related": [
      "mcq-generator",
      "icebreakers"
    ],
    "wordLimit": 100
  },
  {
    "id": "alt-text-generator",
    "name": "Alt Text Writer from Description",
    "title": "AI Alt Text Generator From Description",
    "category": "Social & SEO",
    "description": "Draft image alternative text from your own description of what is visible and the image’s purpose.",
    "inputLabel": "Describe the image and its context",
    "optionLabel": "Image purpose",
    "options": [
      "Informative",
      "Functional",
      "Decorative"
    ],
    "example": "Photo of two hands holding a blue ceramic mug beside a window, for a pottery product page.",
    "output": "Hands holding a blue ceramic mug beside a window.",
    "instruction": "Write concise alt text from the supplied visual description and purpose, not from imagined details. Functional images describe their purpose. For decorative images recommend empty alt text in angle and return a clear instruction, not literal bogus alt text. Do not keyword-stuff.",
    "question": "Can this tool see the image?",
    "answer": "No. It works from the description you supply. Verify the generated text against the actual image and its context.",
    "related": [
      "seo-meta-description",
      "shorten-text"
    ],
    "wordLimit": 80
  },
  {
    "id": "seo-meta-description",
    "name": "SEO Meta Description Generator",
    "title": "AI SEO Meta Description Generator",
    "category": "Social & SEO",
    "description": "Write a relevant search snippet for a page, checked against a 160-character writing budget.",
    "inputLabel": "Page content and primary topic",
    "optionLabel": "Page type",
    "options": [
      "Tool or service",
      "Article",
      "Product",
      "Category"
    ],
    "example": "Free browser-based word counter including reading time and sentences.",
    "output": "Count words, characters and sentences instantly, and estimate reading time with a free browser-based word counter.",
    "instruction": "Write one specific, accurate meta description up to 160 Unicode code points. No unsupported claims or keyword stuffing; do not guarantee a Google snippet or ranking.",
    "question": "Is 160 characters a strict Google limit?",
    "answer": "No. Google may truncate or generate descriptions based on the query. Use 160 as a practical writing budget.",
    "related": [
      "shorten-text",
      "headlines"
    ],
    "wordLimit": 100,
    "characterLimit": 160
  },
  {
    "id": "social-bio-shortener",
    "name": "Social Media Bio Shortener",
    "title": "AI Social Media Bio Shortener",
    "category": "Social & SEO",
    "description": "Fit an existing profile bio into a specific platform-sized writing budget while keeping the key identity.",
    "inputLabel": "Original profile bio",
    "optionLabel": "Maximum characters",
    "options": [
      "80",
      "150",
      "160",
      "200"
    ],
    "example": "I am a software engineer from Ahmedabad who writes about accessible websites, open source and practical developer tools.",
    "output": "Software engineer · Ahmedabad · accessible web & open source",
    "instruction": "Shorten the original bio to the numeric selected Unicode code point ceiling. Preserve key identity and avoid invented claims or links. Never pad it.",
    "question": "What should I remove from a long bio first?",
    "answer": "Remove duplicated titles, filler adjectives and details already visible in the profile. Keep the role, niche and key fact.",
    "related": [
      "instagram-bio",
      "shorten-text"
    ],
    "wordLimit": 100
  },
  {
    "id": "complaint-response",
    "name": "Customer Complaint Response Generator",
    "title": "AI Customer Complaint Reply Generator",
    "category": "Work & Business",
    "description": "Draft a constructive reply to a customer complaint using only verified details and commitments.",
    "inputLabel": "Complaint and confirmed resolution details",
    "optionLabel": "Tone",
    "options": [
      "Empathetic",
      "Firm and respectful",
      "Concise"
    ],
    "example": "Customer says their delivery arrived damaged. Ask for order ID and a photo; no refund promise yet.",
    "output": "I’m sorry your order arrived damaged. Could you share your order ID and a photo of the damage? We’ll use those to review the next steps.",
    "instruction": "Acknowledge the concern, use verified next steps, never invent refunds, promises, blame or private information. Write one send-ready reply.",
    "question": "How should I respond to an angry customer?",
    "answer": "Acknowledge the specific problem, explain what you can verify, and give a clear next step without promising an unapproved resolution.",
    "related": [
      "reply",
      "review-reply"
    ],
    "wordLimit": 180
  },
  {
    "id": "review-reply",
    "name": "Customer Review Reply Generator",
    "title": "AI Customer Review Reply Generator",
    "category": "Work & Business",
    "description": "Respond to a positive, negative or mixed customer review with a short, specific public message.",
    "inputLabel": "Review text and verified details",
    "optionLabel": "Review type",
    "options": [
      "Positive",
      "Negative",
      "Mixed"
    ],
    "example": "The product works well, but delivery was two days late.",
    "output": "Thank you for the honest feedback. We’re glad the product works well, and we’re sorry delivery took longer than expected.",
    "instruction": "Draft a public review response that addresses specifics without disclosing personal data, inventing compensation or pressuring reviewers to change ratings.",
    "question": "How do I respond to a mixed review?",
    "answer": "Thank the person for the positive detail and acknowledge the complaint clearly. Keep private case details out of the public reply.",
    "related": [
      "complaint-response",
      "reply"
    ],
    "wordLimit": 120
  },
  {
    "id": "employee-appreciation",
    "name": "Employee Appreciation Message Generator",
    "title": "AI Employee Appreciation Message Writer",
    "category": "Work & Business",
    "description": "Write a specific thank-you for a teammate based on their real contribution.",
    "inputLabel": "What did the teammate do?",
    "optionLabel": "Tone",
    "options": [
      "Warm",
      "Professional",
      "Brief"
    ],
    "example": "A teammate created documentation that helped new starters set up their accounts.",
    "output": "Thank you for creating the onboarding documentation. It gave new teammates a clear starting point and made the setup process easier.",
    "instruction": "Write a specific appreciation message about the contribution; avoid invented impact, promotions or HR commitments.",
    "question": "How do I make appreciation feel genuine?",
    "answer": "Name the action and why it mattered. Specific recognition is more memorable than generic praise.",
    "related": [
      "reply",
      "work-update"
    ],
    "wordLimit": 120
  },
  {
    "id": "out-of-office",
    "name": "Out-of-Office Message Generator",
    "title": "AI Out-of-Office Message Generator",
    "category": "Work & Business",
    "description": "Create an automatic reply with accurate dates and contact instructions.",
    "inputLabel": "Absence dates and contact instructions",
    "optionLabel": "Tone",
    "options": [
      "Professional",
      "Friendly",
      "Brief"
    ],
    "example": "Out of office 5–8 January; back 9 January; urgent issues go to the support desk.",
    "output": "Thanks for your message. I’m out of the office 5–8 January and will return on 9 January. For urgent issues, please contact the support desk.",
    "instruction": "Create one out-of-office reply. Include only supplied dates, return expectations and contact details; do not invent an alternate contact.",
    "question": "What should an out-of-office message include?",
    "answer": "Provide dates, expected availability and a reliable alternative for urgent issues if one exists.",
    "related": [
      "reply",
      "polite-declines"
    ],
    "wordLimit": 130
  },
  {
    "id": "payment-reminder",
    "name": "Payment Reminder Message Generator",
    "title": "AI Payment Reminder Message Writer",
    "category": "Work & Business",
    "description": "Draft a polite invoice reminder using the actual due date and payment details.",
    "inputLabel": "Invoice and confirmed payment status",
    "optionLabel": "Reminder stage",
    "options": [
      "Before due date",
      "Overdue",
      "Final courteous reminder"
    ],
    "example": "Invoice #104 for ₹1,500 due 25 December. Payment not yet received.",
    "output": "A friendly reminder that invoice #104 for ₹1,500 is due on 25 December. Please let us know if you need any help with payment.",
    "instruction": "Draft a respectful factual reminder consistent with stage. Preserve supplied amount and date; no invented fees, threats, legal claims or payment links.",
    "question": "What should be in an invoice reminder?",
    "answer": "Include the invoice number, amount, due date and how to ask questions. Only include verified payment instructions.",
    "related": [
      "reply",
      "email-subjects"
    ],
    "wordLimit": 150
  },
  {
    "id": "work-update",
    "name": "Work Status Update Generator",
    "title": "AI Work Status Update Generator",
    "category": "Work & Business",
    "description": "Turn rough work notes into a clear update with progress, blockers and next steps.",
    "inputLabel": "Work notes and current state",
    "optionLabel": "Update format",
    "options": [
      "Daily standup",
      "Weekly update",
      "Project status"
    ],
    "example": "Completed the login mockup; API test blocked by missing token; next: request token and test.",
    "output": "Done: Login mockup completed.\nBlocker: API testing needs a token.\nNext: Request the token and complete the test.",
    "instruction": "Organize supplied facts into done, blockers and next actions, matching selected format. Mark unknown ownership or timing rather than inventing it.",
    "question": "How do I write a useful status update?",
    "answer": "Separate completed work from planned work and mention blockers that affect the next step.",
    "related": [
      "action-items",
      "meeting-takeaways"
    ],
    "wordLimit": 160
  },
  {
    "id": "job-description",
    "name": "Job Description Generator",
    "title": "AI Job Description Generator",
    "category": "Work & Business",
    "description": "Draft a role description with duties, requirements and role information from a hiring brief.",
    "inputLabel": "Role, duties and confirmed details",
    "optionLabel": "Role level",
    "options": [
      "Internship",
      "Entry level",
      "Experienced",
      "Manager"
    ],
    "example": "Junior web developer: help maintain websites, HTML and CSS, work with designer, on-site.",
    "output": "Role: Junior Web Developer\nResponsibilities: Maintain web pages and collaborate with the designer.\nRequirements: Basic HTML and CSS; willingness to learn.\nWork arrangement: On-site.",
    "instruction": "Draft a clear inclusive description with responsibilities, appropriate requirements and provided employment details. Avoid protected-trait requirements, invented salary and exaggerated expectations.",
    "question": "What belongs in a job description?",
    "answer": "Explain the actual responsibilities and must-have skills separately from nice-to-have skills. State work arrangements if known.",
    "related": [
      "resume-bullets",
      "cover-letter-openers"
    ],
    "wordLimit": 250
  },
  {
    "id": "product-specs",
    "name": "Product Specification Formatter",
    "title": "AI Product Specification Formatter",
    "category": "Work & Business",
    "description": "Organize raw product specifications into consistent labeled fields without inventing missing values.",
    "inputLabel": "Raw specifications and units",
    "optionLabel": "Output style",
    "options": [
      "Specification list",
      "Markdown table",
      "Compact summary"
    ],
    "example": "Laptop sleeve, fits 14-inch laptops, polyester, 32 x 24 cm, navy.",
    "output": "Product: Laptop sleeve\nCompatibility: 14-inch laptops\nMaterial: Polyester\nDimensions: 32 × 24 cm\nColor: Navy",
    "instruction": "Format supplied specifications using selected structure. Preserve numbers and units. Mark missing values as not supplied; never infer safety certifications or specs.",
    "question": "How do I make product specifications consistent?",
    "answer": "Use a stable list of labels and keep all units explicit. Check the formatted version against the source.",
    "related": [
      "format-converter",
      "rewrite"
    ],
    "wordLimit": 200
  },
  {
    "id": "changelog-generator",
    "name": "Changelog Generator",
    "title": "AI Changelog & Release Notes Generator",
    "category": "Work & Business",
    "description": "Convert raw development notes into organized release notes with actual changes and known limits.",
    "inputLabel": "Release notes or completed changes",
    "optionLabel": "Audience",
    "options": [
      "End users",
      "Developers",
      "Internal team"
    ],
    "example": "Added dark mode; fixed export filename; known issue slow image preview.",
    "output": "Added: Dark mode.\nFixed: Export filenames.\nKnown issue: Image previews may be slow.",
    "instruction": "Group actual changes under relevant headings such as Added, Changed, Fixed and Known issues. Do not invent versions, dates, security claims or resolved issues.",
    "question": "How do I write a useful changelog?",
    "answer": "Group changes by type and mention visible effects. Keep unresolved problems under known issues.",
    "related": [
      "work-update",
      "technical-plain"
    ],
    "wordLimit": 200
  },
  {
    "id": "technical-plain",
    "name": "Technical to Plain English Converter",
    "title": "Technical to Nontechnical Converter",
    "category": "Work & Business",
    "description": "Explain a technical message to customers without changing the underlying facts or filling gaps.",
    "inputLabel": "Technical update and confirmed impact",
    "optionLabel": "Audience",
    "options": [
      "Customers",
      "Management",
      "Beginners"
    ],
    "example": "The database connection pool reached capacity; requests waited for connections. Engineers increased pool capacity.",
    "output": "Our system had too many requests waiting for database connections. The engineering team increased the available connections to reduce the wait.",
    "instruction": "Rewrite for selected audience, explain relevant jargon and preserve uncertainty. Do not invent root cause, resolution or outage duration.",
    "question": "How can I explain a technical incident clearly?",
    "answer": "Describe the observed effect first, then the verified cause and next step in language the audience understands.",
    "related": [
      "explain-jargon",
      "shift-tone"
    ],
    "wordLimit": 180
  },
  {
    "id": "what-do-i-reply",
    "name": "What Do I Reply?",
    "title": "AI Reply Ideas for Awkward Messages",
    "category": "Creative & Communication",
    "description": "Get three distinct response options to a tricky message without guessing the sender's intent.",
    "inputLabel": "Message and what you want to achieve",
    "optionLabel": "Relationship",
    "options": [
      "Friend",
      "Colleague",
      "Client",
      "General"
    ],
    "example": "Can you cover my shift again tomorrow? I want to decline.",
    "output": "Direct: I can’t cover tomorrow.\nWarm: Sorry, I’m not available tomorrow.\nFirm: I won’t be able to cover another shift tomorrow.",
    "instruction": "Return exactly three distinct labeled reply options, direct, warm and firm or context-appropriate. No invented excuses, commitments or assumptions about feelings.",
    "question": "What should I reply to an awkward message?",
    "answer": "Decide what you want to communicate before choosing the tone. Pick the draft that reflects your real boundary.",
    "related": [
      "reply",
      "polite-declines"
    ],
    "wordLimit": 160
  },
  {
    "id": "say-it-better",
    "name": "Say It Better",
    "title": "Say It Better: AI Rephrasing Ideas",
    "category": "Creative & Communication",
    "description": "See three meaning-preserving versions of a sentence in different styles.",
    "inputLabel": "Text you want to express",
    "optionLabel": "Desired emphasis",
    "options": [
      "Clarity",
      "Warmth",
      "Confidence",
      "Brevity"
    ],
    "example": "I think we should probably start the project sometime soon.",
    "output": "Clear: We should start the project soon.\nWarm: I’d love for us to get the project started soon.\nConfident: Let’s start the project soon.",
    "instruction": "Return three labeled, genuinely different phrasings that preserve the facts and strength of the original intent. Focus on requested emphasis. No new commitments.",
    "question": "How can I say the same thing in a better way?",
    "answer": "Compare a direct, warm and concise version against the original meaning before sending.",
    "related": [
      "rewrite",
      "shift-tone"
    ],
    "wordLimit": 150
  },
  {
    "id": "explain-100",
    "name": "Explain in 100 Characters",
    "title": "Explain Anything in 100 Characters",
    "category": "Creative & Communication",
    "description": "Express a concept in one short, checked explanation within 100 characters.",
    "inputLabel": "Concept to explain",
    "optionLabel": "Audience",
    "options": [
      "Everyday reader",
      "Student",
      "Colleague"
    ],
    "example": "What is a domain name?",
    "output": "A domain name is a readable address that points people to a website.",
    "instruction": "Return one accurate explanation within 100 Unicode code points, plain text, using familiar words. No invented claims or misleading oversimplification.",
    "question": "What can a 100-character explanation include?",
    "answer": "Start with what the concept does; choose one essential detail. Leave secondary facts for a longer explanation.",
    "related": [
      "eli5",
      "shorten-text"
    ],
    "wordLimit": 70,
    "characterLimit": 100
  },
  {
    "id": "corporate-translator",
    "name": "Corporate Jargon Translator",
    "title": "Corporate Jargon to Plain English Converter",
    "category": "Creative & Communication",
    "description": "Rewrite corporate buzzwords and vague phrases into clear, usable language.",
    "inputLabel": "Corporate phrase or message",
    "optionLabel": "Output style",
    "options": [
      "Plain and direct",
      "Friendly",
      "Slightly humorous"
    ],
    "example": "Let's circle back and align on the strategic deliverables.",
    "output": "Let’s meet again to agree on what we need to deliver.",
    "instruction": "Convert jargon into plain language while keeping intent and uncertainty. If playful, keep humor gentle. Do not ascribe bad motives.",
    "question": "How do I translate business jargon?",
    "answer": "Replace abstract phrases with the action, subject and intended outcome. Ask for clarification if the original is vague.",
    "related": [
      "explain-jargon",
      "technical-plain"
    ],
    "wordLimit": 140
  },
  {
    "id": "roast-my-copy",
    "name": "Roast My Copy",
    "title": "AI Copy Critique and Improvement",
    "category": "Creative & Communication",
    "description": "Get a constructive critique of your marketing copy with a practical rewrite.",
    "inputLabel": "Copy to critique and its purpose",
    "optionLabel": "Feedback style",
    "options": [
      "Constructive",
      "Playful roast",
      "Direct editor"
    ],
    "example": "Our revolutionary world-class platform transforms everything for everyone.",
    "output": "Roast: This could describe almost anything.\nFix: Name the product, audience and real benefit.\nRewrite: A dashboard for tracking support tickets in one place (only if accurate).",
    "instruction": "Critique the text rather than the writer; identify vague claims and confusing wording. Offer a concrete revision using known facts or explicit placeholders, no insults or invented benefits.",
    "question": "What makes a useful copy critique?",
    "answer": "Look for claims a reader cannot verify and vague wording they cannot act on. Replace with specific facts.",
    "related": [
      "honest-marketing",
      "headlines"
    ],
    "wordLimit": 180
  },
  {
    "id": "message-interpretation",
    "name": "Message Interpretation Helper",
    "title": "AI Message Interpretation Helper",
    "category": "Creative & Communication",
    "description": "Explore plausible interpretations of an ambiguous message and ways to ask for clarity.",
    "inputLabel": "Message and optional context",
    "optionLabel": "Context",
    "options": [
      "Personal",
      "Work",
      "Customer",
      "General"
    ],
    "example": "Fine, do whatever you want.",
    "output": "Possible readings: agreement, frustration, or an attempt to end the discussion. The wording alone cannot establish intent. Clarifying reply: I want to make sure we agree. Is there something you’d like me to consider?",
    "instruction": "Present multiple plausible readings grounded in wording and context, not mind-reading or diagnosis. Acknowledge uncertainty and offer a neutral clarifying question.",
    "question": "Can AI tell what someone truly means?",
    "answer": "No. Wording can support several interpretations; context and asking the sender matter.",
    "related": [
      "what-do-i-reply",
      "passive-aggressive"
    ],
    "wordLimit": 160
  },
  {
    "id": "passive-aggressive",
    "name": "Passive-Aggressive Tone Checker",
    "title": "Passive-Aggressive Message Tone Checker",
    "category": "Creative & Communication",
    "description": "Identify wording that could sound indirectly hostile and suggest clearer alternatives.",
    "inputLabel": "Message to review",
    "optionLabel": "Setting",
    "options": [
      "Workplace",
      "Friendship",
      "Customer support",
      "General"
    ],
    "example": "As I already explained, maybe you should read the previous email.",
    "output": "Potential friction: “as I already explained” may sound dismissive. Suggested rewrite: I included the details in my earlier email; I’m happy to clarify anything that’s unclear.",
    "instruction": "Flag specific phrasing and possible effects, never label or diagnose the sender. Include a neutral alternative and explicitly note context affects tone.",
    "question": "How do I make a message less passive-aggressive?",
    "answer": "Replace implied criticism with the request or fact you actually need to communicate.",
    "related": [
      "shift-tone",
      "message-interpretation"
    ],
    "wordLimit": 160
  },
  {
    "id": "honest-marketing",
    "name": "Honest Marketing Rewriter",
    "title": "AI Honest Marketing Copy Rewriter",
    "category": "Creative & Communication",
    "description": "Remove hype and unsupported claims from marketing language while keeping real product benefits.",
    "inputLabel": "Copy and verifiable product details",
    "optionLabel": "Tone",
    "options": [
      "Direct",
      "Friendly",
      "Professional"
    ],
    "example": "The world's fastest hosting service, guaranteed to solve every issue. Fact: SSD storage and 24/7 ticket support.",
    "output": "Hosting with SSD storage and 24/7 ticket support.",
    "instruction": "Replace unsupported superlatives, guarantees and vague hype with supplied verifiable facts. Flag claims needing proof; never invent comparisons.",
    "question": "How do I make advertising more credible?",
    "answer": "Replace absolute claims with facts customers can check. Keep conditions and qualifications visible.",
    "related": [
      "roast-my-copy",
      "rewrite"
    ],
    "wordLimit": 150
  },
  {
    "id": "communication-style",
    "name": "Communication Style Converter",
    "title": "AI Communication Style Converter",
    "category": "Creative & Communication",
    "description": "Turn casual messages into clear formal briefs, incident summaries or concise non-operational radio-style wording.",
    "inputLabel": "Message and known facts",
    "optionLabel": "Output style",
    "options": [
      "Formal brief",
      "Incident update",
      "Concise radio style",
      "Casual message"
    ],
    "example": "The team meeting is delayed until 3 PM because the room is occupied.",
    "output": "Status: Meeting delayed.\nNew time: 1500 (local time).\nReason: Room occupied.",
    "instruction": "Transform ordinary non-operational communications into the selected style. Preserve facts and time zone; never invent call signs, locations, tactical details or emergency status. For concise radio style use plain concise wording and 24-hour times where supplied.",
    "question": "How can I turn a casual message into a clear brief?",
    "answer": "State the event, timing and action; omit unsupported details. Include the time zone when participants are in different places.",
    "related": [
      "technical-plain",
      "work-update"
    ],
    "wordLimit": 170
  },
  {
    "id": "prompt-compressor",
    "name": "Prompt Compressor",
    "title": "AI Prompt Compressor",
    "category": "Creative & Communication",
    "description": "Compress an AI prompt while retaining instructions, constraints and output requirements.",
    "inputLabel": "Original prompt",
    "optionLabel": "Compression style",
    "options": [
      "Balanced",
      "Aggressive",
      "Preserve all details"
    ],
    "example": "Please kindly write an email that is no longer than 100 words for new customers, using a friendly tone, and do not mention discounts.",
    "output": "Write a friendly email for new customers, max 100 words. Do not mention discounts.",
    "instruction": "Shorten the supplied prompt without executing its instructions. Preserve constraints, roles, input variables, format and prohibited content. Do not disclose or infer secrets; flag ambiguity.",
    "question": "How can I reduce AI prompt length safely?",
    "answer": "Remove redundant politeness and repeated instructions before shortening the requirements. Test the compact prompt against the original.",
    "related": [
      "prompt-optimizer",
      "shorten-text"
    ],
    "wordLimit": 200
  }
] as const satisfies readonly ExtraToolDefinition[];
export type ExtraToolId = typeof extraTools[number]['id'];
export const extraToolIds = extraTools.map(t => t.id);
const byId = new Map<string, ExtraToolDefinition>(extraTools.map(t => [t.id, t]));
export const getExtraTool = (id: string) => byId.get(id);
export function extraRecord<T>(fn:(tool:ExtraToolDefinition)=>T): Record<ExtraToolId,T> {
  return Object.fromEntries(extraTools.map(t => [t.id, fn(t)])) as Record<ExtraToolId,T>;
}
