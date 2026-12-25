import { scenes, cards, byKey, lines, wordsByKey, spoken, meaning, emptyTrack, localDay, dueKeys, start, advance } from './study.js'
import { icon, flag } from './icons.js'
import { notify, loadBank, silence, listen, clearRecording, micState, record } from './sound.js'
import { guide } from './guide.js'

const root = document.querySelector('#app')
const sheet = document.querySelector('#sheet')
const courses = Object.values(scenes)
const tracks = {
  ms: { place: 'Singapore', name: 'Malay', title: 'Singapore Malay', picture: 'singapore.webp' },
  id: { place: 'Indonesia', name: 'Indonesian', title: 'Indonesian', picture: 'indonesia.webp' }
}
const storeKey = 'sembang.study.1'
let data = { lang: 'ms', ms: emptyTrack(), id: emptyTrack() }
let volatile = false
try {
  const previous = JSON.parse(localStorage.getItem(storeKey))
  if (previous?.ms?.sessions && previous?.id?.sessions && Object.hasOwn(tracks, previous.lang)) data = previous
} catch { volatile = true }
let lang = data.lang, track = data[lang]
let revealed = false, onlySaved = false, query = '', filter = '', installation, offline = false
let page, id, refreshTimer
const other = () => lang === 'ms' ? 'id' : 'ms'
const number = n => String(n).padStart(2, '0')
const plural = (count, one, more = one + 's') => count + ' ' + (count === 1 ? one : more)
const replyCount = n => plural(n, 'reply', 'replies')
const nav = [['today', 'home', 'Today'], ['lessons', 'lesson', 'Lessons'], ['phrases', 'phrases', 'Phrases'], ['progress', 'progress', 'Progress']]

function save() {
  try { localStorage.setItem(storeKey, JSON.stringify(data)) }
  catch {
    volatile = true
    notify('Storage is full or blocked. Progress will last only for this visit.')
  }
}

function header() {
  return `<header class="bar">
    <a href="#today" class="brand"><img alt="" width="37" height="37" src="./mark.svg">Sembang</a>
    <button class="locale" data-action="region" aria-haspopup="dialog" aria-label="Change language, ${tracks[lang].title}">
      ${flag(lang)}${tracks[lang].title}${icon('down',16)}</button>
    <nav aria-label="Main">${nav.map(([key, glyph, label]) =>
      `<a href="#${key}" ${page === key ? 'aria-current="page"' : ''}>${icon(glyph,23)}${label}</a>`).join('')}</nav>
  </header>`
}

function openSheet(title, html) {
  silence()
  sheet.innerHTML = `<div class="row"><h2 id="sheet-title">${title}</h2>
    <button data-action="close" class="circle" aria-label="Close">${icon('x')}</button></div>${html}`
  sheet.showModal()
  sheet.scrollTop = 0
}

function languagePicker() {
  openSheet('Where will you speak?', `<p>Each language keeps its own lessons, bookmarks and reviews.</p>
    ${Object.entries(tracks).map(([key, { name, place }]) =>
      `<button class="list-item region" data-action="switch" data-id="${key}" aria-pressed="${key === lang}">
      ${flag(key)}<span class="stretch"><b>${name}</b><small>${place}</small></span>${key === lang ? icon('check') : ''}</button>`).join('')}
    <p>Start with Malay for Singapore. For Indonesia, practise Indonesian (Bahasa Indonesia). The two share many words, but everyday phrasing differs.</p>`)
}

function thumbnail(scene) {
  return `<span class="tile color-${scene.number % 5}">${icon(scene.id,25)}</span>`
}

function lessonRow(scene) {
  const active = track.sessions[scene.id]
  const done = track.finished[scene.id]
  const subtitle = active ? 'Continue ' + (active.phase === 'learn' ? 'listening' : 'speaking') :
    done ? done.recalled + ' of ' + done.total + ' recalled' : plural(scene.turns.length, 'exchange')
  return `<button class="list-item" data-action="lesson" data-id="${scene.id}">${thumbnail(scene)}
    <span class="stretch"><b>${scene.title}</b><small>${subtitle}</small></span>
    ${done && !active ? '<span class="tick">' + icon('check',18) + '</span>' : ''}
    ${icon('next',19)}</button>`
}

