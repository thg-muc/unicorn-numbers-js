import { AudioManager, SoundEffects } from './audio.js'
import { buildChoices } from './choices.js'
import { LISTEN_ICON, pictureSvg } from './pictures.js'
import { RewardsManager, STARS_PER_UNICORN } from './rewards.js'
import { GameSession } from './session.js'
import { shuffle } from './shuffle.js'

const SCREENS = [
  'start-screen',
  'intro-screen',
  'number-presentation',
  'game-screen',
  'end-screen',
  'rewards-screen',
  'gallery-screen',
]

// Avoid red and green (used for feedback); all are dark enough for white text
const CARD_COLORS = [
  'bg-blue-500',
  'bg-cyan-600',
  'bg-teal-700',
  'bg-fuchsia-500',
  'bg-amber-600',
  'bg-orange-500',
  'bg-violet-500',
]

const CARD_FONTS = [
  'font-inter font-black',
  'font-inter font-bold',
  'font-comic font-bold',
  'font-fredoka font-semibold',
  'font-nunito font-black',
  'font-poppins font-bold',
]

const FADE_MS = 300
const MAGIC_EXIT_MS = 1000
const MAGIC_ENTRANCE_MS = 700
const PICTURE_DELAY_MS = 3500
const MIN_PRESENTATION_MS = 5000
const FEEDBACK_MS = 1000
const SOLUTION_MS = 2000 // longer, to look at the picture and the right card
const FLIP_MS = 800
const QUEEN_MS = 3500 // the celebration plays before it can be tapped away
const QUEEN_CONFETTI = 48
const QUEEN_IMAGE = 'assets/rewards/00_queen.jpg'
const GALLERY_GAP = 10 // px, same as in .gallery-grid
const GALLERY_MAX_CARD = 260

const $ = id => document.getElementById(id)

// Connects game state, screens and sounds
export class GameController {
  constructor() {
    this.session = null
    this.audio = new AudioManager()
    this.effects = new SoundEffects()
    this.rewards = new RewardsManager()

    // True while a screen or card animation runs. Taps are ignored then, so a
    // child tapping quickly cannot start or skip something twice.
    this.busy = false
    this.canContinue = false
    this.hasPicked = false
    this.introPlayed = false
    this.queenTimer = null // set while the queen cannot be dismissed yet
    this.screenTimers = []
  }

  init() {
    this.audio.restoreLanguage()

    this.onTap('lang-en', () => this.selectLanguage('en'))
    this.onTap('lang-de', () => this.selectLanguage('de'))
    this.onTap('intro-screen', () => this.startGame())
    this.onTap('number-presentation', () => this.continueToQuestions())
    this.onTap('picture-hint', () => this.playNumber())
    this.onTap('end-button', () => this.leaveEndScreen())
    this.onTap('rewards-screen', () => this.continueFromRewards())

    document.querySelectorAll('.reset-button').forEach(button => {
      button.addEventListener('click', event => {
        event.stopPropagation() // the intro screen itself starts a game
        if (!this.busy) this.openResetDialog()
      })
    })
    document.querySelectorAll('.gallery-button').forEach(button => {
      button.addEventListener('click', event => {
        event.stopPropagation() // the intro screen itself starts a game
        if (!this.busy) this.showGallery()
      })
    })
    this.onTap('gallery-back', () => this.showScreen(this.galleryOrigin))
    window.addEventListener('resize', () => this.layoutGallery())
    $('queen-overlay').addEventListener('click', () => this.closeQueen())

    $('reset-confirm').addEventListener('click', () => this.resetCollection())
    $('reset-cancel').addEventListener('click', () => this.closeOverlays())
    $('reset-dialog').addEventListener('click', event => {
      if (event.target === event.currentTarget) this.closeOverlays()
    })

    $('unicorn-modal').addEventListener('click', () => this.closeOverlays())
    document.addEventListener('keydown', event => {
      if (event.key !== 'Escape') return
      this.closeOverlays()
      this.closeQueen()
    })

    this.updateHomeActions()
  }

  onTap(id, handler) {
    $(id).addEventListener('click', () => {
      if (!this.busy) handler()
    })
  }

  t(key) {
    return this.audio.getTranslation(key)
  }

