import { shuffle } from './shuffle.js'

export const NUMBERS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
export const ROUNDS_PER_GAME = 4
export const QUESTIONS_PER_ROUND = 4
const STORAGE_KEY = 'lastNumbers'

// Two easy questions, then two hard ones. See buildChoices() for the levels.
const LEVELS = ['easy', 'easy', 'similar', 'similar-numbers']

// The help fades out: picture, then only its dotted digit, then just the sound
const HINTS = ['picture', 'dots', 'listen', 'listen']

function loadLastNumbers() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    // Too many numbers would not leave enough for a new game
    return Array.isArray(saved) ? saved.slice(0, ROUNDS_PER_GAME) : []
  } catch (error) {
    console.warn('Could not load the last numbers:', error)
    return []
  }
}

function saveLastNumbers(numbers) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(numbers))
  } catch (error) {
    console.warn('Could not save the last numbers:', error)
  }
}

// Random numbers, but none from the previous game
function drawNumbers() {
  const last = loadLastNumbers()
  const numbers = shuffle(NUMBERS.filter(n => !last.includes(n))).slice(
    0,
    ROUNDS_PER_GAME
  )
  saveLastNumbers(numbers)
  return numbers
}

// One game: four random numbers with four questions each
export class GameSession {
  constructor() {
    this.targetNumbers = drawNumbers()
    this.totalRounds = ROUNDS_PER_GAME
    this.currentRound = 0
    this.currentQuestion = 0
    this.score = 0
  }

  getTargetNumber() {
    return this.targetNumbers[this.currentRound]
  }

  getLevel() {
    return LEVELS[this.currentQuestion]
  }

  getHint() {
    return HINTS[this.currentQuestion]
  }

  isRoundStart() {
    return this.currentQuestion === 0
  }

  isComplete() {
    return this.currentRound >= this.totalRounds
  }

  recordAnswer(isCorrect) {
    if (isCorrect) this.score++
  }

  advance() {
    this.currentQuestion++
    if (this.currentQuestion >= QUESTIONS_PER_ROUND) {
      this.currentRound++
      this.currentQuestion = 0
    }
  }
}
