import { beforeEach, describe, expect, it, vi } from 'vitest'
import { RewardsManager, STARS_PER_UNICORN } from '../../js/rewards.js'

const addStars = (rewards, count) => {
  for (let i = 0; i < count; i++) rewards.addStar()
}
const save = value =>
  localStorage.setItem('unicornRewards', JSON.stringify(value))

beforeEach(() => localStorage.clear())

describe('RewardsManager', () => {
  it('gives the first unicorn for free', () => {
    const rewards = new RewardsManager()
    expect(rewards.canUnlock()).toBe(true)
    expect(rewards.unlock(3)).toBe(true)
    expect(rewards.stars).toBe(0)
    expect(rewards.canUnlock()).toBe(false)
  })

  it('needs a full set of stars and uses all of them', () => {
    const rewards = new RewardsManager()
    rewards.unlock(1)
    addStars(rewards, STARS_PER_UNICORN - 1)
    expect(rewards.unlock(2)).toBe(false)
    expect(rewards.starsMissing()).toBe(1)
    addStars(rewards, 6)
    expect(rewards.unlock(2)).toBe(true)
    expect(rewards.stars).toBe(0)
  })

  it('does not unlock the same unicorn twice', () => {
    const rewards = new RewardsManager()
    rewards.unlock(1)
    addStars(rewards, STARS_PER_UNICORN)
    expect(rewards.unlock(1)).toBe(false)
    expect(rewards.stars).toBe(STARS_PER_UNICORN)
  })

  it('restores progress after a reload', () => {
    const rewards = new RewardsManager()
    rewards.unlock(5)
    addStars(rewards, 4)
    const restored = new RewardsManager()
    expect(restored.isUnlocked(5)).toBe(true)
    expect(restored.stars).toBe(4)
  })

  it('keeps unicorns from saves made before the star bank', () => {
    save({ unlockedIds: [1, 2], totalUnlocked: 2, lastUnlock: '2025-10-01' })
    const rewards = new RewardsManager()
    expect([...rewards.unlockedIds]).toEqual([1, 2])
    expect(rewards.stars).toBe(0)
  })

  it('ignores unknown ids and invalid stars', () => {
    save({ unlockedIds: [1, 99, 'x'], stars: -5 })
    const rewards = new RewardsManager()
    expect([...rewards.unlockedIds]).toEqual([1])
    expect(rewards.stars).toBe(0)
  })

  it('starts fresh when the save is broken or not writable', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    localStorage.setItem('unicornRewards', '{broken')
    const rewards = new RewardsManager()
    expect(rewards.unlockedIds.size).toBe(0)

    const setItem = vi
      .spyOn(Storage.prototype, 'setItem')
      .mockImplementation(() => {
        throw new Error('full')
      })
    expect(() => rewards.addStar()).not.toThrow()
    expect(warn).toHaveBeenCalledTimes(2)
    setItem.mockRestore()
    warn.mockRestore()
  })

  it('shows the queen once, also for collections from before', () => {
    save({ unlockedIds: Array.from({ length: 15 }, (_, i) => i + 1) })
    const rewards = new RewardsManager()
    expect(rewards.isQueenPending()).toBe(true)
    rewards.markQueenSeen()
    expect(new RewardsManager().isQueenPending()).toBe(false)
  })

  it('stops counting stars once everything is unlocked, until a reset', () => {
    save({ unlockedIds: Array.from({ length: 14 }, (_, i) => i + 1) })
    const rewards = new RewardsManager()
    addStars(rewards, STARS_PER_UNICORN + 2)
    rewards.unlock(15)
    expect(rewards.isAllUnlocked()).toBe(true)
    expect(rewards.canUnlock()).toBe(false)
    rewards.addStar()
    expect(rewards.stars).toBe(0)

    rewards.reset()
    expect(rewards.isStarterPending()).toBe(true)
    expect(rewards.isQueenPending()).toBe(false)
    expect(new RewardsManager().unlockedIds.size).toBe(0)
  })
})
