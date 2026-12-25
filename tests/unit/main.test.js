import { readFileSync } from 'node:fs'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

beforeEach(() => {
  vi.useFakeTimers()
  vi.stubGlobal(
    'Audio',
    class {
      play = async () => {}
    }
  )
  const html = readFileSync('index.html', 'utf8')
  document.body.innerHTML = html.slice(
    html.indexOf('<div'),
    html.indexOf('<script')
  )
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

it('starts the game, the particles and offline support', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  const register = vi.fn().mockRejectedValue(new Error('blocked'))
  Object.defineProperty(navigator, 'serviceWorker', {
    configurable: true,
    value: { register },
  })

  await import('../../js/main.js')
  document.dispatchEvent(new Event('DOMContentLoaded'))
  await vi.advanceTimersByTimeAsync(0)
  expect(register).toHaveBeenCalledWith('/service-worker.js')
  expect(warn).toHaveBeenCalled() // a failing registration is not fatal

  document.getElementById('lang-en').click()
  await vi.advanceTimersByTimeAsync(700)
  expect(document.getElementById('start-screen').classList).toContain('hidden')
})

it('keeps the number of particles steady', async () => {
  const { ParticleSystem } = await import('../../js/particles.js')
  const container = document.getElementById('particles-container')
  container.replaceChildren()
  const system = new ParticleSystem()
  vi.advanceTimersByTime(30_000)
  expect(container.children.length).toBeGreaterThan(8)
  vi.advanceTimersByTime(300_000)
  expect(container.children.length).toBeLessThanOrEqual(system.maxParticles)
  expect(container.children.length).toBe(system.particles.length)
})

it('loads analytics on the live site only', async () => {
  const analytics = () =>
    document.querySelector('script[src="/_vercel/insights/script.js"]')
  await import('../../js/main.js')

  document.dispatchEvent(new Event('DOMContentLoaded'))
  expect(analytics()).toBeNull()

  // `jsdom` is provided by Vitest's jsdom environment
  globalThis.jsdom.reconfigure({ url: 'https://game.example/' })
  document.dispatchEvent(new Event('DOMContentLoaded'))
  expect(analytics()).not.toBeNull()
  window.va('event')
  expect(window.vaq).toHaveLength(1)
})
