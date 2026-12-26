import { scenes, cards, byKey, lines, wordsByKey, spoken, meaning, localDay, logPractice, dueKeys, start, advance } from './study.js'
import { icon, flag } from './icons.js'
import { notify, loadBank, silence, listen, clearRecording, micState, record, downloadRecording } from './sound.js'
import { storeKey, newProfile, readProfile, makeBackup, parseBackup } from './saves.js'
import { guide } from './guide.js'
import { wordContext, dueWords, beginDeck, rateWord, splitWords, nextSentence, prepareSentence, editSentence, checkSentence } from './drills.js'
import { wordsHome, flash, builder } from './word-ui.js'

const root = document.querySelector('#app')
const sheet = document.querySelector('#sheet')
const courses = Object.values(scenes)
const tracks = {
  ms: { place: 'Singapore', name: 'Malay', title: 'Singapore Malay', picture: 'singapore.webp' },
  id: { place: 'Indonesia', name: 'Indonesian', title: 'Indonesian', picture: 'indonesia.webp' }
}
let data = newProfile()
let stored, saveError = '', unreadable = false, pendingRestore
try {
  stored = localStorage.getItem(storeKey)
  if (stored !== null) data = readProfile(JSON.parse(stored))
} catch {
  unreadable = stored !== undefined
  saveError = stored === undefined ? 'Storage is blocked. Allow site data to save progress.' :
    'Your previous save could not be read. Restore a backup in Progress. New activity is temporary.'
}
let lang = data.lang, track = data[lang]
let onlySaved = false, query = '', filter = '', installation, offline = false
let page, id, refreshTimer
const other = () => lang === 'ms' ? 'id' : 'ms'
const number = n => String(n).padStart(2, '0')
const plural = (count, one, more = one + 's') => count + ' ' + (count === 1 ? one : more)
const replyCount = n => plural(n, 'reply', 'replies')
const nav = [['today', 'home', 'Today'], ['lessons', 'lesson', 'Lessons'], ['words','cards','Words'],
  ['phrases', 'phrases', 'Phrases'], ['progress', 'progress', 'Progress']]

function save(profile = data) {
  // Protect damaged data until a deliberate restore. Retry transient write failures.
  if (unreadable && profile === data) return false
  try {
    if (localStorage.getItem(storeKey) !== (stored ?? null)) {
      saveError = 'Progress changed in another tab. Download a backup before reloading. New activity is temporary.'
    } else {
      const savedAt = Date.now()
      const json = JSON.stringify({ ...profile, savedAt })
      localStorage.setItem(storeKey, json)
      stored = json
      profile.savedAt = savedAt
      unreadable = false
      if (saveError) {
        root.querySelector('[role=alert]')?.remove()
        notify('Progress saved on this device.')
      }
      saveError = ''
      return true
    }
  } catch {
    saveError = 'Couldn’t save changes. Check device storage or download a backup in Progress.'
  }
  // Bookmark taps and audio playback update in place, without a full render.
  root.querySelector('.saved-state')?.remove()
  const main = root.querySelector('main')
  const alert = main.querySelector('[role=alert]') || document.createElement('p')
  alert.setAttribute('role','alert')
  alert.textContent = saveError
  main.prepend(alert)
  notify(saveError)
  return false
}

const dateTime = time => new Date(time).toLocaleString('en-SG', {
  day:'numeric', month:'short', year:'numeric', hour:'numeric', minute:'2-digit'
})

function downloadBackup() {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([makeBackup(data)], {type:'application/json'}))
  link.download = 'Sembang-' + localDay() + '-' + Date.now() + '.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 60000)
}

