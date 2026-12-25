import { describe, expect, it } from 'vitest'
import { buildChoices, LOOK_ALIKES } from '../../js/choices.js'
import { NUMBERS } from '../../js/session.js'

const isDigit = choice => typeof choice === 'number'

describe.each(NUMBERS)('choices for %i', target => {
  // The cards are random, so check many draws of each question
  const draws = level =>
    Array.from({ length: 200 }, () => buildChoices(target, level))
  const wrong = choices => choices.filter(choice => choice !== target)
  const { digits, letters } = LOOK_ALIKES[target]

  it.each(['easy', 'similar', 'similar-numbers'])('%s: three cards', level => {
    for (const choices of draws(level)) {
      expect(new Set(choices).size).toBe(3)
      expect(choices.filter(choice => choice === target)).toHaveLength(1)
    }
  })

  it('easy: only clearly different letters', () => {
    for (const choices of draws('easy')) {
      expect(wrong(choices).some(isDigit)).toBe(false)
      expect(wrong(choices).some(c => letters.includes(c))).toBe(false)
    }
  })

  it('similar: a similar number and a similar letter', () => {
    for (const choices of draws('similar')) {
      const [digit] = wrong(choices).filter(isDigit)
      const [letter] = wrong(choices).filter(c => !isDigit(c))
      expect(digits).toContain(digit)
      expect(letters).toContain(letter)
    }
  })

  it('similar-numbers: two similar numbers', () => {
    for (const choices of draws('similar-numbers')) {
      expect(wrong(choices).every(c => digits.includes(c))).toBe(true)
    }
  })
})

it('never offers Q in an easy question for 0', () => {
  for (let i = 0; i < 500; i++) {
    expect(buildChoices(0, 'easy')).not.toContain('Q')
  }
})

it('never offers a letter that looks identical to the number', () => {
  expect(LOOK_ALIKES[0].letters).not.toContain('O')
  expect(LOOK_ALIKES[1].letters).not.toContain('I')
})
