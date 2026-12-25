import { readFileSync } from 'node:fs'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const html = readFileSync('index.html', 'utf8')
const body = html.slice(html.indexOf('<main'), html.indexOf('<script'))
const ALL_IDS = Array.from({ length: 15 }, (_, i) => i + 1)

const $ = selector => document.querySelector(selector)
const $$ = selector => [...document.querySelectorAll(selector)]
const wait = ms => vi.advanceTimersByTime(ms)
const visibleScreen = () =>
  $$('main > div').filter(s => !s.classList.contains('hidden'))[0].id
const saved = () => JSON.parse(localStorage.getItem('unicornRewards'))

let played
let game

class FakeAudio extends EventTarget {
  constructor(src) {
    super()
    this.src = src
    this.pause = vi.fn()
  }
  play() {
    played.push(this)
    return Promise.resolve()
  }
  cloneNode() {
    return new FakeAudio(this.src)
  }
}

async function start({ rewards, language } = {}) {
  if (rewards) localStorage.setItem('unicornRewards', JSON.stringify(rewards))
  if (language) localStorage.setItem('preferredLanguage', language)
  const { GameController } = await import('../../js/controller.js')
  game = new GameController()
  game.init()
}

function startGame() {
  $('#lang-en').click()
  wait(700)
  $('#intro-screen').click()
  wait(1700)
}

function answer(correct) {
  $(
    correct ? '#choices [data-correct]' : '#choices button:not([data-correct])'
  ).click()
  wait(correct ? 1700 : 2700)
}

function playRound(correct = 4) {
  wait(5000)
  $('#number-presentation').click()
  wait(700)
  for (let i = 0; i < 4; i++) answer(i < correct)
  wait(1700)
}

