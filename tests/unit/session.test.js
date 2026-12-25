import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { GameSession } from '../../js/session.js'

beforeEach(() => localStorage.clear())
afterEach(() => vi.restoreAllMocks())

describe('GameSession', () => {
  it('draws four different numbers from 0 to 9', () => {
    const { targetNumbers } = new GameSession()
    expect(new Set(targetNumbers).size).toBe(4)
    expect(targetNumbers.every(n => n >= 0 && n <= 9)).toBe(true)
  })

  it('never repeats a number from the previous game', () => {
    let previous = []
    for (let i = 0; i < 200; i++) {
      const { targetNumbers } = new GameSession()
      expect(targetNumbers).toHaveLength(4)
      expect(targetNumbers.some(n => previous.includes(n))).toBe(false)
      previous = targetNumbers
    }
  })

  it.each(['{broken', '"text"', '[0,1,2,3,4,5,6,7,8,9]'])(
    'still draws four numbers when the save is %s',
    saved => {
      vi.spyOn(console, 'warn').mockImplementation(() => {})
      localStorage.setItem('lastNumbers', saved)
      expect(new GameSession().targetNumbers).toHaveLength(4)
    }
  )

  it('asks two easy and two hard questions per number', () => {
    const session = new GameSession()
    for (let round = 0; round < 2; round++) {
      expect(session.currentRound).toBe(round)
      expect(session.isRoundStart()).toBe(true)
      const questions = []
      for (let i = 0; i < 4; i++) {
        questions.push([session.getLevel(), session.getHint()])
        session.advance()
      }
      expect(questions).toEqual([
        ['easy', 'picture'],
        ['easy', 'dots'],
        ['similar', 'listen'],
        ['similar-numbers', 'listen'],
      ])
    }
  })

  it('ends after 16 questions', () => {
    const session = new GameSession()
    for (let i = 0; i < 15; i++) session.advance()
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
