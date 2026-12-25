export const STARS_PER_UNICORN = 10
const STORAGE_KEY = 'unicornRewards'

const UNICORN_FILES = [
  '01_luna.jpg',
  '02_stella.jpg',
  '03_aurora.jpg',
  '04_nova.jpg',
  '05_ginger.jpg',
  '06_sunny.jpg',
  '07_pixie.jpg',
  '08_rainbow.jpg',
  '09_snowflake.jpg',
  '10_starlight.jpg',
  '11_donna.jpg',
  '12_sparkle.jpg',
  '13_dreamy.jpg',
  '14_magic.jpg',
  '15_elsa.jpg',
]

// Unicorn collection and the stars saved up for the next one.
// The first unicorn is free. Every further one needs STARS_PER_UNICORN and uses
// up all saved stars, so a perfect game gives exactly one unicorn.
export class RewardsManager {
  constructor() {
    this.unicorns = UNICORN_FILES.map(filename => {
      const [id, name] = filename.replace('.jpg', '').split('_')
      return {
        id: Number(id),
        name: name.charAt(0).toUpperCase() + name.slice(1),
        path: `assets/rewards/${filename}`,
      }
    })
    this.unlockedIds = new Set()
    this.stars = 0
    this.queenSeen = false
    this.load()
  }

  load() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}
      const knownIds = this.unicorns.map(unicorn => unicorn.id)
      if (Array.isArray(saved.unlockedIds)) {
        this.unlockedIds = new Set(
          saved.unlockedIds.filter(id => knownIds.includes(id))
        )
      }
      // Saves from before the star bank have no `stars`
      if (Number.isInteger(saved.stars) && saved.stars > 0) {
        this.stars = saved.stars
      }
      this.queenSeen = saved.queenSeen === true
    } catch (error) {
      console.warn('Could not load rewards progress:', error)
    }
  }

  save() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          unlockedIds: [...this.unlockedIds],
          stars: this.stars,
          queenSeen: this.queenSeen,
        })
      )
    } catch (error) {
      console.warn('Could not save rewards progress:', error)
    }
  }

  isUnlocked(id) {
    return this.unlockedIds.has(id)
  }

  isStarterPending() {
    return this.unlockedIds.size === 0
  }

  isAllUnlocked() {
    return this.unlockedIds.size >= this.unicorns.length
  }

  starsMissing() {
    return Math.max(0, STARS_PER_UNICORN - this.stars)
  }

  // The queen appears once, after the last unicorn. Collections that were
  // completed before she existed have no `queenSeen` and get to see her too.
  isQueenPending() {
    return this.isAllUnlocked() && !this.queenSeen
  }

  markQueenSeen() {
    this.queenSeen = true
    this.save()
  }

  canUnlock() {
    if (this.isAllUnlocked()) return false
    return this.isStarterPending() || this.starsMissing() === 0
  }

  addStar() {
    if (this.isAllUnlocked()) return
    this.stars++
    this.save()
  }

  unlock(id) {
    if (!this.canUnlock() || this.isUnlocked(id)) return false
    this.unlockedIds.add(id)
    this.stars = 0
    this.save()
    return true
  }

  reset() {
    this.unlockedIds.clear()
    this.stars = 0
    this.queenSeen = false
    this.save()
  }
}
