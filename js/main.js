import { GameController } from './controller.js'
import { ParticleSystem } from './particles.js'

// Initialize the game when the page loads
document.addEventListener('DOMContentLoaded', () => {
  new GameController().init()
  new ParticleSystem()

  // Offline support
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker
      .register('/service-worker.js')
      .catch(error => console.warn('Service worker not registered:', error))
  }

  // Vercel Analytics (only in production)
  if (
    window.location.hostname !== 'localhost' &&
    window.location.hostname !== '127.0.0.1'
  ) {
    window.va =
      window.va ||
      function () {
        ;(window.vaq = window.vaq || []).push(arguments)
      }
    const vaScript = document.createElement('script')
    vaScript.defer = true
    vaScript.src = '/_vercel/insights/script.js'
    document.head.appendChild(vaScript)
  }
})
