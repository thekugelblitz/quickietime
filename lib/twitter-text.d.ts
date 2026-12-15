declare module 'twitter-text' {
  const twitterText: {
    parseTweet(text: string): { weightedLength: number; valid: boolean };
    hasInvalidCharacters(text: string): boolean;
  };
  export default twitterText;
}
