// Hand-drawn number pictures.
//
// Every object is drawn along the shape of its digit, so the picture itself
// reads as the number. `trace` is the digit's centre line, laid over the
// drawing as a dashed line. The objects match the recorded narration in
// assets/audio/{en,de}/{n}.mp3 - change both together.
//
// Shared canvas: 200 x 240. Flat fills only (no gradients or ids), so the same
// picture can appear on several screens at once.

const WATER =
  '<path d="M14 220q14-12 28 0t28 0 28 0 28 0 28 0 28 0" fill="none" stroke="#38bdf8" stroke-width="7" stroke-linecap="round"/>'

export const numberPictures = {
  0: {
    name: 'egg',
    trace:
      'M100 34C64 34 40 88 40 134C40 178 66 206 100 206C134 206 160 178 160 134C160 88 136 34 100 34Z',
    art: `
      <ellipse cx="100" cy="224" rx="58" ry="8" fill="#000" opacity=".12"/>
      <path d="M100 14C54 14 20 82 20 136C20 190 54 226 100 226C146 226 180 190 180 136C180 82 146 14 100 14Z" fill="#fff3d6" stroke="#e0a75e" stroke-width="5"/>
      <path d="M100 56C78 56 62 98 62 134C62 164 78 184 100 184C122 184 138 164 138 134C138 98 122 56 100 56Z" fill="#fffbf0"/>
      <g fill="#f7a8c4"><circle cx="47" cy="98" r="7"/><circle cx="152" cy="92" r="8"/><circle cx="37" cy="152" r="6"/><circle cx="163" cy="158" r="7"/><circle cx="72" cy="205" r="6"/><circle cx="130" cy="206" r="7"/><circle cx="86" cy="33" r="5"/><circle cx="124" cy="40" r="5"/></g>`,
  },
  1: {
    name: 'candle',
    trace: 'M74 92L102 68V206',
    art: `
      <ellipse cx="100" cy="222" rx="62" ry="11" fill="#d97706"/>
      <ellipse cx="100" cy="216" rx="62" ry="11" fill="#fbbf24"/>
      <path d="M100 2C118 22 121 32 117 42A18 18 0 0 1 83 42C80 30 90 20 100 2Z" fill="#fb923c"/>
      <path d="M100 20C109 31 110 37 108 43A9 9 0 0 1 92 43C91 36 95 30 100 20Z" fill="#fef08a"/>
      <path d="M100 46V62" stroke="#57534e" stroke-width="5" stroke-linecap="round"/>
      <path d="M78 66Q100 54 126 66V214Q102 222 78 214Z" fill="#fda4c5" stroke="#e0669a" stroke-width="4"/>
      <path d="M78 68Q100 54 126 68V96Q119 106 114 94Q108 82 102 92V96Q94 104 90 88L60 106Q50 104 56 94Z" fill="#ffe4ef" stroke="#e0669a" stroke-width="4" stroke-linejoin="round"/>`,
  },
  2: {
    name: 'swan',
    trace: 'M66 52C88 26 146 32 146 78C146 122 84 156 56 196H164',
    art: `
      <path d="M54 170C80 158 104 176 126 172C148 168 168 160 190 140C190 184 172 216 128 216H70C44 216 34 196 54 170Z" fill="#fff" stroke="#94a3b8" stroke-width="4" stroke-linejoin="round"/>
      <path d="M54 82C56 26 146 22 146 78C146 122 84 146 58 192" fill="none" stroke="#94a3b8" stroke-width="38" stroke-linecap="round"/>
      <path d="M54 82C56 26 146 22 146 78C146 122 84 146 58 192" fill="none" stroke="#fff" stroke-width="30" stroke-linecap="round"/>
      <path d="M60 178H112V206H70Q50 206 60 178Z" fill="#fff"/>
      <path d="M116 180Q146 190 172 168" fill="none" stroke="#cbd5e1" stroke-width="5" stroke-linecap="round"/>
      <path d="M40 78L12 98L46 102Z" fill="#fb923c" stroke="#ea580c" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="50" cy="70" r="5" fill="#1e293b"/>
      ${WATER}`,
  },
  3: {
    name: 'butterfly wing',
    trace:
      'M70 44C96 18 152 32 152 74C152 104 122 116 98 118C130 118 162 132 162 168C162 212 94 222 64 190',
    art: `
      <path d="M70 44C96 18 152 32 152 74C152 104 122 116 98 118L56 118C62 92 62 66 70 44Z" fill="#f9a8d4"/>
      <path d="M56 118L98 118C130 118 162 132 162 168C162 212 94 222 64 190C56 168 54 142 56 118Z" fill="#fde68a"/>
      <path d="M70 44C96 18 152 32 152 74C152 104 122 116 98 118C130 118 162 132 162 168C162 212 94 222 64 190" fill="none" stroke="#7e22ce" stroke-width="42" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M70 44C96 18 152 32 152 74C152 104 122 116 98 118C130 118 162 132 162 168C162 212 94 222 64 190" fill="none" stroke="#c084fc" stroke-width="33" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M36 88Q34 66 18 58M42 88Q48 70 42 54" fill="none" stroke="#4c1d95" stroke-width="5" stroke-linecap="round"/>
      <circle cx="17" cy="57" r="5" fill="#4c1d95"/><circle cx="42" cy="53" r="5" fill="#4c1d95"/>
      <rect x="30" y="96" width="20" height="66" rx="10" fill="#6d28d9"/>
      <circle cx="40" cy="98" r="15" fill="#6d28d9"/>
      <circle cx="35" cy="95" r="4" fill="#fff"/><path d="M30 103Q36 108 42 104" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`,
  },
  4: {
    name: 'sailing boat',
    trace: 'M124 206V34L40 150H172',
    art: `
      <path d="M124 14L164 26L124 40Z" fill="#f43f5e"/>
      <path d="M124 26L24 154H124Z" fill="#fff" stroke="#94a3b8" stroke-width="4" stroke-linejoin="round"/>
      <path d="M92 67L60 108H124V67Z" fill="#fda4af"/>
      <path d="M124 12V212" stroke="#92400e" stroke-width="12" stroke-linecap="round"/>
      <path d="M22 150H184" stroke="#92400e" stroke-width="13" stroke-linecap="round"/>
      <path d="M26 172H188Q178 218 146 218H72Q38 218 26 172Z" fill="#fb923c" stroke="#c2410c" stroke-width="4" stroke-linejoin="round"/>
      <path d="M124 158V214" stroke="#92400e" stroke-width="12"/>
      ${WATER}`,
  },
  5: {
    name: 'snake with a hat',
    trace: 'M144 54H70L62 118C92 94 154 100 154 154C154 210 88 218 48 186',
    art: `
      <path d="M146 54H70L62 118C92 94 154 100 154 154C154 210 88 218 48 186" fill="none" stroke="#15803d" stroke-width="38" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M50 172Q26 168 14 146Q16 184 40 204Z" fill="#15803d"/>
      <path d="M146 54H70L62 118C92 94 154 100 154 154C154 210 88 218 48 186" fill="none" stroke="#4ade80" stroke-width="29" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M50 178Q32 172 20 158Q24 182 42 197Z" fill="#4ade80"/>
      <g fill="#fde047"><circle cx="66" cy="80" r="5"/><circle cx="98" cy="112" r="5"/><circle cx="140" cy="122" r="5"/><circle cx="154" cy="164" r="5"/><circle cx="124" cy="196" r="5"/><circle cx="84" cy="202" r="5"/></g>
      <ellipse cx="152" cy="56" rx="29" ry="24" fill="#4ade80" stroke="#15803d" stroke-width="5"/>
      <path d="M180 62H194M194 62L200 56M194 62L200 68" stroke="#ef4444" stroke-width="4" stroke-linecap="round"/>
      <circle cx="162" cy="50" r="7" fill="#fff"/><circle cx="164" cy="50" r="4" fill="#1e293b"/>
      <path d="M156 66Q166 72 174 64" fill="none" stroke="#15803d" stroke-width="4" stroke-linecap="round"/>
      <path d="M130 8H168V32H130Z" fill="#8b5cf6"/><path d="M130 24H168V32H130Z" fill="#fde047"/>
      <path d="M118 34H180" stroke="#6d28d9" stroke-width="8" stroke-linecap="round"/>`,
  },
  6: {
    name: 'cherry',
    trace: 'M140 34C88 48 50 98 50 158A50 50 0 1 0 150 158A50 50 0 1 0 52 146',
    art: `
      <ellipse cx="100" cy="228" rx="52" ry="7" fill="#000" opacity=".12"/>
      <circle cx="100" cy="158" r="68" fill="#ef4444" stroke="#b91c1c" stroke-width="5"/>
      <circle cx="100" cy="158" r="32" fill="#f87171"/>
      <path d="M122 118Q142 126 146 146" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".85"/>
      <path d="M142 30C88 46 50 98 48 152" fill="none" stroke="#3f7d20" stroke-width="15" stroke-linecap="round"/>
      <path d="M136 32C128 4 170 -4 194 18C184 50 154 56 136 32Z" fill="#65a30d" stroke="#3f7d20" stroke-width="4"/>
      <path d="M142 30Q164 18 184 19" fill="none" stroke="#3f7d20" stroke-width="3"/>`,
  },
  7: {
    name: 'boomerang',
    trace: 'M44 50H152L90 206',
    art: `
      <path d="M44 50H152L90 206" fill="none" stroke="#92400e" stroke-width="52" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M44 50H152L90 206" fill="none" stroke="#f59e0b" stroke-width="42" stroke-linecap="round" stroke-linejoin="round"/>
      <g fill="none" stroke-width="9"><path d="M54 30V70" stroke="#ef4444"/><path d="M72 30V70" stroke="#fff"/><path d="M81 169L120 184" stroke="#ef4444"/><path d="M88 152L127 167" stroke="#fff"/></g>
      <g fill="none" stroke="#7dd3fc" stroke-width="6" stroke-linecap="round"><path d="M26 104Q42 128 66 130"/><path d="M24 138Q36 154 54 156"/><path d="M186 104Q184 136 168 160"/></g>`,
  },
  8: {
    name: 'snowman',
    trace:
      'M100 112C62 104 62 44 100 44C138 44 138 104 100 112C46 122 46 208 100 208C154 208 154 122 100 112Z',
    art: `
      <ellipse cx="100" cy="226" rx="70" ry="9" fill="#bae6fd"/>
      <path d="M42 150L12 122M20 130L8 136M158 150L188 122M180 130L192 136" stroke="#92400e" stroke-width="7" stroke-linecap="round"/>
      <circle cx="100" cy="164" r="60" fill="#fff" stroke="#93c5fd" stroke-width="5"/>
      <circle cx="100" cy="74" r="45" fill="#fff" stroke="#93c5fd" stroke-width="5"/>
      <path d="M72 4H128V32H72Z" fill="#334155"/><path d="M72 22H128V32H72Z" fill="#f43f5e"/>
      <path d="M56 35H144" stroke="#334155" stroke-width="9" stroke-linecap="round"/>
      <circle cx="86" cy="66" r="5" fill="#1e293b"/><circle cx="114" cy="66" r="5" fill="#1e293b"/>
      <path d="M98 74L124 81L98 85Z" fill="#fb923c"/>
      <path d="M86 92Q100 102 114 92" fill="none" stroke="#1e293b" stroke-width="4" stroke-linecap="round"/>
      <path d="M64 114Q100 130 136 114" fill="none" stroke="#f43f5e" stroke-width="13" stroke-linecap="round"/>
      <path d="M128 118L138 146" stroke="#f43f5e" stroke-width="13" stroke-linecap="round"/>
      <g fill="#1e293b"><circle cx="100" cy="146" r="5"/><circle cx="100" cy="166" r="5"/><circle cx="100" cy="186" r="5"/></g>`,
  },
  9: {
    name: 'balloon on a string',
    trace:
      'M146 74A48 48 0 1 0 142 96C150 86 146 74 146 74C150 130 138 176 96 212',
    art: `
      <path d="M147 112C150 146 136 182 96 214" fill="none" stroke="#64748b" stroke-width="7" stroke-linecap="round"/>
      <path d="M136 108L162 112L144 130Z" fill="#0284c7" stroke="#0369a1" stroke-width="4" stroke-linejoin="round"/>
      <circle cx="98" cy="74" r="66" fill="#38bdf8" stroke="#0369a1" stroke-width="5"/>
      <circle cx="98" cy="74" r="32" fill="#7dd3fc"/>
      <path d="M50 70Q52 40 78 28" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".85"/>
      <path d="M96 214L78 204M96 214L88 234" stroke="#f43f5e" stroke-width="8" stroke-linecap="round"/>`,
  },
}

// Shown instead of the picture when the child should only listen
export const LISTEN_ICON = `<svg class="listen-icon" viewBox="0 0 24 24" aria-hidden="true">
  <path d="M3 9v6h4l5 5V4L7 9H3z" fill="currentColor"/>
  <path d="M15.5 8.5a5 5 0 0 1 0 7M18 5.5a9 9 0 0 1 0 13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
</svg>`

// Returns the SVG markup for a number, or '' if there is no picture for it.
export function pictureSvg(number) {
  const picture = numberPictures[number]
  if (!picture) return ''

  return `<svg class="number-picture" viewBox="0 0 200 240" aria-hidden="true">
    <g class="picture-art">${picture.art}</g>
    <path class="trace-halo" d="${picture.trace}"/>
    <path class="trace-line" d="${picture.trace}"/>
  </svg>`
}
