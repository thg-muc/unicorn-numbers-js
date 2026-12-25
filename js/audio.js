import { translations } from './translations.js'

// Number narration, translations and the chosen language
export class AudioManager {
  constructor() {
    this.currentAudio = null
    this.introAudio = null // For intro audio playback
    this.language = null // Will be set when user chooses language
  }

  setLanguage(language) {
    this.language = language
    this.updateUILanguage()
    try {
      localStorage.setItem('preferredLanguage', language)
    } catch (error) {
      console.warn('Could not save the language:', error)
    }
  }

  // Shows the labels in the language used last time, if there is one
  restoreLanguage() {
    try {
      const saved = localStorage.getItem('preferredLanguage')
      if (Object.keys(translations).includes(saved)) this.setLanguage(saved)
    } catch (error) {
      console.warn('Could not load the language:', error)
    }
  }

  getTranslation(key) {
    if (!this.language) return key
    const keys = key.split('.')
    let translation = translations[this.language]

    for (const k of keys) {
      translation = translation[k]
      if (!translation) {
        console.warn(`Translation not found for key: ${key}`)
        return key
      }
    }

    return translation
  }

  updateUILanguage() {
    if (!this.language) return

    document.documentElement.lang = this.language

    // Update all elements with data-i18n attributes
    document.querySelectorAll('[data-i18n]').forEach(element => {
      const key = element.getAttribute('data-i18n')
      const translation = this.getTranslation(key)

      if (typeof translation === 'string') {
        element.textContent = translation
      }
    })
  }

  playNumberAudio(number) {
    return new Promise((resolve, reject) => {
      if (!this.language) {
        resolve()
        return
      }
      // Stop any currently playing audio
      if (this.currentAudio) {
        this.currentAudio.pause()
        this.currentAudio = null
      }

      const audioPath = `assets/audio/${this.language}/${number}.mp3`
      this.currentAudio = new Audio(audioPath)

      this.currentAudio.addEventListener('ended', () => {
        resolve()
      })

      this.currentAudio.addEventListener('error', e => {
        console.warn(`Audio file not found: ${audioPath}`)
        reject(e)
      })

      this.currentAudio.play().catch(e => reject(e))
    })
  }

  stopCurrentAudio() {
    if (this.currentAudio) {
      this.currentAudio.pause()
      this.currentAudio = null
    }
  }

  playIntroAudio() {
    this.stopIntroAudio()
    // Simple intro audio playback on user interaction
    const audioPath = `assets/audio/${this.language}/intro.mp3`
    this.introAudio = new Audio(audioPath)

    this.introAudio.onerror = () => {
      console.warn(`Could not load intro audio: ${audioPath}`)
    }

    this.introAudio.play().catch(error => {
      console.warn('Could not play intro audio:', error)
    })
  }

  stopIntroAudio() {
    if (this.introAudio) {
      this.introAudio.pause()
      this.introAudio = null
    }
  }

  playUnicornsAudio() {
    this.stopIntroAudio()
    // Play unicorns audio for rewards screen
    const audioPath = `assets/audio/${this.language}/unicorns.mp3`
    this.introAudio = new Audio(audioPath)

    this.introAudio.onerror = () => {
      console.warn(`Could not load unicorns audio: ${audioPath}`)
    }

    this.introAudio.play().catch(error => {
      console.warn('Could not play unicorns audio:', error)
    })
  }
}

// Sound Effects Manager for UI sounds
export class SoundEffects {
  constructor() {
    this.effects = {}
    this.loadEffects()
  }

  loadEffects() {
    const effectNames = [
      'correct-answer',
      'wrong-answer',
      'transition',
      'game-complete',
    ]

    effectNames.forEach(name => {
      this.effects[name] = new Audio(`assets/audio/effects/${name}.mp3`)
      this.effects[name].preload = 'auto'

      // Handle loading errors gracefully
      this.effects[name].onerror = () => {
        console.warn(`Could not load sound effect: ${name}.mp3`)
      }
    })
  }

  play(effectName) {
    if (this.effects[effectName]) {
      try {
        // Clone audio for overlapping sounds (important for rapid clicks)
        const audio = this.effects[effectName].cloneNode()
        audio.play().catch(error => {
          console.warn(`Could not play sound effect: ${effectName}`, error)
        })
      } catch (error) {
        console.warn(`Error playing sound effect: ${effectName}`, error)
      }
    }
  }

  playCorrectAnswer() {
    this.play('correct-answer')
  }

  playWrongAnswer() {
    this.play('wrong-answer')
  }

  playTransition() {
    this.play('transition')
  }

  playGameComplete() {
    this.play('game-complete')
  }

  playRewardUnlock() {
    // Use game complete sound for reward unlock
    this.play('game-complete')
  }
}
