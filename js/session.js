import { shuffle } from './shuffle.js'

export const NUMBERS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
export const ROUNDS_PER_GAME = 5
export const QUESTIONS_PER_ROUND = 3

// Two easy questions, then a hard one that can be of either kind.
// See buildChoices() for what the levels mean.
function drawLevels() {
  const hard = Math.random() < 0.5 ? 'similar' : 'similar-numbers'
  return ['easy', 'easy', hard]
}

// The help fades out: picture, then only its dotted digit, then just the sound
const HINTS = ['picture', 'dots', 'listen']

// One game: five random numbers with three questions each
export class GameSession {
  constructor() {
    this.targetNumbers = shuffle(NUMBERS).slice(0, ROUNDS_PER_GAME)
    this.totalRounds = ROUNDS_PER_GAME
    this.currentRound = 0
    this.currentQuestion = 0
    this.levels = drawLevels()
    this.score = 0
  }

  getTargetNumber() {
    return this.targetNumbers[this.currentRound]
  }

  getLevel() {
    return this.levels[this.currentQuestion]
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
      this.levels = drawLevels()
    }
  }
}