  // --- Screens -------------------------------------------------------------

  // Runs only while the current screen stays open
  later(callback, delay) {
    this.screenTimers.push(setTimeout(callback, delay))
  }

  // Fades to another screen. `onShow` fills it just before it becomes visible,
  // `onVisible` can already measure it.
  showScreen(
    targetId,
    { magical = false, onShow = () => {}, onVisible = () => {} } = {}
  ) {
    this.screenTimers.forEach(clearTimeout)
    this.screenTimers = []
    this.audio.stopCurrentAudio()
    this.busy = true

    const current = SCREENS.map($).find(
      screen => !screen.classList.contains('hidden')
    )
    const target = $(targetId)
    const exit = magical
      ? ['magical-exit', 'sparkle-burst', 'active']
      : ['fade-out']
    const entrance = magical ? 'magical-entrance' : 'fade-in'

    current.classList.add(...exit)
    setTimeout(
      () => {
        current.classList.add('hidden')
        current.classList.remove(...exit)

        onShow()
        target.classList.remove('hidden')
        target.classList.add(entrance)
        target.scrollTop = 0
        onVisible()
        // Taps count only once the screen is fully visible. The second tap of a
        // double tap would otherwise hit whatever appears under the finger.
        setTimeout(
          () => {
            target.classList.remove(entrance)
            this.busy = false
          },
          magical ? MAGIC_ENTRANCE_MS : FADE_MS
        )
      },
      magical ? MAGIC_EXIT_MS : FADE_MS
    )
  }

  // --- Start and intro -----------------------------------------------------

  selectLanguage(language) {
    this.audio.setLanguage(language)
    this.session = null

    if (this.rewards.canUnlock()) {
      this.showRewardsScreen()
    } else {
      this.goHome()
    }
  }

  // To the intro screen, on the first time with a full collection via the queen
  goHome() {
    if (this.rewards.isQueenPending()) {
      this.showQueen()
      this.updateHomeActions()
      this.audio.stopIntroAudio()
      this.showScreen('intro-screen') // ready behind the queen
    } else {
      this.showIntroScreen()
    }
  }

  // The welcome is only spoken at the first start and after starting over
  showIntroScreen() {
    this.updateHomeActions()
    if (this.introPlayed) {
      this.audio.stopIntroAudio()
    } else {
      this.audio.playIntroAudio()
      this.introPlayed = true
    }
    this.showScreen('intro-screen')
  }

  startGame() {
    this.effects.playTransition()
    this.audio.stopIntroAudio()
    this.session = new GameSession()
    this.showPresentation({ magical: true })
  }

  // --- Number presentation -------------------------------------------------

  showPresentation({ magical = false } = {}) {
    this.showScreen('number-presentation', {
      magical,
      onShow: () => {
        const number = this.session.getTargetNumber()
        $('presentation-round-counter').textContent =
          this.session.currentRound + 1
        $('presentation-total-rounds').textContent = this.session.totalRounds

        $('presented-number').textContent = number
        $('presented-number').className =
          'presented presented-digit number-presentation'
        $('presented-picture').innerHTML = pictureSvg(number)
        $('presented-picture').className = 'presented picture-hidden'

        this.canContinue = false
        this.setInstruction('listen', 'text-gray-700')
        this.playNumber()

        this.later(() => {
          $('presented-number').classList.add('number-fade-out')
          $('presented-picture').className = 'presented picture-fade-in'
        }, PICTURE_DELAY_MS)
        this.later(() => {
          this.canContinue = true
          this.setInstruction('tapToContinue', 'text-green-700')
        }, MIN_PRESENTATION_MS)
      },
    })
  }

  setInstruction(key, color) {
    const element = $('presentation-instruction')
    element.textContent = this.t(`presentationScreen.${key}`)
    element.className = `text-xl md:text-2xl ${color}`
  }

  playNumber() {
    this.audio
      .playNumberAudio(this.session.getTargetNumber())
      .catch(error => console.warn('Audio playback failed:', error))
  }

  continueToQuestions() {
    if (!this.canContinue) {
      this.setInstruction('pleaseWait', 'text-amber-700')
      this.later(() => {
        if (!this.canContinue) this.setInstruction('listen', 'text-gray-700')
      }, 1000)
      return
    }

    this.showScreen('game-screen', { onShow: () => this.showQuestion() })
  }