beforeEach(() => {
  vi.useFakeTimers()
  localStorage.clear()
  document.body.innerHTML = body
  played = []
  vi.stubGlobal('Audio', FakeAudio)
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('starting', () => {
  it('offers a starter unicorn first, then the intro', async () => {
    await start()
    $('#lang-de').click()
    wait(700)
    expect(visibleScreen()).toBe('rewards-screen')
    expect(document.documentElement.lang).toBe('de')

    $('#rewards-screen').click() // nothing picked yet
    wait(700)
    expect(visibleScreen()).toBe('rewards-screen')

    $('.mystery-card').click()
    $$('.mystery-card')[1].click() // only one pick, also while flipping
    $('#rewards-screen').click()
    wait(1600)
    expect(saved().unlockedIds).toHaveLength(1)
    expect($('#unicorn-modal').classList).toContain('active')

    $('#unicorn-modal').click()
    $$('.mystery-card')[0].click()
    expect(saved().unlockedIds).toHaveLength(1)

    $('#rewards-continue-button').click()
    wait(700)
    expect(visibleScreen()).toBe('intro-screen')
  })

  it('starts only one game on a double tap', async () => {
    await start({ rewards: { unlockedIds: [1] } })
    $('#lang-en').click()
    wait(700)
    $('#play-button').click()
    const { session } = game
    $('#play-button').click()
    expect(game.session).toBe(session)
  })

  it('offers a unicorn that was earned but not picked yet', async () => {
    await start({ rewards: { unlockedIds: [1], stars: 10 } })
    $('#lang-en').click()
    wait(700)
    expect(visibleScreen()).toBe('rewards-screen')
  })
})

it('can be played when the browser blocks storage', async () => {
  vi.spyOn(console, 'warn').mockImplementation(() => {})
  const blocked = () => {
    throw new DOMException('blocked', 'SecurityError')
  }
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(blocked)
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(blocked)
  await start()
  $('#lang-de').click()
  wait(700)
  expect(visibleScreen()).toBe('rewards-screen')
})

describe('playing', () => {
  beforeEach(() => start({ rewards: { unlockedIds: [1] } }))

  it('shows number, picture and then lets the child continue', () => {
    startGame()
    expect(visibleScreen()).toBe('number-presentation')
    const number = String(game.session.getTargetNumber())
    expect($('#presented-number').textContent).toBe(number)
    expect(played.at(-1).src).toBe(`assets/audio/en/${number}.mp3`)

    $('#number-presentation').click()
    expect($('#presentation-instruction').textContent).toBe('Please wait...')
    wait(1000)
    expect($('#presentation-instruction').textContent).toBe('Listen...')
    wait(2000)
    expect($('#presented-picture').className).toContain('picture-fade-in')
    wait(2000)
    $('#number-presentation').click()
    wait(700)
    expect(visibleScreen()).toBe('game-screen')
  })

  it('repeats the narration when the picture is tapped', () => {
    startGame()
    wait(5000)
    $('#number-presentation').click()
    wait(700)
    const before = played.length
    $('#picture-hint').click()
    expect(played).toHaveLength(before + 1)
  })

  it('shows the solution after a wrong answer and gives no star', () => {
    startGame()
    wait(5000)
    $('#number-presentation').click()
    wait(700)
    $('#choices button:not([data-correct])').click()
    $('#choices [data-correct]').click() // too late
    expect($('#choices .is-wrong')).not.toBeNull()
    expect($('#choices [data-correct]').className).toContain('is-solution')
    expect(game.session.score).toBe(0)
    expect(game.rewards.stars).toBe(0)
  })

  it('fades the hint out from question to question', () => {
    startGame()
    wait(5000)
    $('#number-presentation').click()
    wait(700)
    const hint = $('#picture-hint')
    expect(hint.dataset.hint).toBe('picture')
    answer(true)
    expect(hint.dataset.hint).toBe('dots')
    answer(true)
    expect(hint.dataset.hint).toBe('listen')
    expect(hint.querySelector('.number-picture')).toBeNull()

    const before = played.length
    hint.click() // the narration is still available
    expect(played).toHaveLength(before + 1)

    $('#choices button:not([data-correct])').click()
    expect(hint.querySelector('.number-picture')).not.toBeNull()
  })

  it('gives one unicorn after a perfect game', () => {
    startGame()
    for (let i = 0; i < 3; i++) {
      playRound()
      expect(visibleScreen()).toBe('number-presentation') // no interruption
    }
    playRound()
    expect(visibleScreen()).toBe('end-screen')
    expect($('#score-display').textContent).toBe('You earned 16 stars!')
    expect($('#next-unicorn').textContent).toBe('You can pick a new unicorn!')

    $('#end-button').click()
    wait(700)
    expect($('#rewards-instruction').textContent).toContain('1/15')
    $('.mystery-card').click()
    wait(1600)
    expect($('#rewards-instruction').textContent).toBe(
      '2 of 15 unicorns collected!'
    )
    expect(saved().stars).toBe(0)
    $('#unicorn-modal').click()
    $('#rewards-continue-button').click()
    wait(700)
    expect(visibleScreen()).toBe('intro-screen')

    // The welcome was spoken at the start and is not repeated
    const welcomes = played.filter(audio => audio.src.endsWith('/intro.mp3'))
    expect(welcomes).toHaveLength(1)
  })

  it('carries stars over to the next game', () => {
    startGame()
    for (let i = 0; i < 4; i++) playRound(1)
    $('#end-button').click()
    wait(1700)
    for (let i = 0; i < 4; i++) playRound(2)
    expect($('#next-unicorn').textContent).toBe('You can pick a new unicorn!')
  })

  it('offers a new game when the stars are not enough', () => {
    startGame()
    for (let i = 0; i < 4; i++) playRound(1)
    expect(visibleScreen()).toBe('end-screen')
    expect($('#score-display').textContent).toBe('You earned 4 stars!')
    expect($('#next-unicorn').textContent).toContain('6 more stars')
    expect($$('#end-screen .is-filled')).toHaveLength(4)

    $('#end-button').click()
    wait(1700)
    expect(visibleScreen()).toBe('number-presentation')
    expect(game.session.score).toBe(0)
  })
})

describe('full collection', () => {
  it('goes home after the last unicorn, where it can be reset', async () => {
    await start({ rewards: { unlockedIds: ALL_IDS.slice(1), stars: 10 } })
    expect($('#start-screen .reset-button').classList).toContain('hidden')
    $('#lang-en').click()
    wait(700)
    $('.mystery-card').click()
    wait(1600)
    expect($('#rewards-instruction').textContent).toContain('Amazing')
    $('#rewards-continue-button').click()
    wait(700)
    const queen = $('#queen-overlay')
    expect(queen.classList).toContain('active')
    expect($$('#queen-confetti span').length).toBeGreaterThan(20)
    queen.click() // the celebration cannot be tapped away at once
    expect(queen.classList).toContain('active')
    wait(3500)
    $('#queen-continue').click()
    expect(queen.classList).not.toContain('active')
    expect(saved().queenSeen).toBe(true)
    expect(visibleScreen()).toBe('intro-screen')
    wait(700)
    expect($('#intro-screen .reset-button').classList).not.toContain('hidden')

    $('#intro-screen .reset-button').click()
    expect(game.session).toBeNull() // the tap must not start a game
    expect($('#reset-dialog').classList).toContain('active')
    $('#reset-dialog').click()
    expect($('#reset-dialog').classList).not.toContain('active')
    expect(saved().unlockedIds).toHaveLength(15)

    $('#intro-screen .reset-button').click()
    $('#reset-confirm').click()
    wait(700)
    expect(visibleScreen()).toBe('start-screen')
    expect(saved()).toEqual({
      unlockedIds: [],
      stars: 0,
      queenSeen: false,
    })
    expect($('#start-screen .reset-button').classList).toContain('hidden')

    // Starting over is a new beginning, with the spoken welcome
    played = []
    $('#lang-en').click()
    wait(700)
    $('.mystery-card').click()
    wait(1600)
    $('#rewards-continue-button').click()
    wait(700)
    expect(played.at(-1).src).toBe('assets/audio/en/intro.mp3')
  })

  it('shows the queen to players who finished before she existed', async () => {
    await start({ rewards: { unlockedIds: ALL_IDS } })
    $('#lang-en').click()
    wait(4000)
    expect($('#queen-overlay').classList).toContain('active')
    $('#queen-overlay').click()
    expect($('#queen-overlay').classList).not.toContain('active')

    wait(400)
    $('#intro-screen').click() // second tap of a double tap
    expect(game.session).toBeNull()

    wait(300)
    $('#intro-screen .gallery-button').click() // visit her again
    wait(700)
    expect(game.session).toBeNull()
    expect($$('#gallery-grid .unicorn-card')).toHaveLength(16)
    $('.queen-card').click()
    expect($('#queen-overlay').classList).toContain('active')
  })

  it('can be reset right on the start screen', async () => {
    await start({ rewards: { unlockedIds: ALL_IDS }, language: 'de' })
    const button = $('#start-screen .reset-button')
    expect(button.textContent.trim()).toBe('Einhörner neu sammeln')
    button.click()
    $('#reset-confirm').click()
    expect(visibleScreen()).toBe('start-screen')
    expect(saved().unlockedIds).toEqual([])
  })

  it('still ends a game properly, without star meters', async () => {
    await start({ rewards: { unlockedIds: ALL_IDS, queenSeen: true } })
    startGame()
    for (let i = 0; i < 4; i++) playRound()
    expect(visibleScreen()).toBe('end-screen')
    expect($('#next-unicorn').textContent).toContain('all unicorns')
    expect($('#end-screen .star-meter').classList).toContain('hidden')
  })

  it('views unlocked unicorns and closes them with Escape', async () => {
    await start({ rewards: { unlockedIds: [1, 2], stars: 10 } })
    $('#lang-en').click()
    wait(700)
    $('.unicorn-card').click()
    expect($('#modal-unicorn-name').textContent).toBe('Luna')
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    expect($('#unicorn-modal').classList).not.toContain('active')
  })
})

describe('gallery', () => {
  const hidden = screen =>
    $(`#${screen} .gallery-button`).classList.contains('hidden')

  it('is not offered without a unicorn', async () => {
    await start()
    expect(hidden('start-screen')).toBe(true)
    expect(hidden('intro-screen')).toBe(true)
  })

  it('shows only the unlocked unicorns and leads back', async () => {
    await start({ rewards: { unlockedIds: [2, 5, 9] }, language: 'de' })
    expect(hidden('start-screen')).toBe(false)
    $('#start-screen .gallery-button').click()
    wait(700)
    expect(visibleScreen()).toBe('gallery-screen')
    expect(
      $$('#gallery-grid .card-name').map(name => name.textContent)
    ).toEqual(['Stella', 'Ginger', 'Snowflake'])

    $('#gallery-grid .unicorn-card').click()
    expect($('#modal-unicorn-name').textContent).toBe('Stella')
    $('#unicorn-modal').click()

    window.dispatchEvent(new Event('resize'))
    $('#gallery-back').click()
    wait(700)
    expect(visibleScreen()).toBe('start-screen')
  })

  it('does not start a game on a double tap on the back button', async () => {
    await start({ rewards: { unlockedIds: [2] } })
    $('#lang-en').click()
    wait(700)
    $('#intro-screen .gallery-button').click()
    wait(700)
    $('#gallery-back').click()
    wait(350) // the intro is fading in, a tap on it starts a game
    $('#intro-screen').click()
    expect(game.session).toBeNull()

    wait(300)
    $('#intro-screen').click()
    expect(game.session).not.toBeNull()
  })
})

describe('audio', () => {
  it('survives missing or blocked audio', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { AudioManager, SoundEffects } = await import('../../js/audio.js')
    const audio = new AudioManager()
    expect(audio.getTranslation('endScreen.greatJob')).toBe(
      'endScreen.greatJob'
    )
    await audio.playNumberAudio(1) // no language yet
    audio.updateUILanguage()

    audio.setLanguage('en')
    expect(audio.getTranslation('no.such.key')).toBe('no.such.key')

    const missing = audio.playNumberAudio(1)
    audio.currentAudio.dispatchEvent(new Event('error'))
    await expect(missing).rejects.toBeDefined()

    const finished = audio.playNumberAudio(2)
    audio.currentAudio.dispatchEvent(new Event('ended'))
    await finished

    vi.spyOn(FakeAudio.prototype, 'play').mockRejectedValue(new Error('no'))
    await expect(audio.playNumberAudio(3)).rejects.toThrow('no')
    audio.playIntroAudio()
    audio.introAudio.onerror()
    audio.playUnicornsAudio()
    audio.introAudio.onerror()
    const effects = new SoundEffects()
    effects.play('transition')
    effects.effects.transition.onerror()
    effects.play('unknown')
    await vi.runAllTimersAsync()
    expect(warn.mock.calls.length).toBeGreaterThanOrEqual(6)
  })
})
