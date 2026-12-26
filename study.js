import { course } from './course.js'
import { examples } from './examples.js'

export const scenes = Object.fromEntries(course.map((scene, i) => [scene.id, { ...scene, number: i+1 }]))
export const cards = Object.values(scenes).flatMap(scene => scene.turns.map((turn, i) => ({
  ...turn, scene, key: scene.id + '-' + i
})))
export const byKey = Object.fromEntries(cards.map(card => [card.key, card]))
export const lines = Object.values(scenes).flatMap(scene => {
  const dialogue = cards.filter(c => c.scene === scene).flatMap(card =>
    ['cue', 'reply'].map(role => ({ key: card.key + '-' + role, words: card[role], role, scene })))
  return [...dialogue, { key: scene.id + '-example', words: examples[scene.id], role: 'example', scene }]
})
export const wordsByKey = Object.fromEntries(lines.map(line => [line.key, line.words]))
export const spoken = (words, lang) => words[lang === 'ms' ? 1 : 2]
export const meaning = (words, lang) => typeof words[0] === 'string' ? words[0] : words[0][lang]
export const emptyTrack = () => ({ history: {}, sessions: {}, finished: {}, days: {}, saved: [], activity: {} })

export function localDay(date = new Date()) {
  return [date.getFullYear(), date.getMonth()+1, date.getDate()].map(n => String(n).padStart(2,'0')).join('-')
}

export function logPractice(track, scene, action, now = Date.now()) {
  const day = localDay(new Date(now))
  track.days[day] = true
  const entries = track.activity[day] ??= {}
  const counts = entries[scene] ??= { plays: 0, guided: 0, got: 0, again: 0 }
  counts[action] = (counts[action] ?? 0) + 1
}

export function dueKeys(track, now = Date.now()) {
  return Object.keys(track.history).filter(k => byKey[k] && track.history[k].due <= now)
    .sort((a,b) => track.history[a].due - track.history[b].due)
}

// Early replays can reveal a miss, but cannot fast-forward a review interval.
const days = [1, 3, 7, 14, 30]
export function schedule(previous, recalled, now) {
  if (!recalled) return { level: 0, due: now + 10 * 60_000 }
  if (previous && previous.due > now) return previous
  const level = Math.min((previous?.level || 0)+1, days.length)
  return { level, due: now + days[level-1] * 86_400_000 }
}

export function start(track, id, mode, now = Date.now()) {
  const keys = id === 'review' ? dueKeys(track, now) : cards.filter(c => c.scene.id === id).map(c => c.key)
  if (!keys.length) return
  track.sessions[id] = { phase: mode, keys, index: 0, missed: [], total: keys.length }
  track.last = id
}

export function advance(track, id, recalled, now = Date.now()) {
  const session = track.sessions[id]
  const key = session.keys[session.index]
  const action = session.phase === 'learn' ? 'guided' : recalled ? 'got' : 'again'
  logPractice(track, byKey[key].scene.id, action, now)
  delete session.revealed
  delete session.transcript
  delete session.hint
  if (session.phase !== 'learn') {
    const retry = session.index >= session.total
    if (!retry || !recalled) track.history[key] = schedule(track.history[key], recalled, now)
    // Try each missed line once more while the scene is still fresh.
    if (!recalled && !retry) {
      session.missed.push(key)
      session.keys.push(key)
    }
  }
  session.index++
  if (session.index < session.keys.length) return
  if (session.phase === 'learn') {
    session.index = 0
    session.phase = 'talk'
    return
  }
  const result = { total: session.total, recalled: session.total - session.missed.length }
  if (id !== 'review') track.finished[id] = result
  else track.reviewResult = result
  delete track.sessions[id]
  track.last = Object.keys(track.sessions).at(-1)
  return result
}
