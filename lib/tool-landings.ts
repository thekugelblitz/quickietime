export const landingToolIds = ['active-voice', 'reply', 'polite-declines'] as const;
export type LandingTool = typeof landingToolIds[number];
export const isLandingTool = (id: string): id is LandingTool => landingToolIds.some(tool => tool === id);

export type VoiceDirection = 'passive-to-active' | 'active-to-passive';
export const voiceDirections = ['passive-to-active', 'active-to-passive'] as const;
export function voiceInstruction(direction: VoiceDirection = 'passive-to-active') {
  const common = 'Preserve the source meaning, tense, negation and names. Do not invent a person or team. Leave sentences that cannot be converted without changing the meaning intact and briefly explain in the angle field.';
  return direction === 'active-to-passive'
    ? 'Convert active voice to passive voice. Make the affected thing the subject and preserve a named actor with a by-phrase when needed. Leave intransitive sentences unchanged. ' + common
    : 'Convert passive voice to active voice. Use the actor explicitly named in the source or provided as a verified actor in context. If a sentence has no identifiable actor, leave it intact and briefly explain in the angle field. ' + common;
}

export type LandingExample = {
  label: string;
  input: string;
  output: string;
  context?: string;
  direction?: VoiceDirection;
};

type LandingContent = {
  intro: string;
  inputLabel: string;
  placeholder: string;
  action: string;
  examples: LandingExample[];
  related: { href: string; label: string }[];
  answers: { question: string; answer: string }[];
};

export const toolLandings: Record<LandingTool, LandingContent> = {
  'active-voice': {
    intro: 'Paste a sentence and switch between active and passive voice. Keep the same meaning and tense, and see when a sentence needs more context.',
    inputLabel: 'Sentence or short paragraph',
    placeholder: 'The refund was approved by the manager.',
    action: 'Convert voice',
    examples: [
      { label: 'Passive to active', input: 'The refund was approved by the manager.', output: 'The manager approved the refund.', direction: 'passive-to-active' },
      { label: 'Active to passive', input: 'The editor will review the draft tomorrow.', output: 'The draft will be reviewed by the editor tomorrow.', direction: 'active-to-passive' },
      { label: 'Missing actor', input: 'The refund was approved.', output: 'The refund was approved.', direction: 'passive-to-active' },
    ],
    answers: [
      { question: 'What’s the difference between active and passive voice?', answer: 'In active voice, the subject does the action: “The editor reviewed the draft.” In passive voice, the subject receives the action: “The draft was reviewed by the editor.” Both are grammatically valid; they place the emphasis on different things.' },
      { question: 'Why didn’t a sentence change?', answer: 'A passive sentence can omit the actor, as in “The refund was approved.” Supply the actor if you know it. An active sentence without a direct object, such as “The baby slept,” generally can’t be converted to passive voice without rewriting the meaning.' },
      { question: 'When should I keep the passive voice?', answer: 'Keep it when the result matters more than the actor, or when the actor is unknown. In a status update, “The payment was received on Friday” may tell the reader everything they need.' },
    ],
    related: [{ href: '/tools/rewrite', label: 'Rewrite a paragraph' }, { href: '/tools/shorten-text', label: 'Shorten text' }, { href: '/tools/fix-grammar', label: 'Fix grammar and typos' }],
  },
  reply: {
    intro: 'Paste the email or message you received, add what you want to say, and draft a reply you can edit before sending.',
    inputLabel: 'Message you received',
    placeholder: 'Paste an email, support request, or chat message.',
    action: 'Draft reply',
    examples: [
      { label: 'Customer support', input: 'My card payment didn’t go through. What should I do?', context: 'Ask for the error message and approximate payment time. Do not ask for card details or claim that the payment was checked.', output: 'I’m sorry the payment didn’t go through. Could you share the error message and roughly when it happened? Please leave out any card details.' },
      { label: 'Change a meeting', input: 'Can you make our meeting at 2 p.m. tomorrow?', context: 'I can’t make 2 p.m. I’m free at 4 p.m. tomorrow.', output: 'Thanks for checking. I can’t make 2 p.m. tomorrow, but I’m free at 4 p.m. Would that work for you?' },
      { label: 'Confirm receipt', input: 'Attached is the updated proposal. Could you confirm you received it?', context: 'Confirm receipt. Don’t promise a review date.', output: 'Thanks for sending the updated proposal. I’ve received it and will be in touch if I have any questions.' },
    ],
    answers: [
      { question: 'Does QuickieTime send my reply?', answer: 'No. It drafts text for you to edit and copy. You decide whether to send it and from which app.' },
      { question: 'What should I include in the reply notes?', answer: 'Include your intended outcome and any dates, prices, or actions you can confirm. If you can’t promise a refund or a delivery time, say so in the notes. Remove sensitive details from the original message before pasting it.' },
    ],
    related: [{ href: '/tools/polite-declines', label: 'Politely decline a request' }, { href: '/tools/shift-tone', label: 'Adjust the tone' }, { href: '/tools/email-subjects', label: 'Write an email subject line' }],
  },
  'polite-declines': {
    intro: 'Write a clear, courteous “no” to a meeting, extra work, or a client request. Add a reason or an alternative only if you want to share one.',
    inputLabel: 'What do you need to decline?',
    placeholder: 'Describe the request or paste the message you received.',
    action: 'Write a polite decline',
    examples: [
      { label: 'Decline a meeting', input: 'A colleague invited me to an optional meeting that overlaps with a deadline.', context: 'Decline and offer to read the notes. Keep the reason brief.', output: 'Thanks for inviting me. I need to focus on a deadline at that time, so I’ll skip this one. If you share the notes, I’ll catch up afterward.' },
      { label: 'Turn down extra work', input: 'A client asked me to add a second landing page to the current project.', context: 'The second page is out of scope. Offer to quote it separately.', output: 'Thanks for the suggestion. The second page is outside our current scope, so I can’t include it in this round. I’m happy to quote it separately if you’d like.' },
      { label: 'Decline a discount', input: 'A customer asked for a discount on an upcoming renewal.', context: 'I can’t offer a discount. Don’t promise a different price or package.', output: 'Thanks for asking. I can’t offer a discount on this renewal. I’m happy to clarify what’s included at the current rate.' },
    ],
    answers: [
      { question: 'How do I politely say no without overexplaining?', answer: 'Thank the person, state the decision clearly, and give a short reason only if it helps. An alternative is optional. Avoid suggesting a later date or a different price unless you can commit to it.' },
      { question: 'Can I keep the tone firm?', answer: 'Yes. Choose Clear and firm for a clear boundary or Warm for a softer message. Add any wording or commitment you want to avoid in your notes.' },
    ],
    related: [{ href: '/tools/reply', label: 'Draft another kind of reply' }, { href: '/tools/rsvp-reply', label: 'Respond to an invitation' }, { href: '/tools/shift-tone', label: 'Adjust the tone' }],
  },
};