  // --- Questions -----------------------------------------------------------

  showQuestion() {
    const { session } = this
    const target = session.getTargetNumber()

    $('round-counter').textContent = session.currentRound + 1
    $('total-rounds').textContent = session.totalRounds

    this.renderHint(session.getHint())
    this.renderStarMeters()
    this.renderChoices(buildChoices(target, session.getLevel()), target)
  }

  // Reminds the child which number to look for. Tapping it always repeats the
  // narration, also when nothing is shown.
  renderHint(hint) {
    const button = $('picture-hint')
    button.dataset.hint = hint
    button.innerHTML =
      hint === 'listen'
        ? LISTEN_ICON
        : pictureSvg(this.session.getTargetNumber())
    button.setAttribute('aria-label', this.t('gameScreen.listenAgain'))
  }

  renderChoices(choices, target) {
    const colors = shuffle(CARD_COLORS)
    const fonts = shuffle(CARD_FONTS)

    $('choices').replaceChildren(
      ...choices.map((choice, index) => {
        const card = document.createElement('button')
        card.textContent = choice
        card.className = `choice-card ${colors[index]} ${fonts[index]}`
        card.addEventListener('click', () => {
          if (!this.busy) this.answer(card, choice === target)
        })
        if (choice === target) card.dataset.correct = 'true'
        return card
      })
    )
  }

  answer(card, isCorrect) {
    this.busy = true
    this.audio.stopCurrentAudio()
    this.session.recordAnswer(isCorrect)

    if (isCorrect) {
      this.effects.playCorrectAnswer()
      this.rewards.addStar()
      this.renderStarMeters()
      card.classList.add('is-correct', 'success-animation', 'sparkle-effect')
    } else {
      this.effects.playWrongAnswer()
      this.renderHint('picture')
      card.classList.add('is-wrong')
      $('choices').querySelector('[data-correct]').classList.add('is-solution')
    }

    setTimeout(() => this.nextQuestion(), isCorrect ? FEEDBACK_MS : SOLUTION_MS)
  }

  nextQuestion() {
    this.session.advance()

    if (!this.session.isRoundStart()) {
      const choices = $('choices')
      choices.classList.add('fade-out')
      setTimeout(() => {
        this.showQuestion()
        choices.classList.replace('fade-out', 'fade-in')
        this.busy = false
        setTimeout(() => choices.classList.remove('fade-in'), FADE_MS)
      }, FADE_MS)
    } else if (this.session.isComplete()) {
      this.showEndScreen()
    } else {
      this.showPresentation()
    }
  }

  renderStarMeters() {
    const stars = Math.min(this.rewards.stars, STARS_PER_UNICORN)
    document.querySelectorAll('.star-meter').forEach(meter => {
      meter.classList.toggle('hidden', this.rewards.isAllUnlocked())
      meter.setAttribute(
        'aria-label',
        this.t('gameScreen.starMeter')(stars, STARS_PER_UNICORN)
      )
      meter.innerHTML = Array.from(
        { length: STARS_PER_UNICORN },
        (_, i) => `<span class="star${i < stars ? ' is-filled' : ''}">★</span>`
      ).join('')
    })
  }

  // --- End of a game -------------------------------------------------------

  showEndScreen() {
    this.showScreen('end-screen', {
      magical: true,
      onShow: () => {
        const canUnlock = this.rewards.canUnlock()
        this.renderStarMeters()
        $('score-display').textContent = this.t('endScreen.scoreText')(
          this.session.score
        )

        let next = this.t('endScreen.unicornReady')
        if (this.rewards.isAllUnlocked()) {
          next = this.t('rewardsScreen.allUnlocked')
        } else if (!canUnlock) {
          next = this.t('endScreen.starsMissing')(this.rewards.starsMissing())
        }
        $('next-unicorn').textContent = next

        const button = $('end-button')
        button.textContent = this.t(
          canUnlock ? 'endScreen.collectUnicorn' : 'endScreen.startGame'
        )
        button.classList.toggle('btn-secondary', canUnlock)
        button.classList.toggle('btn-primary', !canUnlock)

        this.later(() => this.effects.playGameComplete(), 500)
      },
    })
  }

