export const utilityCatalog = [
  {
    "id": "word-counter",
    "name": "Word and Character Counter",
    "title": "Word & Character Counter Pro",
    "description": "Count words, Unicode characters, sentences, paragraphs and estimated reading time as you type.",
    "inputLabel": "Text to count",
    "example": "Hello world. This is a test.",
    "output": "6 words; 2 sentences",
    "question": "How do you count words in a paragraph?",
    "answer": "This counter uses Unicode word segmentation, omits whitespace from word count, and shows characters with and without spaces.",
    "related": [
      "reading-time",
      "speech-duration"
    ]
  },
  {
    "id": "case-converter",
    "name": "Text Case Converter",
    "title": "Change Text Case Online",
    "description": "Switch text between uppercase, lowercase, title case, sentence case and common developer identifier formats.",
    "inputLabel": "Text to convert",
    "example": "hello WORLD",
    "output": "Hello World",
    "question": "How can I convert text into title case?",
    "answer": "Choose title case to capitalize each word. For identifiers, choose camelCase, snake_case or kebab-case.",
    "related": [
      "text-cleaner",
      "remove-line-breaks"
    ]
  },
  {
    "id": "whatsapp-formatter",
    "name": "WhatsApp Text Formatter",
    "title": "WhatsApp Text Formatting Tool",
    "description": "Apply WhatsApp bold, italic, strike, monospace, quote or list formatting to selected text and copy your message.",
    "inputLabel": "Message to format",
    "example": "Meeting moved to Friday",
    "output": "*Meeting moved to Friday*",
    "question": "How do I make text bold in WhatsApp?",
    "answer": "Put one asterisk on either side of the text. The formatter adds the markers for you, ready to paste into a message.",
    "related": [
      "text-cleaner",
      "case-converter"
    ]
  },
  {
    "id": "remove-duplicates",
    "name": "Remove Duplicate Lines",
    "title": "Remove Duplicate Lines Online",
    "description": "Remove repeated lines from a pasted list, preserving first occurrences with an optional case-insensitive comparison.",
    "inputLabel": "One entry per line",
    "example": "apple\npear\napple",
    "output": "apple\npear",
    "question": "How do I remove duplicated names from a list?",
    "answer": "Paste one item per line; choose case-sensitive or case-insensitive matching. The first occurrence is kept.",
    "related": [
      "sort-lines",
      "text-cleaner"
    ]
  },
  {
    "id": "remove-line-breaks",
    "name": "Remove Line Breaks",
    "title": "Remove Line Breaks From Text",
    "description": "Join hard-wrapped text from a PDF or email into flowing lines. Choose to preserve paragraphs or join everything.",
    "inputLabel": "Text with line breaks",
    "example": "A line wrapped\nacross two lines.\n\nNew paragraph.",
    "output": "A line wrapped across two lines.\n\nNew paragraph.",
    "question": "How can I fix text copied from a PDF?",
    "answer": "Join line breaks within paragraphs while keeping blank lines between paragraphs. Check hyphenated words before using the result.",
    "related": [
      "text-cleaner",
      "case-converter"
    ]
  },
  {
    "id": "text-compare",
    "name": "Text Compare and Diff Checker",
    "title": "Online Text Compare & Diff Checker",
    "description": "Compare two versions line by line and see added, removed and unchanged lines without uploading documents.",
    "inputLabel": "Original text",
    "example": "The meeting is on Tuesday.\nBring a notebook.",
    "output": "- The meeting is on Tuesday.\n+ The meeting is on Friday.\n  Bring a notebook.",
    "question": "How do I compare two versions of a document?",
    "answer": "Paste the original and revised text. A minus marks a removed line, a plus marks an added one, and unchanged lines give context.",
    "related": [
      "text-cleaner",
      "word-counter"
    ]
  },
  {
    "id": "text-cleaner",
    "name": "Text Cleaner",
    "title": "Online Text Cleaner",
    "description": "Clean up pasted text by trimming extra spaces, excessive blank lines and optional invisible formatting characters.",
    "inputLabel": "Text to clean",
    "example": "  Hello   world.  \n\n\n  Next line.  ",
    "output": "Hello world.\n\nNext line.",
    "question": "Does this tool remove hidden formatting characters?",
    "answer": "It can optionally remove selected invisible markers. It keeps emoji joiners and writing-system controls intact by default.",
    "related": [
      "remove-line-breaks",
      "remove-duplicates"
    ]
  },
  {
    "id": "word-frequency",
    "name": "Word Frequency Counter",
    "title": "Online Word Frequency Counter",
    "description": "Find repeated words and how often they occur, with counts and percentages calculated from pasted text.",
    "inputLabel": "Text to analyze",
    "example": "Red blue red green red.",
    "output": "red: 3 (60%)\nblue: 1 (20%)\ngreen: 1 (20%)",
    "question": "How do I find repeated words in my writing?",
    "answer": "Count occurrences to locate words you may want to edit. Frequency alone does not determine whether a word should be removed.",
    "related": [
      "word-counter",
      "keyword-density"
    ]
  },
  {
    "id": "speech-duration",
    "name": "Speech Duration Calculator",
    "title": "Speech Duration Calculator",
    "description": "Estimate how long a speech will take at an adjustable speaking pace and optional pause allowance.",
    "inputLabel": "Speech script",
    "example": "Good morning everyone. Thank you for joining our meeting today.",
    "output": "10 words at 120 words/minute = 5 seconds",
    "question": "How long is a 600-word speech?",
    "answer": "At 120 words per minute it is about five minutes before pauses. Set your own speaking pace and rehearse to check.",
    "related": [
      "reading-time",
      "word-counter"
    ]
  },
  {
    "id": "reading-time",
    "name": "Reading Time Calculator",
    "title": "Reading Time Calculator",
    "description": "Estimate reading time from a passage or word count, using an adjustable words-per-minute setting.",
    "inputLabel": "Passage or word count",
    "example": "600",
    "output": "600 words at 200 words/minute = 3 minutes",
    "question": "How do I estimate reading time?",
    "answer": "Divide the number of words by the estimated reading speed. Technical text may take longer to understand.",
    "related": [
      "word-counter",
      "speech-duration"
    ]
  },
  {
    "id": "sms-calculator",
    "name": "SMS Segment Calculator",
    "title": "SMS Character & Segment Calculator",
    "description": "Estimate SMS encoding, units, segments and remaining capacity using GSM-7 and Unicode rules before sending a message.",
    "inputLabel": "SMS message",
    "example": "Hello!",
    "output": "GSM-7 · 6 units · 1 segment",
    "question": "Why do emojis make SMS messages use more segments?",
    "answer": "A non-GSM character can switch encoding to Unicode, lowering standard single-message capacity from 160 to 70 code units. Carrier rules may vary.",
    "related": [
      "word-counter",
      "text-cleaner"
    ]
  },
  {
    "id": "unicode-fonts",
    "name": "Unicode Stylized Text Generator",
    "title": "Unicode Font Generator for Social Bios",
    "description": "Convert standard Latin letters into Unicode bold, sans bold, monospace or fullwidth symbols you can copy.",
    "inputLabel": "Text to style",
    "example": "Hello",
    "output": "𝐇𝐞𝐥𝐥𝐨",
    "question": "Are these actual fonts?",
    "answer": "No. They are different Unicode characters, not fonts. Screen readers and search systems may handle them differently, so use them sparingly.",
    "related": [
      "whatsapp-formatter",
      "case-converter"
    ]
  },
  {
    "id": "text-repeater",
    "name": "Text Repeater",
    "title": "Repeat Text Online",
    "description": "Repeat a word or phrase an adjustable number of times with a chosen separator.",
    "inputLabel": "Text to repeat",
    "example": "hello",
    "output": "hello hello hello",
    "question": "How can I repeat text several times?",
    "answer": "Enter the text, choose a repetition count and a separator. The tool creates a bounded result without sending a request.",
    "related": [
      "sort-lines",
      "case-converter"
    ]
  },
  {
    "id": "sort-lines",
    "name": "Alphabetical List Sorter",
    "title": "Sort Lines Alphabetically Online",
    "description": "Sort a pasted list alphabetically, naturally by numbers, reverse it, or shuffle entries and optionally add line numbers.",
    "inputLabel": "List to organize",
    "example": "Banana\nApple\nCherry",
    "output": "Apple\nBanana\nCherry",
    "question": "How do I alphabetize a list with one item per line?",
    "answer": "Use ascending order. Natural sorting treats item2 before item10, while reversing preserves the existing order in reverse.",
    "related": [
      "remove-duplicates",
      "text-repeater"
    ]
  },
  {
    "id": "keyword-density",
    "name": "Keyword Density Checker",
    "title": "Keyword Frequency & Density Checker",
    "description": "Check how often a specific word or phrase appears and its percentage of total words.",
    "inputLabel": "Text to analyze",
    "example": "Fast hosting, secure hosting, reliable hosting.",
    "output": "hosting: 3 occurrences / 6 words = 50%",
    "question": "Is there an ideal keyword density for SEO?",
    "answer": "No universal percentage guarantees ranking. Use this check to spot unnecessary repetition and write naturally for readers.",
    "related": [
      "word-frequency",
      "word-counter"
    ]
  },
  {
    "id": "random-picker",
    "name": "Random Name Picker",
    "title": "Random Name Picker From a List",
    "description": "Randomly select one or more entries from a pasted list without replacement; optionally remove duplicate names.",
    "inputLabel": "Names or entries, one per line",
    "example": "Alex\nSam\nMira",
    "output": "One randomly selected name",
    "question": "How can I pick unique random names?",
    "answer": "Paste names one per line, set how many to select and choose whether repeated names count as separate entries.",
    "related": [
      "sort-lines",
      "remove-duplicates"
    ]
  },
  {
    "id": "nato-phonetic",
    "name": "NATO Phonetic Alphabet Converter",
    "title": "NATO Phonetic Alphabet Converter",
    "description": "Spell ordinary Latin letters using the NATO phonetic alphabet, including Alfa and Juliett, for clearer everyday communication.",
    "inputLabel": "Letters or ordinary text",
    "example": "QTAI",
    "output": "Quebec Tango Alfa India",
    "question": "How do I spell a word over the phone?",
    "answer": "Convert the letters into standard code words and read them in sequence. Other characters are left identifiable.",
    "related": [
      "military-time",
      "case-converter"
    ]
  },
  {
    "id": "military-time",
    "name": "Military Time Converter",
    "title": "12-Hour to 24-Hour Time Converter",
    "description": "Convert ordinary time between 12-hour AM/PM and four-digit 24-hour format, including midnight and noon.",
    "inputLabel": "Time to convert",
    "example": "3:30 PM",
    "output": "1530 · 15:30",
    "question": "What is midnight and noon in 24-hour time?",
    "answer": "Midnight is 00:00 or 0000. Noon is 12:00 or 1200. The tool does not infer a date or time zone.",
    "related": [
      "nato-phonetic",
      "speech-duration"
    ]
  }
] as const;
export type Utility = typeof utilityCatalog[number]['id'];
export const getUtility = (id:string) => utilityCatalog.find(t=>t.id===id);
export const utilityUrl = (id:Utility) => '/utilities/'+id;
export type UtilityDefinition = typeof utilityCatalog[number];
