// Centralized translations for all UI text
export const translations = {
  en: {
    startScreen: {
      title: '🦄 Unicorn Numbers',
      subtitle: 'Learn the numbers 0-9!',
      languageButton: '🇬🇧 English',
    },
    introScreen: {
      title: '🦄 Unicorn Numbers',
      subtitle: 'Learn the numbers 0-9!',
      pressToPlay: 'Press to play',
    },
    presentationScreen: {
      round: 'Round',
      of: 'of',
      listen: 'Listen...',
      tapToContinue: 'Tap to continue',
      pleaseWait: 'Please wait...',
    },
    gameScreen: {
      round: 'Round',
      of: 'of',
      instruction: 'Find the right number!',
      listenAgain: 'Listen again',
      starMeter: (stars, needed) => `${stars} of ${needed} stars`,
    },
    endScreen: {
      greatJob: 'Great Job!',
      collectUnicorn: 'Pick a unicorn!',
      startGame: 'Play again',
      scoreText: count =>
        count === 1 ? 'You earned 1 star!' : `You earned ${count} stars!`,
      starsMissing: count =>
        count === 1
          ? '1 more star until your next unicorn!'
          : `${count} more stars until your next unicorn!`,
      unicornReady: 'You can pick a new unicorn!',
    },
    rewardsScreen: {
      title: '🦄 Collection',
      chooseUnicorn: (unlocked, total) =>
        `Tap to unlock (${unlocked}/${total} collected)`,
      collected: (unlocked, total) =>
        `${unlocked} of ${total} unicorns collected!`,
      chooseStarterUnicorn: 'Choose your starter unicorn!',
      allUnlocked: 'Amazing! You collected all unicorns!',
      continue: 'Continue',
    },
    queen: {
      title: 'The Unicorn Queen!',
      text: 'You found all 15 unicorns. Now she comes to visit you!',
      name: 'Queen',
    },
    gallery: {
      title: 'My unicorns',
      back: 'Back',
    },
    reset: {
      button: 'Collect unicorns again',
      question: 'Give all unicorns back and collect them again?',
      confirm: 'Yes, start over',
      cancel: 'No, keep them',
    },
  },
  de: {
    startScreen: {
      title: '🦄 Einhorn-Zahlen',
      subtitle: 'Lerne die Zahlen 0-9!',
      languageButton: '🇩🇪 Deutsch',
    },
    introScreen: {
      title: '🦄 Einhorn-Zahlen',
      subtitle: 'Lerne die Zahlen 0-9!',
      pressToPlay: 'Zum Spielen tippen',
    },
    presentationScreen: {
      round: 'Runde',
      of: 'von',
      listen: 'Hör zu...',
      tapToContinue: 'Tippe zum Fortfahren',
      pleaseWait: 'Bitte warten...',
    },
    gameScreen: {
      round: 'Runde',
      of: 'von',
      instruction: 'Finde die richtige Zahl!',
      listenAgain: 'Nochmal anhören',
      starMeter: (stars, needed) => `${stars} von ${needed} Sternen`,
    },
    endScreen: {
      greatJob: 'Gut gemacht!',
      collectUnicorn: 'Einhorn aussuchen!',
      startGame: 'Nochmal spielen',
      scoreText: count =>
        count === 1
          ? 'Du hast 1 Stern verdient!'
          : `Du hast ${count} Sterne verdient!`,
      starsMissing: count =>
        count === 1
          ? 'Noch 1 Stern bis zum nächsten Einhorn!'
          : `Noch ${count} Sterne bis zum nächsten Einhorn!`,
      unicornReady: 'Du darfst dir ein neues Einhorn aussuchen!',
    },
    rewardsScreen: {
      title: '🦄 Sammlung',
      chooseUnicorn: (unlocked, total) =>
        `Tippen zum Freischalten (${unlocked}/${total} gesammelt)`,
      collected: (unlocked, total) =>
        `${unlocked} von ${total} Einhörnern gesammelt!`,
      chooseStarterUnicorn: 'Wähle dein Starter-Einhorn!',
      allUnlocked: 'Fantastisch! Du hast alle Einhörner gesammelt!',
      continue: 'Weiter',
    },
    queen: {
      title: 'Die Einhorn-Königin!',
      text: 'Du hast alle 15 Einhörner gefunden. Jetzt kommt sie dich besuchen!',
      name: 'Königin',
    },
    gallery: {
      title: 'Meine Einhörner',
      back: 'Zurück',
    },
    reset: {
      button: 'Einhörner neu sammeln',
      question: 'Alle Einhörner zurückgeben und neu sammeln?',
      confirm: 'Ja, neu anfangen',
      cancel: 'Nein, behalten',
    },
  },
}