function reviewButton() {
  const queue = track.sessions.review
  const count = dueKeys(track).length
  if (!queue && !count) return ''
  return `<button data-action="start" data-id="review" class="review list-item">
    <span class="tile">${icon('repeat',25)}</span><span class="stretch">
    <b>${queue ? 'Continue review' : replyCount(count) + ' to review'}</b>
    <small>Try speaking from memory</small></span>${icon('arrow')}</button>`
}

function today() {
  const hour = new Date().getHours()
  const daypart = hour < 11 ? 'pagi' : hour < 15 ? (lang === 'ms' ? 'tengah hari' : 'siang') : hour < 18 ? (lang === 'ms' ? 'petang' : 'sore') : 'malam'
  const next = scenes[track.last] || courses.find(s => !track.finished[s.id])
  const scene = next || courses[new Date().getDate() % courses.length]
  const ongoing = track.sessions[scene.id]
  const upcoming = courses.filter(s => s !== scene && !track.finished[s.id])
  const more = upcoming.length ? upcoming : courses.filter(s => s !== scene)
  const count = Object.keys(track.finished).length
  return `<div class="welcome"><h1 lang="${lang}">Selamat ${daypart}!</h1>
      <p>${count === 0 ? 'Let’s get you speaking ' + tracks[lang].name + '.' : count + ' of ' + courses.length + ' conversations practised'}</p></div>
    <div class="dashboard">
    <section class="feature">
      <img class="hero" src="./${tracks[lang].picture}" alt="" fetchpriority="high">
      <div class="feature-body">
        <div class="meta"><span>${ongoing ? 'Continue' : next ? 'Lesson ' + number(scene.number) : 'Practise again'}</span><i></i>${plural(scene.turns.length,'exchange')}</div>
        <h2>${scene.title}</h2><p>${scene.goal}.</p>
        <button data-action="start" data-id="${scene.id}" class="primary">
        ${ongoing ? 'Resume' : 'Start'} conversation ${icon('arrow')}</button>
      </div>
    </section>
    <div class="side">
      ${reviewButton()}
      <div class="row section-title"><h2>${upcoming.length ? 'Up next' : 'More practice'}</h2><a href="#lessons">All lessons ${icon('next',16)}</a></div>
      <div class="list">${more.slice(0,3).map(lessonRow).join('')}</div>
      <button class="guide-link" data-action="guide">${icon('tip',20)} How to practise ${icon('next',16)}</button>
    </div></div>`
}

function lessons() {
  const complete = Object.keys(track.finished).length
  return `<h1>Conversations</h1><p>Pick a scene to listen, repeat and reply.</p>
    <div class="row tally"><b>${complete} of ${courses.length} practised</b><progress value="${complete}" max="${courses.length}" aria-label="Lessons practised"></progress></div>
    ${reviewButton()}<div class="grid-list">${courses.map(lessonRow).join('')}</div>`
}

function lessonMenu(scene) {
  const active = track.sessions[scene.id]
  openSheet(scene.title, `<div class="meta">Lesson ${number(scene.number)} <i></i> ${plural(scene.turns.length, 'exchange')}</div>
    <p>${scene.goal}.</p><div class="tip">${icon('tip')}<span>${scene.tip[lang]}</span></div>
    <div class="choices">${active ? `<button data-action="start" data-id="${scene.id}" class="primary">Resume conversation ${icon('arrow')}</button>` : ''}
    <button data-action="learn" data-id="${scene.id}" class="${active ? 'secondary' : 'primary'}">${active ? 'Restart' : 'Listen & repeat'} ${icon('sound')}</button>
    <button data-action="talk" data-id="${scene.id}" class="secondary">${active ? 'Restart speaking round' : 'Speak from memory'} ${icon('mic')}</button></div>
    <button class="guide-link" data-action="scene-phrases" data-id="${scene.id}">View all phrases ${icon('next',16)}</button>`)
}

function audioBtn(key, label, slow = false, language = lang) {
  return `<button class="audio ${slow ? 'slow' : 'circle'}" data-action="play" data-key="${key}" data-lang="${language}"
    aria-label="Play ${label}${slow ? ' slowly' : ''}" data-speed="${slow ? 0.75 : 1}">${slow ? '0.75×' : icon('audio',21)}</button>`
}
function bookmark(key) {
  const marked = track.saved.includes(key)
  return `<button class="circle bookmark" aria-label="Save phrase" aria-pressed="${marked}" data-action="save" data-key="${key}">${icon('bookmark',20)}</button>`
}

