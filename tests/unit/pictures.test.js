import { expect, it } from 'vitest'
import { numberPictures, pictureSvg } from '../../js/pictures.js'
import { NUMBERS } from '../../js/session.js'
import { translations } from '../../js/translations.js'

it.each(NUMBERS)('number %i has a valid drawing with its digit', number => {
  const svg = pictureSvg(number)
  const doc = new DOMParser().parseFromString(
    svg.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"'),
    'image/svg+xml'
  )
  expect(doc.querySelector('parsererror')).toBeNull()
  expect(doc.querySelector('.trace-line').getAttribute('d')).toBe(
    numberPictures[number].trace
  )
  // The same picture is on two screens at once: ids would clash
  expect(svg).not.toMatch(/\sid=/)
})

it('has no picture for unknown numbers', () => {
  expect(pictureSvg(42)).toBe('')
})

it('has the same texts in both languages', () => {
  const keys = (value, path = '') =>
    typeof value === 'object'
      ? Object.entries(value).flatMap(([k, v]) => keys(v, `${path}.${k}`))
      : [`${path}:${typeof value}`]
  expect(keys(translations.de)).toEqual(keys(translations.en))
})

it.each(['en', 'de'])('uses singular and plural in %s', language => {
  const { scoreText, starsMissing } = translations[language].endScreen
  for (const text of [scoreText, starsMissing]) {
    expect(text(1)).toContain('1 ')
    expect(text(1)).not.toBe(text(2).replace('2', '1'))
  }
  const { chooseUnicorn, collected } = translations[language].rewardsScreen
  expect(chooseUnicorn(2, 15)).toContain('2/15')
  expect(collected(2, 15)).toContain('15')
  expect(translations[language].gameScreen.starMeter(3, 10)).toContain('10')
})