  leaveEndScreen() {
    if (this.rewards.canUnlock()) {
      this.showRewardsScreen()
    } else {
      this.startGame()
    }
  }

  // --- Unicorn collection --------------------------------------------------

  showRewardsScreen() {
    this.hasPicked = false
    this.audio.playUnicornsAudio()
    this.showScreen('rewards-screen', {
      onShow: () => {
        this.updateRewardsInstruction()
        $('rewards-continue-button').classList.add('hidden')
        $('unicorn-grid').replaceChildren(
          ...this.rewards.unicorns.map(unicorn =>
            this.createUnicornCard(unicorn)
          )
        )
      },
    })
  }

  updateRewardsInstruction() {
    const { rewards } = this
    let text
    if (rewards.isStarterPending()) {
      text = this.t('rewardsScreen.chooseStarterUnicorn')
    } else if (rewards.isAllUnlocked()) {
      text = this.t('rewardsScreen.allUnlocked')
    } else {
      const key = this.hasPicked ? 'collected' : 'chooseUnicorn'
      text = this.t(`rewardsScreen.${key}`)(
        rewards.unlockedIds.size,
        rewards.unicorns.length
      )
    }
    $('rewards-instruction').textContent = text
  }

  createUnicornCard(unicorn) {
    const image = `<img src="${unicorn.path}" alt="${unicorn.name}" />`
    const card = document.createElement('div')
    card.className = 'unicorn-card'
    card.dataset.unicornId = unicorn.id

    if (this.rewards.isUnlocked(unicorn.id)) {
      card.innerHTML = `
        <div class="card-front unlocked-card">${image}</div>
        <div class="card-name">${unicorn.name}</div>`
      card.addEventListener('click', event => {
        event.stopPropagation() // the rewards screen itself continues
        if (!this.busy) this.openUnicornModal(unicorn)
      })
    } else {
      card.innerHTML = `
        <div class="card-front mystery-card"><div class="mystery-icon">❓</div></div>
        <div class="card-back unlocked-card">${image}</div>`
      card.addEventListener('click', event => {
        event.stopPropagation()
        if (!this.busy) this.pickUnicorn(unicorn, card)
      })
    }
    return card
  }

  pickUnicorn(unicorn, card) {
    // One unicorn per visit
    if (this.hasPicked || !this.rewards.unlock(unicorn.id)) return
    this.hasPicked = true
    this.busy = true

    this.effects.playRewardUnlock()
    card.classList.add('flipping')

    setTimeout(() => {
      const unlockedCard = this.createUnicornCard(unicorn)
      unlockedCard.classList.add('unlock-celebration')
      card.replaceWith(unlockedCard)
      this.updateRewardsInstruction()

      setTimeout(() => {
        this.busy = false
        $('rewards-continue-button').classList.remove('hidden')
        this.openUnicornModal(unicorn)
      }, FLIP_MS)
    }, FLIP_MS)
  }

  continueFromRewards() {
    if (this.hasPicked) this.goHome()
  }

  // --- Gallery -------------------------------------------------------------

  showGallery() {
    this.galleryOrigin = $('start-screen').classList.contains('hidden')
      ? 'intro-screen'
      : 'start-screen'
    this.audio.stopIntroAudio()

    const cards = this.rewards.unicorns
      .filter(unicorn => this.rewards.isUnlocked(unicorn.id))
      .map(unicorn => this.createUnicornCard(unicorn))
    if (this.rewards.isAllUnlocked()) cards.unshift(this.createQueenCard())

    this.showScreen('gallery-screen', {
      onShow: () => $('gallery-grid').replaceChildren(...cards),
      onVisible: () => this.layoutGallery(),
    })
  }

  createQueenCard() {
    const name = this.t('queen.name')
    const card = document.createElement('div')
    card.className = 'unicorn-card queen-card'
    card.innerHTML = `
      <div class="card-front unlocked-card"><img src="${QUEEN_IMAGE}" alt="${name}" /></div>
      <div class="card-name">👑 ${name}</div>`
    card.addEventListener('click', () => {
      if (!this.busy) this.showQueen()
    })
    return card
  }