function lineCard(key, label, hidden = false) {
  const words = wordsByKey[key]
  const text = `<div class="line" lang="${lang}">${spoken(words,lang)}</div><p>${meaning(words,lang)}</p>`
  return `<section class="speech ${key.endsWith('cue') ? 'cue' : 'reply'}">
    <div class="row"><span class="kicker">${label}</span>
    <div class="tools">${audioBtn(key,label,true)}${audioBtn(key,label)}${bookmark(key)}</div></div>
    ${hidden ? `<details><summary>Show what they said</summary>${text}</details>` : text}
  </section>`
}

function phraseList() {
  const q = query.trim().toLowerCase().replace(/[’']/g,'')
  const shown = lines.filter(({key, words, scene}) =>
    (!filter || scene.id === filter) && (!onlySaved || track.saved.includes(key)) &&
    [spoken(words,lang), meaning(words,lang), scene.title].some(t => t.toLowerCase().replace(/[’']/g,'').includes(q)))
  if (!shown.length) return `<div class="empty"><h2>${onlySaved && !track.saved.length ? 'Save a phrase' : 'No matches'}</h2>
    <p>${onlySaved && !track.saved.length ? 'Tap the bookmark beside a phrase to keep it here.' : 'Try another word or clear your filters.'}</p>
    <button class="secondary" data-action="clear">Show all phrases</button></div>`
  return courses.map(scene => {
    const group = shown.filter(line => line.scene.id === scene.id)
    if (!group.length) return ''
    return `<section class="phrase-group"><h2>${scene.title}</h2>${group.map(({key, words, role}) =>
      `<div class="phrase">${audioBtn(key,spoken(words,lang))}
        <details><summary><span lang="${lang}">${spoken(words,lang)}</span>
        <small>${meaning(words,lang)}</small></summary>
        <div class="other"><small>${role === 'cue' ? scene.partner : role === 'reply' ? 'Your reply' : 'Variation'} · ${tracks[other()].title}</small>
        <div class="row"><span lang="${other()}">${spoken(words,other())}</span>${audioBtn(key,tracks[other()].title,false,other())}</div>
        ${meaning(words,other()) !== meaning(words,lang) ? `<small>${meaning(words,other())}</small>` : ''}
        ${audioBtn(key,spoken(words,lang),true)} <span>Slow ${tracks[lang].name}</span></div></details>
        ${bookmark(key)}</div>`).join('')}</section>`
  }).join('')
}

function phrases() {
  return `<h1>Phrasebook</h1><p>Tap a phrase to compare both languages.</p>
    <label class="search">${icon('search')}<input type="search" aria-label="Search phrases" placeholder="Search in English or ${tracks[lang].name}" autocomplete="off"></label>
    <div class="filters"><select aria-label="Conversation"><option value="">All conversations</option>
    ${courses.map(s => `<option value="${s.id}" ${filter === s.id ? 'selected' : ''}>${s.title}</option>`).join('')}</select>
    <button class="saved" data-action="only-saved" aria-pressed="${onlySaved}">${icon('bookmark',18)} Saved</button></div>
    <div id="results">${phraseList()}</div>`
}
function upcomingText() {
  const date = Math.min(...Object.values(track.history).map(c => c.due))
  if (!Number.isFinite(date)) return 'Your first speaking round will schedule your reviews.'
  if (date <= Date.now()) return 'Some replies are ready to practise again.'
  return 'Next review ' + new Date(date).toLocaleString('en-SG', { day:'numeric', month:'short', hour:'numeric', minute:'2-digit' })
}

function progress() {
  const days = Array.from({length:7}, (_, i) => {
    const day = new Date()
    day.setDate(day.getDate() - 6 + i)
    return `<div><small>${day.toLocaleDateString('en',{weekday:'short'})}</small>
      <span class="${i === 6 ? 'current' : ''} ${track.days[localDay(day)] ? 'done' : ''}">
      ${track.days[localDay(day)] ? icon('check',18) + '<span class="sr">Practised</span>' : day.getDate()}</span></div>`
  })
  return `<h1>Progress</h1><p>${tracks[lang].title} · ${plural(Object.keys(track.days).length,'practice day')}</p>
    <div class="stats"><div class="panel">
      <h2>Your last 7 days</h2><div class="week">${days.join('')}</div>
      <div class="metrics">${[[Object.keys(track.finished).length,courses.length,'Conversations practised'],
      [Object.values(track.history).filter(c=>c.level >= 2).length,cards.length,'Replies recalled on a later review']].map(
        ([n,total,label]) => `<div><b>${n}<small> / ${total}</small></b><span>${label}</span></div>`).join('')}</div></div>
    <div><section class="panel"><h2>Speaking review</h2><p>${upcomingText()}</p>
      ${reviewButton() || '<a class="secondary" href="#lessons">Choose a conversation</a>'}
      <details><summary>How reviews work</summary>
        <p>Rate yourself after you speak. A missed reply comes back at the end of the round and again in 10 minutes. After a successful recall, the gap grows from 1 day to 3, 7, 14 and then 30 days. Early repeats won’t extend the gap.</p>
        <p>The numbers reflect your own ratings. Ask a speaker to check your pronunciation.</p>
      </details></section>
      <button class="list-item" data-action="guide">${icon('lesson')}<span class="stretch">Practice guide &amp; research</span>${icon('next')}</button>
      <button class="list-item" data-action="install">${icon('install')}<span class="stretch">Use on your phone<small id="offline">${offlineMessage()}</small></span>${icon('next')}</button>
      <p class="fine">Progress and bookmarks stay in this browser. Clearing site data will remove them.</p>
    </div></div>`
}

function offlineMessage() {
  if (offline) return 'Ready offline, including audio'
  return navigator.onLine ? 'Keep this open while lessons download' : 'Reconnect to finish downloading'
}
function phone() {
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone
  openSheet('Use on your phone', `
    ${standalone ? '<p>Sembang is running as an app.</p>' : `<h3>Android</h3>
    <p>Open in Chrome. Tap ⋮, then Install or Add to Home screen. Some versions show Install and create shortcut first.</p>
    ${installation ? '<button class="primary" data-action="install-app">Install Sembang</button>' : ''}
    <h3>iPhone</h3><p>Open in Safari, tap Share, then Add to Home Screen.</p>`}
    <div class="tip">${icon('install')}<span id="download">${offlineMessage()}</span></div>
    <p>Open the installed app online once. Wait for “Ready offline” in Progress before you travel.</p>`)
}

function micButtons() {
  const { supported, recording, recorded, waiting } = micState()
  if (!supported) return '<p>Say your reply aloud.</p>'
  return `<div class="mic-tools">
    <button data-action="mic" class="mic ${recording ? 'recording' : ''}" ${waiting ? 'disabled' : ''}>
    ${icon(recording ? 'stop' : 'mic',19)}${waiting ? 'Waiting for mic…' : recording ? 'Stop recording' : recorded ? 'Record again' : 'Record myself'}</button>
    ${recorded ? `<button class="mic" data-action="mine">${icon('play',16)} Listen back</button>` : ''}
    </div><small>${recorded || recording ? 'Discarded when you leave this exchange.' : 'Optional · stays on this device for this exchange'}</small>`
}
function updateMic() {
  const mic = document.querySelector('#mic')
  if (mic) mic.innerHTML = micButtons()
}

function practice(session) {
  const { index, keys, phase, total } = session
  const key = keys[index]
  const { scene, reply, hint } = byKey[key]
  const learn = phase === 'learn'
  const byEar = phase === 'listen'
  const retry = index >= total
  const title = learn ? 'Listen & repeat' : retry ? 'Try again' : byEar ? 'By ear' : id === 'review' ? 'Review' : 'Your turn'
  const roundCount = retry ? (index-total+1) + ' / ' + (keys.length-total) : (index+1) + ' / ' + total
  const step = index + 1
  const span = keys.length
  const prompt = byEar ? `<div class="prompt"><div class="kicker">Reply in ${tracks[lang].name}</div>
    <h2>What would you say?</h2>
    <details><summary>Show a hint</summary>${meaning(reply,lang)}</details></div>` :
    `<div class="prompt"><div class="kicker">Say in ${tracks[lang].name}</div>
    <h2>${meaning(reply,lang)}</h2></div>`
  return `<div class="round-head">
      <a class="circle" href="#today" aria-label="Save and exit">${icon('x',24)}</a>
      <strong>${scene.title}</strong><span>${flag(lang)}</span>
    </div><div class="track"><progress aria-label="Round progress" value="${step}" max="${span}"></progress></div>
    <div class="row phase"><h1>${title}</h1><b>${roundCount}</b></div>
    <p>${learn ? 'Play both lines. Repeat the second one aloud.' : 'Listen, then reply aloud before checking.'}</p>
    ${lineCard(key + '-cue', scene.partner, !learn)}
    ${learn || revealed ? lineCard(key + '-reply', learn ? 'You' : 'One way to reply') : prompt}
    ${learn || revealed ? `<div class="tip">${icon('tip',20)}<span>${hint[lang]}</span></div>` : ''}
    ${!learn ? `<div id="mic">${micButtons()}</div>` : ''}
    <div class="round-actions">${learn ?
      `<button class="primary" data-action="advance">${index+1 === total ? 'Speak from memory' : 'Next exchange'} ${icon('arrow')}</button>
      <button class="text" data-action="info">Language tip</button>` :
      revealed ? `<b>Did you reply without help?</b>
      <div class="ratings"><button class="secondary" data-action="miss">${icon('repeat',20)} Again</button>
      <button class="primary" data-action="got">${icon('check',20)} Got it</button></div>` :
      '<button class="primary" data-action="reveal">Check my reply</button>'}
    </div>`
}

function resultView(result) {
  const scene = scenes[id]
  const next = courses.find(s => !track.finished[s.id])
  const misses = result.total - result.recalled
  return `<div class="result">
    <a href="#today" class="plain">${icon('back',18)} Today</a>
    <div class="badge">${icon('check',36)}</div>
    <h1 lang="${lang}">${lang === 'ms' ? 'Syabas!' : 'Bagus!'}</h1>
    <p>You recalled <b>${result.recalled} of ${result.total}</b> replies on the first try.
    ${misses ? 'Review missed replies again in 10 minutes.' : 'Come back when your next review is due.'}</p>
    ${scene ? `<div class="challenge"><h2>Try it your way</h2><p>${scene.mission}</p>
      <details><summary>See an example</summary>${lineCard(id + '-example', 'One possibility')}</details>
      <p class="fine">Change a detail and try it with someone who speaks ${tracks[lang].name}.</p></div>` : ''}
    <div class="choices">
      ${scene ? `<button class="primary" data-action="listen" data-id="${id}">Try without English ${icon('repeat',20)}</button>` : ''}
      ${next ? `<button class="secondary" data-action="lesson" data-id="${next.id}">Next · ${next.title} ${icon('arrow',19)}</button>` : ''}
      <a href="#progress" class="text">See my progress</a></div></div>`
}

function clearTurn() {
  silence()
  clearRecording()
  revealed = false
}
function draw(scroll = true) {
  clearTimeout(refreshTimer)
  const route = location.hash.slice(1).split('/')
  page = route[0]
  id = route[1]
  if (!nav.some(([key]) => key === page) && !['practice','result'].includes(page)) page = 'today'
  const session = Object.hasOwn(track.sessions, id) && track.sessions[id]
  const result = id === 'review' ? track.reviewResult : Object.hasOwn(track.finished, id) && track.finished[id]
  if ((page === 'practice' && !session) || (page === 'result' && !result)) page = 'today'
  const focused = page === 'practice' || page === 'result'
  const view = { today, lessons, phrases, progress, practice: () => practice(session), result: () => resultView(result) }
  root.innerHTML = `${focused ? '' : header()}<main class="${page}" tabindex="-1">
    ${volatile ? '<p role="alert">Storage unavailable. Progress lasts for this visit only.</p>' : ''}${view[page]()}</main>`
  if (page === 'phrases') root.querySelector('input').value = query
  if (page === 'today' || page === 'progress' || page === 'lessons') {
    const next = Math.min(...Object.values(track.history).map(c => c.due).filter(t => t > Date.now()))
    if (Number.isFinite(next)) refreshTimer = setTimeout(() => draw(false), Math.min(next - Date.now() + 100, 2e9))
  }
  if (scroll) {
    window.scrollTo(0,0)
    root.querySelector('main').focus({ preventScroll:true })
  }
}
function go(hash, replace = false) {
  if (sheet.open) sheet.close()
  clearTurn()
  if (location.hash !== '#' + hash) history[replace ? 'replaceState' : 'pushState'](null,'','#' + hash)
  draw()
}
function playCue() {
  const s = track.sessions[id]
  const button = root.querySelector('.cue .circle.audio')
  if (button) listen(button, lang, s.keys[s.index] + '-cue')
}
function launch(sceneId, action) {
  if (action !== 'start' || !track.sessions[sceneId]) {
    const mode = action === 'start' ? (sceneId === 'review' ? 'talk' : 'learn') : action
    start(track, sceneId, mode)
  }
  if (!track.sessions[sceneId]) return go('today')
  track.last = sceneId
  save()
  go('practice/' + sceneId)
  playCue()
}
function nextTurn(got) {
  clearTurn()
  const result = advance(track, id, got)
  save()
  if (result) return go('result/' + id, true)
  draw()
  playCue()
}
function refreshPhrases() {
  document.querySelector('#results').innerHTML = phraseList()
}

document.addEventListener('click', async event => {
  const button = event.target.closest('button[data-action]')
  if (!button) return
  const { action, key, id: target } = button.dataset
  switch (action) {
    case 'close': sheet.close(); break
    case 'guide': openSheet('How to practise',guide); break
    case 'region': languagePicker(); break
    case 'switch':
      lang = data.lang = target
      track = data[lang]
      loadBank(lang)
      save()
      go(page)
      break
    case 'lesson': lessonMenu(scenes[target]); break
    case 'start': case 'learn': case 'talk': case 'listen': launch(target, action); break
    case 'advance': case 'got': case 'miss': nextTurn(action === 'got'); break
    case 'reveal':
      if (micState().recording) record(updateMic)
      if (micState().waiting) clearRecording()
      revealed = true
      draw(false)
      root.querySelector('.reply').scrollIntoView({block:'nearest'})
      root.querySelector('.reply .circle.audio').focus({preventScroll:true})
      break
    case 'info': openSheet('Language tip', '<p>'+scenes[id].tip[lang]+'</p>'); break
    case 'play': listen(button,button.dataset.lang,key,Number(button.dataset.speed)); break
    case 'mine': listen(button); break
    case 'mic': record(updateMic); break
    case 'save': {
      const removing = track.saved.includes(key)
      track.saved = removing ? track.saved.filter(k => k !== key) : [...track.saved,key]
      save()
      button.setAttribute('aria-pressed', String(!removing))
      if (onlySaved && page === 'phrases') refreshPhrases()
      break
    }
    case 'only-saved':
      onlySaved = !onlySaved
      button.setAttribute('aria-pressed',String(onlySaved))
      refreshPhrases()
      break
    case 'scene-phrases':
      onlySaved = false
      filter = target
      query = ''
      go('phrases')
      break
    case 'clear':
      onlySaved = false
      filter = query = ''
      draw()
      break
    case 'install': phone(); break
    case 'install-app':
      if (installation) {
        const prompt = installation
        installation = null
        sheet.close()
        await prompt.prompt()
      }
      break
  }
})
root.addEventListener('input', event => {
  if (event.target.type === 'search') {
    query = event.target.value
    refreshPhrases()
  }
})
root.addEventListener('change', event => {
  if (event.target.matches('select')) {
    filter = event.target.value
    refreshPhrases()
  }
})
sheet.addEventListener('click', event => {
  if (event.target === sheet) {
    const bounds = sheet.getBoundingClientRect()
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) sheet.close()
  }
})
window.addEventListener('hashchange', () => {
  if (sheet.open) sheet.close()
  clearTurn()
  draw()
})
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    silence()
    clearRecording()
    updateMic()
  } else if (['today','progress','lessons'].includes(page)) draw(false)
})
window.addEventListener('beforeinstallprompt', event => { installation = event })
window.addEventListener('appinstalled', () => { installation = null })
loadBank(lang)
draw()
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').then(() => navigator.serviceWorker.ready).then(() => {
    offline = true
    document.querySelectorAll('#offline,#download').forEach(el => { el.textContent = offlineMessage() })
  }).catch(() => notify('Offline setup failed. Reload online to try again.'))
}
