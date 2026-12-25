const { test, expect } = require('@playwright/test')

const ALL_IDS = Array.from({ length: 15 }, (_, i) => i + 1)
const SHOTS = process.env.SHOTS_DIR // set to also save every screen as PNG

async function open(page, { rewards, language } = {}) {
  await page.addInitScript(
    ([saved, lang]) => {
      if (sessionStorage.getItem('seeded')) return
      sessionStorage.setItem('seeded', '1')
      if (saved) localStorage.setItem('unicornRewards', JSON.stringify(saved))
      if (lang) localStorage.setItem('preferredLanguage', lang)
    },
    [rewards, language]
  )
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('response', r => r.status() >= 400 && errors.push(r.url()))
  await page.goto('/')
  return errors
}

// Every visible control has to be inside the screen without scrolling
async function expectFits(page, name) {
  await page.waitForTimeout(800) // entrance animation
  if (SHOTS) {
    await page.screenshot({
      path: `${SHOTS}/${name}_${test.info().project.name}.png`,
    })
  }
  const problems = await page.evaluate(() => {
    const found = []
    const root = document.documentElement
    if (root.scrollHeight > innerHeight) found.push('page scrolls vertically')
    if (root.scrollWidth > innerWidth) found.push('page scrolls sideways')
    const overlay = document.querySelector('.overlay.active')
    const scope =
      overlay ||
      [...document.querySelectorAll('.stage > div')].find(
        d => !d.classList.contains('hidden')
      )
    // Frames sit in the middle of the window
    if (!overlay && scope.matches('.glass-frame')) {
      const { top, bottom } = scope.getBoundingClientRect()
      if (Math.abs(top - (innerHeight - bottom)) > 2) {
        found.push(`${scope.id} is not centered`)
      }
    }
    if (
      scope.scrollHeight > scope.clientHeight + 1 &&
      getComputedStyle(scope).overflowY !== 'hidden' // rays behind the queen
    ) {
      found.push(`${scope.id} scrolls`)
    }
    for (const el of scope.querySelectorAll(
      'button, a, h1, h2, p, img, .unicorn-card, .star-meter'
    )) {
      const r = el.getBoundingClientRect()
      if (!r.width) continue
      if (
        r.left < -1 ||
        r.top < -1 ||
        r.right > innerWidth + 1 ||
        r.bottom > innerHeight + 1
      ) {
        found.push(`${el.id || el.className} is cut off`)
      }
      if (el.matches('button, a') && (r.width < 44 || r.height < 44)) {
        found.push(`${el.id || el.className} is too small to tap`)
      }
      if (el.matches('.unicorn-card') && r.width < 48) {
        found.push(`unicorn card is only ${r.width}px wide`)
      }
    }
    return found
  })
  expect(problems, name).toEqual([])
}

const starsIn = (page, screen) =>
  page.locator(`#${screen} .star-meter .is-filled`)

async function answerRound(page, shots = false) {
  for (let question = 1; question <= 3; question++) {
    const cards = page.locator('#choices .choice-card:not(.is-correct)')
    await expect(cards).toHaveCount(3)
    if (shots && question === 2) await expectFits(page, '08-dots')
    await page.locator('#choices [data-correct]').click()
    await page.clock.runFor(1700)
  }
}

async function pickUnicorn(page) {
  await page.locator('.mystery-card').first().click()
  await page.clock.runFor(1700)
  await expect(page.locator('#unicorn-modal')).toHaveClass(/active/)
}

