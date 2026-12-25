import { shuffle } from './shuffle.js'

// I and O are missing on purpose: they are too close to 1 and 0
const LETTERS = [...'ABCDEFGHJKLMNPQRTVWXYZ']

// Wrong answers that resemble each number. Pairs that look identical in the
// card fonts (1/I, 0/O) must stay out, or the question has two right answers.
export const LOOK_ALIKES = {
  0: { digits: [6, 8, 9], letters: ['C', 'D', 'G', 'Q'] },
  1: { digits: [7, 4, 2], letters: ['T', 'L', 'J'] },
  2: { digits: [7, 3, 5], letters: ['Z', 'S'] },
  3: { digits: [8, 2, 5], letters: ['E', 'B'] },
  4: { digits: [9, 1, 7], letters: ['A', 'H', 'Y'] },
  5: { digits: [6, 3, 2], letters: ['S', 'F'] },
  6: { digits: [9, 8, 5], letters: ['G', 'C', 'B'] },
  7: { digits: [1, 4, 2], letters: ['I', 'T', 'Z'] },
  8: { digits: [3, 6, 9], letters: ['B', 'S'] },
  9: { digits: [6, 8, 4], letters: ['P', 'Q', 'G'] },
}

// Returns the three shuffled cards for a question:
//   'easy':            the number and two clearly different letters
//   'similar':         the number, a similar number and a similar letter
//   'similar-numbers': the number and two similar numbers
export function buildChoices(target, level) {
  const { digits, letters } = LOOK_ALIKES[target]
  const similarDigits = shuffle(digits)

  let wrong
  if (level === 'easy') {
    wrong = shuffle(LETTERS.filter(l => !letters.includes(l))).slice(0, 2)
  } else if (level === 'similar') {
    wrong = [similarDigits[0], shuffle(letters)[0]]
  } else {
    wrong = similarDigits.slice(0, 2)
  }

  return shuffle([target, ...wrong])
}