  // Picks the number of columns that gives the largest cards for the window.
  // Full rows are preferred, a shorter last row is centered.
  layoutGallery() {
    const frame = $('gallery-screen')
    if (frame.classList.contains('hidden')) return

    const grid = $('gallery-grid')
    grid.style.width = ''
    grid.style.setProperty('--card', '0px')
    const stage = getComputedStyle(frame.parentElement)
    const width = grid.clientWidth
    const height =
      frame.parentElement.clientHeight -
      parseFloat(stage.paddingTop) -
      parseFloat(stage.paddingBottom) -
      frame.offsetHeight

    const count = grid.children.length
    let best = { score: -Infinity }
    for (let columns = 1; columns <= count; columns++) {
      const rows = Math.ceil(count / columns)
      const size = Math.min(
        (width - GALLERY_GAP * (columns - 1)) / columns,
        (height - GALLERY_GAP * (rows - 1)) / rows,
        GALLERY_MAX_CARD
      )
      const score = count % columns === 0 ? size : size * 0.8
      if (score > best.score) best = { score, columns, size: Math.floor(size) }
    }

    const { columns, size } = best
    grid.style.setProperty('--card', `${size}px`)
    grid.style.width = `${columns * size + (columns - 1) * GALLERY_GAP}px`
  }

  // --- Unicorn Queen --------------------------------------------------------

  showQueen() {
    if (this.queenTimer) return
    this.rewards.markQueenSeen()
    this.audio.stopIntroAudio()

    const random = (min, max) => min + Math.random() * (max - min)
    const colors = ['#fde047', '#f9a8d4', '#a78bfa', '#7dd3fc', '#ffffff']
    $('queen-confetti').replaceChildren(
      ...Array.from({ length: QUEEN_CONFETTI }, (_, i) => {
        const star = document.createElement('span')
        star.textContent = '★'
        star.style.left = `${random(0, 100)}%`
        star.style.color = colors[i % colors.length]
        star.style.fontSize = `${random(0.8, 2.4)}rem`
        star.style.animationDuration = `${random(4, 8)}s`
        star.style.animationDelay = `${random(0, 5)}s`
        return star
      })
    )

    $('queen-continue').classList.add('invisible')
    $('queen-overlay').classList.add('active')
    this.effects.playTransition()
    setTimeout(() => this.effects.playGameComplete(), 900)
    this.queenTimer = setTimeout(() => {
      this.queenTimer = null
      $('queen-continue').classList.remove('invisible')
    }, QUEEN_MS)
  }

  closeQueen() {
    const overlay = $('queen-overlay')
    if (this.queenTimer || !overlay.classList.contains('active')) return
    overlay.classList.remove('active')
    $('queen-confetti').replaceChildren()

    // A double tap must not reach the screen behind her
    this.busy = true
    setTimeout(() => (this.busy = false), 2 * FADE_MS)
  }

  // --- Overlays and starting over ------------------------------------------

  openUnicornModal(unicorn) {
    $('modal-unicorn-image').src = unicorn.path
    $('modal-unicorn-image').alt = unicorn.name
    $('modal-unicorn-name').textContent = unicorn.name
    $('unicorn-modal').classList.add('active')
  }

  openResetDialog() {
    $('reset-dialog').classList.add('active')
    $('reset-cancel').focus()
  }

  closeOverlays() {
    $('unicorn-modal').classList.remove('active')
    $('reset-dialog').classList.remove('active')
  }

  // The gallery needs a unicorn, starting over needs all of them
  updateHomeActions() {
    const toggle = (selector, visible) =>
      document.querySelectorAll(selector).forEach(button => {
        button.classList.toggle('hidden', !visible)
      })
    toggle('.gallery-button', this.rewards.unlockedIds.size > 0)
    toggle('.reset-button', this.rewards.isAllUnlocked())
  }

  resetCollection() {
    if (this.busy) return
    this.rewards.reset()
    this.introPlayed = false
    this.session = null
    this.closeOverlays()
    this.updateHomeActions()
    this.audio.stopIntroAudio()

    // Back to the language choice, which leads to a new starter unicorn
    if ($('start-screen').classList.contains('hidden')) {
      this.showScreen('start-screen')
    }
  }
}