test('plays from the starter unicorn to the first earned one', async ({
  page,
}) => {
  await page.clock.install()
  const errors = await open(page)
  await expectFits(page, '01-start')

  await page.locator('#lang-de').click()
  await page.clock.runFor(700)
  await expect(page.locator('#rewards-screen')).toBeVisible()
  await expectFits(page, '02-starter')
  const { width, height } = page.viewportSize()
  const columns = await page.evaluate(() => {
    const cards = [...document.querySelectorAll('.unicorn-card')]
    return cards.filter(c => c.offsetTop === cards[0].offsetTop).length
  })
  // Even rows, except where three rows do not fit
  expect(columns).toBe(width < height ? 3 : height > 318 ? 5 : 8)
  await pickUnicorn(page)
  await expectFits(page, '03-modal')
  await page.locator('#unicorn-modal').click()
  await expectFits(page, '04-collection')
  await page.locator('#rewards-continue-button').click()
  await page.clock.runFor(700)

  await expect(page.locator('#intro-screen')).toBeVisible()
  await page.waitForTimeout(3500) // play button fades in
  await expectFits(page, '05-intro')
  await page.locator('#play-button').dblclick() // must start only one game
  await page.clock.runFor(1100)

  for (let round = 1; round <= 5; round++) {
    await expect(page.locator('#presentation-round-counter')).toHaveText(
      String(round)
    )
    await expect(page.locator('#number-presentation')).toBeVisible()
    if (round === 1) {
      await page.waitForTimeout(1500) // the number spins in
      await expectFits(page, '06-number')
    }
    await page.clock.runFor(5100)
    await expect(page.locator('#presentation-instruction')).toHaveText(
      'Tippe zum Fortfahren'
    )
    if (round === 1) await expectFits(page, '07-picture')
    await page.locator('#number-presentation').click()
    await page.clock.runFor(700)
    await expect(page.locator('#game-screen')).toBeVisible()
    if (round === 1) await expectFits(page, '08-question')
    await answerRound(page, round === 1)
    await page.clock.runFor(700)
  }

  // A perfect game makes one unicorn
  await page.clock.runFor(1500)
  await expect(page.locator('#score-display')).toHaveText(
    'Du hast 15 Sterne verdient!'
  )
  await page.locator('#end-button').click()
  await page.clock.runFor(700)
  await expect(page.locator('#rewards-screen')).toBeVisible()
  await pickUnicorn(page)
  const saved = await page.evaluate(() =>
    JSON.parse(localStorage.getItem('unicornRewards'))
  )
  expect(saved.unlockedIds).toHaveLength(2)
  expect(saved.stars).toBe(0)
  expect(errors).toEqual([])
})

test('hard questions and the end screen fit', async ({ page }) => {
  const errors = await open(page, { rewards: { unlockedIds: [1] } })
  await page.clock.install()
  await page.locator('#lang-en').click()
  await page.clock.runFor(1000)
  await page.locator('#intro-screen').click()
  await page.clock.runFor(1100)

  for (let round = 1; round <= 5; round++) {
    await page.clock.runFor(5500)
    await page.locator('#number-presentation').click()
    await page.clock.runFor(700)
    for (let question = 1; question <= 3; question++) {
      const correct = question < 3 && round < 5
      if (round === 1 && question === 3) await expectFits(page, '09-hard')
      await page
        .locator(
          correct
            ? '#choices [data-correct]'
            : '#choices .choice-card:not([data-correct])'
        )
        .first()
        .click()
      if (round === 1 && question === 3) await expectFits(page, '09-wrong')
      await page.clock.runFor(2700)
    }
  }

  await page.clock.runFor(1500)
  await expect(page.locator('#score-display')).toHaveText('You earned 8 stars!')
  await expect(starsIn(page, 'end-screen')).toHaveCount(8)
  await expect(page.locator('#next-unicorn')).toHaveText(
    '2 more stars until your next unicorn!'
  )
  await expectFits(page, '10-end')
  expect(errors).toEqual([])
})

