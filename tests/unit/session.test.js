import { afterEach, describe, expect, it, vi } from 'vitest'
import { GameSession } from '../../js/session.js'

afterEach(() => vi.restoreAllMocks())

describe('GameSession', () => {
  it('draws five different numbers from 0 to 9', () => {
    const { targetNumbers } = new GameSession()
    expect(new Set(targetNumbers).size).toBe(5)
    expect(targetNumbers.every(n => n >= 0 && n <= 9)).toBe(true)
  })

  it.each([
    [0.1, 'similar'],
    [0.9, 'similar-numbers'],
  ])('asks two easy and one hard question (%f: %s)', (random, hard) => {
    vi.spyOn(Math, 'random').mockReturnValue(random)
    const session = new GameSession()
    for (let round = 0; round < 2; round++) {
      expect(session.currentRound).toBe(round)
      expect(session.isRoundStart()).toBe(true)
      const questions = []
      for (let i = 0; i < 3; i++) {
        questions.push([session.getLevel(), session.getHint()])
        session.advance()
      }
      expect(questions).toEqual([
        ['easy', 'picture'],
        ['easy', 'dots'],
        [hard, 'listen'],
      ])
    }
  })

  it('ends after 15 questions', () => {
    const session = new GameSession()
    for (let i = 0; i < 14; i++) session.advance()
    expect(session.isComplete()).toBe(false)
    session.advance()
    expect(session.isComplete()).toBe(true)
  })

  it('counts only correct answers', () => {
    const session = new GameSession()
    session.recordAnswer(true)
    session.recordAnswer(false)
    expect(session.score).toBe(1)
  })
})
