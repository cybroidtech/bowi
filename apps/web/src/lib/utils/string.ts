export const truncate = (text: string, length: number): string => {
  if (text.length <= length) return text;
  if (text.startsWith('<p>') && !text.endsWith('</p>')) {
    return `${text.slice(0, length)}...</p>`;
  } else {
    return `${text.slice(0, length)}...`;
  }
};

export const truncateWords = (text: string, words: number): string => {
  const wordsArray = text.split(' ');
  if (wordsArray.length <= words) return text;
  return `${wordsArray.slice(0, words).join(' ')}...`;
};