test('a full collection can be reset from both home screens', async ({
  page,
}) => {
  await open(page, {
    rewards: { unlockedIds: ALL_IDS, queenSeen: true },
    language: 'de',
  })
  const start = page.locator('#start-screen')
  await expect(start.locator('.reset-button')).toHaveText(
    'Einhörner neu sammeln'
  )
  await expectFits(page, '11-start-reset')

  await page.locator('#lang-de').click()
  const intro = page.locator('#intro-screen')
  await expect(intro.locator('.reset-button')).toBeVisible()
  await page.waitForTimeout(3500)
  await expectFits(page, '12-intro-reset')

  await intro.locator('.reset-button').click()
  await expectFits(page, '13-reset-dialog')
  await page.locator('#reset-cancel').click()
  await expect(intro.locator('.reset-button')).toBeVisible()

  await intro.locator('.reset-button').click()
  await page.locator('#reset-confirm').click()
  await expect(start).toBeVisible()
  await expect(start.locator('.reset-button')).toBeHidden()
  await page.locator('#lang-de').click()
  await expect(page.locator('#rewards-instruction')).toHaveText(
    'Wähle dein Starter-Einhorn!'
  )
})

test('the queen celebrates a full collection', async ({ page }) => {
  const errors = await open(page, {
    rewards: { unlockedIds: ALL_IDS },
    language: 'de',
  })
  await page.locator('#lang-de').click()
  const queen = page.locator('#queen-overlay')
  await expect(queen).toHaveClass(/active/)
  await expect(page.locator('#queen-title')).toHaveText('Die Einhorn-Königin!')
  await expect(page.locator('#queen-continue')).toBeVisible({ timeout: 6000 })
  await expectFits(page, '14-queen')
  await page.locator('#queen-continue').click()
  await expect(queen).toBeHidden()
  await expect(page.locator('#intro-screen')).toBeVisible()
  expect(errors).toEqual([])
})

test('the queen stands still with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await open(page, { rewards: { unlockedIds: ALL_IDS } })
  await page.locator('#lang-en').click()
  await expect(page.locator('#queen-overlay')).toHaveClass(/active/)
  const animations = await page.evaluate(() =>
    [...document.querySelectorAll('.queen-content *')].map(
      element => getComputedStyle(element).animationName
    )
  )
  expect(new Set(animations)).toEqual(new Set(['none']))
  await expect(page.locator('.queen-portrait')).toBeVisible()
})

for (const [count, name] of [
  [1, '15-gallery-1'],
  [7, '16-gallery-7'],
  [15, '17-gallery-full'],
]) {
  test(`the gallery shows ${count} unicorns in balanced rows`, async ({
    page,
  }) => {
    const errors = await open(page, {
      rewards: { unlockedIds: ALL_IDS.slice(0, count), queenSeen: true },
      language: 'de',
    })
    await page.locator('#start-screen .gallery-button').click()
    await expect(page.locator('#gallery-screen')).toBeVisible()
    await expectFits(page, name)

    const rows = await page.evaluate(() => {
      const perRow = {}
      for (const card of document.querySelectorAll('#gallery-grid > *')) {
        perRow[card.offsetTop] = (perRow[card.offsetTop] || 0) + 1
      }
      return Object.values(perRow)
    })
    const total = count === 15 ? 16 : count // plus the queen
    expect(rows.reduce((a, b) => a + b)).toBe(total)
    if (total === 16) expect(new Set(rows).size).toBe(1) // full rows only
    expect(errors).toEqual([])
  })
}

test('works offline, including audio byte ranges', async ({
  page,
  context,
}) => {
  await open(page)
  await page.evaluate(() => navigator.serviceWorker.ready)
  await page.waitForFunction(() => navigator.serviceWorker.controller)
  await context.setOffline(true)
  await page.reload()

  const audio = await page.evaluate(async () => {
    const response = await fetch('/assets/audio/de/7.mp3', {
      headers: { Range: 'bytes=0-1' },
    })
    return [response.status, (await response.arrayBuffer()).byteLength]
  })
  expect(audio).toEqual([206, 2])

  await page.locator('#lang-en').click()
  await expect(page.locator('#rewards-screen')).toBeVisible()
  await expect(page.locator('.mystery-card')).toHaveCount(15)
})
