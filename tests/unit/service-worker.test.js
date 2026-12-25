// @vitest-environment node
import { existsSync, globSync, readFileSync } from 'node:fs'
import vm from 'node:vm'
import { describe, expect, it, vi } from 'vitest'

const source = readFileSync('service-worker.js', 'utf8')
const listed = [...source.matchAll(/^ {2}'(\/[^']*)',$/gm)].map(m => m[1])

function load({ cached = {}, fetch = vi.fn() } = {}) {
  const handlers = {}
  const context = {
    self: {
      addEventListener: (type, handler) => (handlers[type] = handler),
      location: { origin: 'https://game.test' },
    },
    caches: {
      match: async request => cached[request.url || request]?.clone(),
    },
    fetch,
    Request,
    Response,
    Promise,
  }
  vm.runInNewContext(source, context)
  return ({ url = 'https://game.test/a.mp3', range, mode, method = 'GET' }) => {
    let response
    handlers.fetch({
      request: { url, mode, method, headers: new Headers(range && { range }) },
      respondWith: promise => (response = promise),
    })
    return response
  }
}

describe('precache list', () => {
  it('only lists files that exist', () => {
    const missing = listed.filter(url => url !== '/' && !existsSync(`.${url}`))
    expect(missing).toEqual([])
  })

  it('contains every script, font, sound and unicorn', () => {
    const needed = globSync([
      'js/*.js',
      'assets/fonts/*.woff2',
      'assets/audio/*/*.mp3',
      'assets/rewards/*.jpg',
    ]).map(file => `/${file}`)
    expect(needed.filter(url => !listed.includes(url))).toEqual([])
  })
})

describe('fetch', () => {
  const cached = { 'https://game.test/a.mp3': new Response('0123456789') }

  it.each([
    ['bytes=0-1', 206, '01'],
    ['bytes=7-', 206, '789'],
    ['bytes=8-99', 206, '89'],
    ['bytes=50-60', 416, ''],
    ['bytes=-3', 200, '0123456789'],
    [undefined, 200, '0123456789'],
  ])('answers range %s with %i', async (range, status, body) => {
    const response = await load({ cached })({ range })
    expect(response.status).toBe(status)
    expect(await response.text()).toBe(body)
  })

  it('goes to the network for anything not cached', async () => {
    const fetch = vi.fn(async () => new Response('net'))
    const response = await load({ fetch })({})
    expect(await response.text()).toBe('net')
  })

  it('shows the game when a page is opened offline', async () => {
    const fetch = vi.fn(async () => {
      throw new TypeError('offline')
    })
    const request = load({
      fetch,
      cached: { '/index.html': new Response('game') },
    })
    const page = await request({ mode: 'navigate' })
    expect(await page.text()).toBe('game')
    await expect(request({ mode: 'cors' })).rejects.toThrow('offline')
  })

  it('leaves other sites and non-GET requests alone', () => {
    const request = load()
    expect(request({ url: 'https://other.test/x' })).toBeUndefined()
    expect(request({ method: 'POST' })).toBeUndefined()
  })
})
