import { build, example } from './patch-engine.js'

const $ = (id) => document.getElementById(id)
const el = (tag, text, cls) => { const node = document.createElement(tag); if (text != null) node.textContent = text; if (cls) node.className = cls; return node }
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`

// Where each person goes, in percent of the deck. Names hang below the icons, so on a
// small screen anyone standing close is nudged until every name can be read.
function spread(made) {
  const { clientWidth: w, clientHeight: h } = $('deck')
  const phone = innerWidth <= 600
  const [across, down] = phone ? [62, 78] : [96, 100]
  const [left, right, top, bottom] = [across / 2, w - across / 2, phone ? 28 : 38, h - down + 20]
  const hold = (n, low, high) => Math.min(high, Math.max(low, n))
  const at = made.spots.map((spot) => ({ ...spot, px: hold(spot.x / made.width * w, left, right), py: hold(top + spot.y / made.depth * (bottom - top) * 1.08, top, bottom) }))
  for (let turn = 0; turn < 160; turn += 1) {
    let moved = false
    for (let i = 0; i < at.length; i += 1) for (let j = i + 1; j < at.length; j += 1) {
      const [a, b] = [at[i], at[j]]
      const [dx, dy] = [b.px - a.px, b.py - a.py]
      const [ox, oy] = [across - Math.abs(dx), down - Math.abs(dy)]
      if (ox <= 0.5 || oy <= 0.5) continue
      moved = true
      if (ox < oy) { const push = ox / 2 * (dx < 0 ? -1 : 1); a.px -= push; b.px += push } else { const push = oy / 2 * (dy < 0 ? -1 : 1); a.py -= push; b.py += push }
      for (const one of [a, b]) { one.px = hold(one.px, left, right); one.py = hold(one.py, top, bottom) }
    }
    if (!moved) break
  }
  return at.map((spot) => ({ ...spot, left: spot.px / w * 100, top: spot.py / h * 100 }))
}

// ---- The live stage: the app's own sentence reader and stage arranger
function draw(text) {
  const made = build(text)
  if (!made.inputs.length) { $('hint').textContent = 'No instruments or mics found in that. Try “drums, bass, two guitars, three singers”.'; return false }
  const deck = $('deck')
  const spots = spread(made)
  deck.replaceChildren(...spots.map((spot, i) => {
    const at = el('div', null, 'spot')
    at.style.cssText = `left:${spot.left}%;top:${spot.top}%;--c:var(--${spot.group});animation-delay:${i * 45}ms`
    const icon = el('i')
    icon.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path/></svg>'
    icon.querySelector('path').setAttribute('d', spot.icon)
    at.append(icon, spot.name, el('b', spot.channels))
    return at
  }))
  deck.setAttribute('aria-label', `Stage plot: ${made.spots.map((spot) => spot.name).join(', ')}`)
  $('rows').replaceChildren(...made.inputs.map((row) => {
    const line = el('li'); line.style.setProperty('--c', `var(--${row.group})`)
    line.append(el('span', row.channel), el('strong', row.name), el('em', row.mic || (row.type === 'playback' ? 'Playback' : '')))
    return line
  }))
  $('rows').scrollTop = 0
  $('count').textContent = `${plural(made.inputs.length, 'input')}, ready to go`
  const mixes = made.mixes ? plural(made.mixes, made.ears === 'wedge' ? 'wedge mix' : 'in-ear mix').replace(/mixs$/, 'mixes') : ''
  $('setup').textContent = [[made.console, made.box].filter(Boolean).join(' with '), mixes].filter(Boolean).join(', ') || 'Add a console and it goes here too.'
  $('hint').textContent = made.missed.length ? `Not sure about: ${made.missed.join(', ')}. The app asks you about these.` : 'Change it to your own and build it again. It all happens in your browser.'
  return true
}
const kinds = [...document.querySelectorAll('[data-kind]')]
kinds.forEach((button) => button.addEventListener('click', () => {
  kinds.forEach((one) => one.setAttribute('aria-pressed', one === button))
  $('line').value = example(button.dataset.kind)
  draw($('line').value)
}))
$('line').addEventListener('input', () => kinds.forEach((one) => one.setAttribute('aria-pressed', 'false')))
$('line').addEventListener('keydown', (event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); $('say').requestSubmit() } })
$('say').addEventListener('submit', (event) => {
  event.preventDefault()
  if (draw($('line').value) && innerWidth < 1021) $('deck').scrollIntoView({ block: 'center' })
})
draw($('line').value)
let wide = innerWidth
addEventListener('resize', () => { if (Math.abs(innerWidth - wide) > 60) { wide = innerWidth; draw($('line').value) } })

// ---- Tabs
function tabs(list, pick) {
  const all = [...list.querySelectorAll('[role=tab]')]
  const choose = (tab) => {
    all.forEach((one) => { one.setAttribute('aria-selected', one === tab); one.tabIndex = one === tab ? 0 : -1 })
    list.scrollTo({ left: tab.offsetLeft - list.clientWidth / 2 + tab.offsetWidth / 2, behavior: 'smooth' })
    pick(tab)
  }
  list.addEventListener('click', (event) => { const tab = event.target.closest('[role=tab]'); if (tab) choose(tab) })
  list.addEventListener('keydown', (event) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key]
    if (!step) return
    event.preventDefault()
    const next = all[(all.indexOf(document.activeElement) + step + all.length) % all.length]
    next.focus(); choose(next)
  })
}
const swapShot = (img, name, alt) => { img.previousElementSibling.srcset = `img/${name}-s.webp`; img.src = `img/${name}.webp`; img.alt = alt }
const [departments, who] = document.querySelectorAll('[role=tablist]')
tabs(departments, (tab) => {
  swapShot($('shot'), tab.id.slice(2), `The ${tab.textContent} page in PatchFlow`)
  $('says').textContent = tab.dataset.say
  $('panel').setAttribute('aria-labelledby', tab.id)
})
tabs(who, (tab) => {
  swapShot($('who-shot'), `home-${tab.id.slice(2)}`, `PatchFlow’s home page for a ${tab.textContent.toLowerCase()}`)
  const words = tab.dataset.words.split('|')
  document.querySelectorAll('.words dd').forEach((dd, i) => { dd.textContent = words[i] })
  $('who-panel').setAttribute('aria-labelledby', tab.id)
})