async function previewBackup(file) {
  if (!file) return
  try {
    const { exported, profile } = parseBackup(await file.text())
    pendingRestore = profile
    const summary = Object.keys(tracks).map(code => {
      const saved = profile[code]
      return `<p><b>${tracks[code].title}</b><br>${plural(Object.keys(saved.days).length,'practice day')} ·
        ${plural(saved.saved.length,'bookmark')} · ${Object.keys(saved.sessions).length} in progress</p>`
    }).join('')
    openSheet('Restore progress?', `<p>Backup from ${dateTime(exported)}</p>${summary}
      <p>Restoring replaces progress for both languages on this device. Download your current progress first if you want to keep it.</p>
      <div class="choices"><button class="secondary" data-action="backup">Download current progress</button>
      <button class="primary" data-action="confirm-restore">Replace with backup</button>
      <button class="text" data-action="close">Cancel</button></div>`)
  } catch {
    pendingRestore = null
    notify('Invalid Sembang backup. Your progress is unchanged.')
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
      <a class="word-link" href="#words">${icon('cards',23)}<span class="stretch">Words &amp; sentences</span>${icon('next',18)}</a>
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
    <button class="guide-link" data-action="scene-words" data-id="${scene.id}">Words &amp; sentences ${icon('next',16)}</button>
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

function activity() {
  const dates = Object.keys(track.activity).sort().reverse()
  const dayRows = dates.map(day => {
    const label = new Date(day + 'T12:00:00').toLocaleDateString('en-SG', {
      day: 'numeric', month: 'short', year: 'numeric'
    })
    const rows = Object.entries(track.activity[day]).map(([scene, stats]) => {
      const counts = []
      if (stats.guided) counts.push(plural(stats.guided, 'guided step'))
      if (stats.got || stats.again) counts.push(stats.got + ' got it', stats.again + ' again')
      if (stats.wordGot || stats.wordAgain) counts.push(`${stats.wordGot || 0} of ${(stats.wordGot || 0) + (stats.wordAgain || 0)} words recalled`)
      if (stats.built) counts.push(plural(stats.built,'sentence') + ' built')
      if (stats.buildAgain) counts.push(plural(stats.buildAgain,'sentence retry','sentence retries'))
      if (stats.plays) counts.push(plural(stats.plays, 'audio play'))
      return `<div class="activity-row"><b>${scenes[scene].title}</b><small>${counts.join(' · ')}</small></div>`
    }).join('')
    return `<h3>${label}</h3>${rows}`
  })
  return `<section class="panel activity"><h2>Practice history</h2>
    ${dayRows.length ? dayRows.slice(0,3).join('') : '<p>Your next listening and speaking activities will appear here.</p>'}
    ${dayRows.length > 3 ? `<details><summary>Earlier practice</summary>${dayRows.slice(3).join('')}</details>` : ''}
    </section>`
}

function backupPanel() {
  const status = saveError ? 'Changes are unsaved' : data.savedAt ? 'Saved on this device' : 'Autosave on this device'
  return `<section class="panel backups">
    <div class="row"><h2>${status}</h2>${data.savedAt && !saveError ? '<span class="tick">' + icon('check',18) + '</span>' : ''}</div>
    ${data.savedAt ? '<p class="fine">Last saved ' + dateTime(data.savedAt) + '</p>' : ''}
    <p>Keep a copy of both languages before switching phones or clearing site data. Recordings stay separate.</p>
    <button class="secondary" data-action="backup">${icon('install',19)} Download backup</button>
    <button class="text" data-action="restore">Restore from file</button>
    </section>`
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
    <div class="stats"><div><div class="panel">
      <h2>Your last 7 days</h2><div class="week">${days.join('')}</div>
      <div class="metrics">${[[Object.keys(track.finished).length,courses.length,'Conversations practised'],
      [Object.values(track.history).filter(c=>c.level >= 2).length,cards.length,'Replies recalled on a later review']].map(
        ([n,total,label]) => `<div><b>${n}<small> / ${total}</small></b><span>${label}</span></div>`).join('')}</div></div>
      ${activity()}</div>
    <div><section class="panel"><h2>Speaking review</h2><p>${upcomingText()}</p>
      ${reviewButton() || '<a class="secondary" href="#lessons">Choose a conversation</a>'}
      <details><summary>How reviews work</summary>
        <p>Rate yourself after you speak. A missed reply comes back at the end of the round and again in 10 minutes. After a successful recall, the gap grows from 1 day to 3, 7, 14 and then 30 days. Early repeats won’t extend the gap.</p>
        <p>The numbers reflect your own ratings. Ask a speaker to check your pronunciation.</p>
      </details></section>
      ${backupPanel()}
      <button class="list-item" data-action="guide">${icon('lesson')}<span class="stretch">Practice guide &amp; research</span>${icon('next')}</button>
      <button class="list-item" data-action="install">${icon('install')}<span class="stretch">Use on your phone<small id="offline">${offlineMessage()}</small></span>${icon('next')}</button>
      <p class="fine">Progress stays in this browser. Clearing site data removes it.</p>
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
    </div>${recorded ? '<button class="text" data-action="download-voice">Download recording</button>' : ''}
    <small>${recorded || recording ? 'Temporary unless you download it.' : 'Optional · stays on this device for this exchange'}</small>`
}
function updateMic() {
  const mic = document.querySelector('#mic')
  if (mic) mic.innerHTML = micButtons()
}

function practice(session) {
  const { index, keys, phase, total, revealed } = session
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
    <details ${session.hint ? 'open' : ''}><summary>Show a hint</summary>${meaning(reply,lang)}</details></div>` :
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
    </div>
    ${!saveError && data.savedAt ? '<small class="saved-state">' + icon('check',16) + ' Saved on this device</small>' : ''}`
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
}
function draw(scroll = true) {
  clearTimeout(refreshTimer)
  const route = location.hash.slice(1).split('/')
  page = route[0]
  id = route[1]
  if (!nav.some(([key]) => key === page) && !['practice','result','flash','build'].includes(page)) page = 'today'
  if (page === 'flash' && !wordContext(track,lang).deck) page = 'words'
  if (page === 'build' && !wordContext(track,lang).draft) page = 'words'
  const session = Object.hasOwn(track.sessions, id) && track.sessions[id]
  const result = id === 'review' ? track.reviewResult : Object.hasOwn(track.finished, id) && track.finished[id]
  if ((page === 'practice' && !session) || (page === 'result' && !result)) page = 'today'
  const focused = ['practice','result','flash','build'].includes(page)
  const view = { today, lessons, phrases, progress, practice: () => practice(session), result: () => resultView(result),
    words: () => wordsHome(track,lang), flash: () => flash(track,lang), build: () => builder(track,lang) }
  root.innerHTML = `${focused ? '' : header()}<main class="${page}" tabindex="-1">
    ${saveError ? '<p role="alert">' + saveError + '</p>' : ''}${view[page]()}
    ${['flash','build'].includes(page) && data.savedAt && !saveError ?
      '<small class="saved-state">' + icon('check',16) + ' Saved on this device</small>' : ''}</main>`
  if (page === 'practice') {
    const transcript = root.querySelector('.cue details')
    if (transcript && session.transcript) transcript.open = true
  }
  if (page === 'phrases') root.querySelector('input').value = query
  if (['today','progress','lessons','words'].includes(page)) {
    const reviews = page === 'words' ? track.wordStudy.reviews : track.history
    const next = Math.min(...Object.values(reviews).map(c => c.due).filter(t => t > Date.now()))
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
  if (button && !s.revealed) playLine(button)
}

async function playLine(button) {
  const { lang: language, key, speed } = button.dataset
  const scene = lines.find(line => line.key === key).scene
  if (await listen(button, language, key, Number(speed))) {
    logPractice(data[language], scene.id, 'plays')
    save()
  }
}
function launch(sceneId, action) {
  if (action !== 'start' || !track.sessions[sceneId]) {
    const mode = action === 'start' ? (sceneId === 'review' ? 'talk' : 'learn') : action
    start(track, sceneId, mode)
  }
  if (!track.sessions[sceneId]) return go('today')
  track.last = sceneId
  data.resume = sceneId
  save()
  go('practice/' + sceneId)
  playCue()
}
function nextTurn(got) {
  clearTurn()
  const result = advance(track, id, got)
  if (result) delete data.resume
  else data.resume = id
  save()
  if (result) return go('result/' + id, true)
  draw()
  playCue()
}
function refreshPhrases() {
  document.querySelector('#results').innerHTML = phraseList()
}

function selectTopic(scene) {
  wordContext(track,lang).study.topic = scene
  delete data.resume
  save()
  go('words')
}

function showDrill(target) {
  data.resume = target === 'words' ? undefined : target
  save()
  if (target !== page) go(target, page === 'flash' || page === 'build')
  else draw()
}

root.addEventListener('click', async event => {
  const button = event.target.closest('[data-drill]')
  if (!button) return
  const { drill, text, speed, index } = button.dataset
  const { study, id: scene, topic, pack, deck, draft } = wordContext(track,lang)
  if (drill === 'sound') {
    const current = track
    if (await listen(button,'words-' + lang,text,Number(speed)) && current === track) {
      logPractice(track,scene,'plays')
      save()
    }
    return
  }
  silence()
  switch (drill) {
    case 'cards':
    case 'due': {
      if (!deck || deck.at === deck.order.length) {
        const words = drill === 'due' ? dueWords(study,pack) : Object.keys(pack.words)
        if (!words.length) return draw()
        beginDeck(topic,words)
      }
      return showDrill('flash')
    }
    case 'reverse': deck.reverse = !deck.reverse; deck.flipped = false; break
    case 'flip': deck.flipped = true; break
    case 'again':
    case 'known':
      rateWord(track,lang,drill === 'known')
      return showDrill('flash')
    case 'sentences':
    case 'use':
    case 'next': {
      const sentences = pack.sentences
      const pending = nextSentence(topic,pack)
      if (drill === 'next' && pending === -1) {
        notify('All sentences built. Pick another topic or practise again.')
        return showDrill('words')
      }
      let target = topic.current
      if (drill === 'use') {
        target = nextSentence(topic,pack,text)
        if (target < 0) target = sentences.findIndex(s => splitWords(s.text).includes(text))
      } else if (pending === -1) {
        topic.drafts = {}
        target = 0
      } else if (drill === 'next' || draft?.status === 'solved') {
        target = pending
      }
      if (topic.drafts[target]?.status === 'solved') delete topic.drafts[target]
      prepareSentence(topic,pack,target)
      return showDrill('build')
    }
    case 'add':
    case 'remove':
    case 'clear': editSentence(draft,drill,Number(index)); break
    case 'check': checkSentence(track,lang); break
    case 'meanings': draft.meanings = !draft.meanings; break
    case 'hint': draft.hint = !draft.hint; break
    case 'show': draft.status = 'shown'; break
    case 'retry':
      delete topic.drafts[topic.current]
      prepareSentence(topic,pack,topic.current)
      return showDrill('build')
  }
  data.resume = page
  save()
  draw(false)
  if (drill === 'flip' || drill === 'check' || drill === 'show') {
    root.querySelector('.translation, .reply, .correction')?.scrollIntoView({block:'nearest'})
  }
})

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
      delete data.resume
      loadBank(lang)
      save()
      go(page)
      break
    case 'lesson': lessonMenu(scenes[target]); break
    case 'scene-words': selectTopic(target); break
    case 'start': case 'learn': case 'talk': case 'listen': launch(target, action); break
    case 'advance': case 'got': case 'miss': nextTurn(action === 'got'); break
    case 'reveal':
      if (micState().recording) record(updateMic)
      if (micState().waiting) clearRecording()
      track.sessions[id].revealed = true
      data.resume = id
      save()
      draw(false)
      root.querySelector('.reply').scrollIntoView({block:'nearest'})
      root.querySelector('.reply .circle.audio').focus({preventScroll:true})
      break
    case 'info': openSheet('Language tip', '<p>'+scenes[id].tip[lang]+'</p>'); break
    case 'play': playLine(button); break
    case 'mine': listen(button); break
    case 'mic': record(updateMic); break
    case 'download-voice':
      downloadRecording('Sembang-' + lang + '-' + track.sessions[id].keys[track.sessions[id].index] + '-' + Date.now())
      break
    case 'backup': downloadBackup(); break
    case 'restore': document.querySelector('#restore-file').click(); break
    case 'confirm-restore':
      if (!pendingRestore) break
      if (!save(pendingRestore)) {
        sheet.close()
        draw(false)
        break
      }
      data = pendingRestore
      pendingRestore = null
      lang = data.lang
      track = data[lang]
      loadBank(lang)
      filter = query = ''
      onlySaved = false
      go('progress', true)
      notify('Progress restored for both languages.')
      break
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
document.querySelector('#restore-file').addEventListener('change', event => {
  const file = event.target.files[0]
  event.target.value = ''
  previewBackup(file)
})
sheet.addEventListener('close', () => { pendingRestore = null })
root.addEventListener('toggle', event => {
  const details = event.target
  if (page !== 'practice' || !details.isConnected || !details.matches('details')) return
  const field = details.closest('.cue') ? 'transcript' : 'hint'
  if (!!track.sessions[id][field] === details.open) return
  track.sessions[id][field] = details.open
  save()
}, true)
root.addEventListener('input', event => {
  if (event.target.type === 'search') {
    query = event.target.value
    refreshPhrases()
  }
})
root.addEventListener('change', event => {
  if (event.target.id === 'topic') selectTopic(event.target.value)
  if (event.target.matches('.filters select')) {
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
  const resume = page === 'practice' ? id : ['flash','build'].includes(page) ? page : undefined
  if (data.resume !== resume) {
    data.resume = resume
    save()
  }
})
window.addEventListener('storage', event => {
  if (event.key !== storeKey || saveError || event.newValue === stored) return
  if (event.newValue === null) {
    saveError = 'Site data was cleared. Download a backup in Progress before reloading.'
    draw(false)
    return
  }
  try {
    const incoming = readProfile(JSON.parse(event.newValue))
    stored = event.newValue
    data = incoming
    lang = data.lang
    track = data[lang]
    if (sheet.open) sheet.close()
    clearTurn()
    draw(false)
  } catch {
    saveError = 'Another tab changed your save. Download a backup in Progress before reloading.'
    draw(false)
  }
})
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    silence()
    clearRecording()
    updateMic()
  } else if (['today','progress','lessons','words'].includes(page)) draw(false)
})
window.addEventListener('beforeinstallprompt', event => { installation = event })
window.addEventListener('appinstalled', () => { installation = null })
loadBank(lang)
if (!location.hash && data.resume) {
  const target = ['flash','build'].includes(data.resume) ? data.resume : 'practice/' + data.resume
  history.replaceState(null, '', '#' + target)
}
draw()
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').then(() => navigator.serviceWorker.ready).then(() => {
    offline = true
    document.querySelectorAll('#offline,#download').forEach(el => { el.textContent = offlineMessage() })
  }).catch(() => notify('Offline setup failed. Reload online to try again.'))
}
