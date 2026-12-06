export const englishPractice = {
  path: '/guides/english-homework-help',
  title: 'English Homework Help: Active and Passive Voice Practice',
  seoTitle: 'English Practice: Active and Passive Voice',
  description: 'Practice active and passive voice with eight free English grammar exercises, hints, and explained answers. No account or AI credits needed.',
} as const;

export const voiceRounds = [
  {
    title: 'Spot the voice',
    questions: [
      {
        prompt: 'Is this sentence active or passive?',
        sentence: 'The school band played the song.',
        choices: ['Active', 'Passive'],
        answer: 0,
        hint: 'Who did the playing? Is that also the subject?',
        explanation: 'The school band is the subject and it does the action. “The song” receives the action.',
      },
      {
        prompt: 'Is this sentence active or passive?',
        sentence: 'The stage was decorated before the show.',
        choices: ['Active', 'Passive'],
        answer: 1,
        hint: 'Did the stage decorate something, or did someone decorate it?',
        explanation: 'The subject, “the stage,” receives the action. The verb is “was decorated,” and the sentence does not say who decorated it.',
      },
      {
        prompt: 'Is this sentence active or passive?',
        sentence: 'The runners were stretching before the race.',
        choices: ['Active', 'Passive'],
        answer: 0,
        hint: 'A form of “be” does not automatically make a sentence passive.',
        explanation: 'The runners do the stretching. “Were stretching” describes an action in progress, so the sentence is active.',
      },
    ],
  },
  {
    title: 'Switch the voice',
    questions: [
      {
        prompt: 'Change this sentence to passive voice. Keep the same tense and meaning.',
        sentence: 'The team solved the puzzle.',
        choices: ['The puzzle is solved by the team.', 'The team was solving the puzzle.', 'The puzzle was solved by the team.'],
        answer: 2,
        hint: 'Start with the puzzle, then use a past-tense form of “be.”',
        explanation: '“The puzzle” becomes the subject. “Was solved” keeps the action in the past, and “by the team” keeps the original doer.',
      },
      {
        prompt: 'Change this sentence to active voice. Keep the same tense and meaning.',
        sentence: 'The posters will be hung by the art club tomorrow.',
        choices: ['The art club hung the posters yesterday.', 'The art club will hang the posters tomorrow.', 'The art club will be hung by the posters tomorrow.'],
        answer: 1,
        hint: 'Start with the doer in the “by” phrase. Keep “will.”',
        explanation: 'The art club does the hanging. “Will hang” preserves the future tense and “tomorrow” keeps the same timing.',
      },
      {
        prompt: 'Change this sentence to passive voice. Keep the negative meaning.',
        sentence: 'The group did not choose the blue design.',
        choices: ['The blue design was not chosen by the group.', 'The blue design was chosen by the group.', 'The blue design is not chosen by the group.'],
        answer: 0,
        hint: 'Keep “not” and use a past-tense form of “be.”',
        explanation: '“Was not chosen” keeps the past tense and the negative meaning. Dropping “not” would reverse what the sentence says.',
      },
    ],
  },
  {
    title: 'Know when to stop',
    questions: [
      {
        prompt: 'What can you do if you want to name the specific person who locked the doors?',
        sentence: 'The doors were locked after practice.',
        choices: ['Say the coach locked them.', 'Check who locked them before naming anyone.', 'Say the doors locked the coach.'],
        answer: 1,
        hint: 'Check whether the sentence tells you who did the action.',
        explanation: 'The original sentence does not name the doer. You can write “Someone locked the doors after practice” in active voice, but naming a specific person requires more information.',
      },
      {
        prompt: 'Can you switch this sentence to passive voice without changing its meaning?',
        sentence: 'The little dog slept.',
        choices: ['Yes: The little dog was slept.', 'Yes: Someone slept the little dog.', 'No: There is no object to make the new subject.'],
        answer: 2,
        hint: 'What received the action of sleeping?',
        explanation: 'Here “slept” has no direct object. There is nothing to move into the subject position of a passive sentence.',
      },
    ],
  },
] as const;
