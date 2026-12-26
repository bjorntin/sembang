import { scenes, byKey, wordsByKey, emptyTrack } from './study.js'
import { validStudy } from './drills.js'

// Keep the original key so an installed copy can be upgraded in place.
export const storeKey = 'sembang.study.1'
export const newProfile = () => ({ lang: 'ms', ms: emptyTrack(), id: emptyTrack() })
const count = value => Number.isSafeInteger(value) && value >= 0
const dateValue = value => count(value) && Number.isFinite(new Date(value).getTime())
const dayKey = day => /^\d{4}-\d\d-\d\d$/.test(day) && Number.isFinite(Date.parse(day))
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value)
const everyEntry = (map, check) => object(map) && Object.entries(map).every(([key,value]) => check(key,value))
const sceneKey = id => typeof id === 'string' && Object.hasOwn(scenes,id)
const cardKey = key => typeof key === 'string' && Object.hasOwn(byKey,key)
const result = value => object(value) && count(value.recalled) && count(value.total) &&
  value.total > 0 && value.recalled <= value.total

function validSession(id, session) {
  if (id !== 'review' && !sceneKey(id)) return false
  if (!object(session) || !['learn','talk','listen'].includes(session.phase)) return false
  const { index, keys, total, missed } = session
  if (!Array.isArray(keys) || !Array.isArray(missed) || !count(index) || index >= keys.length ||
      !count(total) || total === 0 || total + missed.length !== keys.length) return false
  if (!keys.every(k => cardKey(k) && (id === 'review' || byKey[k].scene.id === id))) return false
  if (!missed.every((k,i) => keys[total+i] === k && keys.indexOf(k) < Math.min(total,index))) return false
  return ['revealed','transcript','hint'].every(field =>
    session[field] === undefined || typeof session[field] === 'boolean')
}

function validTrack(track, lang) {
  if (!object(track) || !validStudy(track.wordStudy,lang)) return false
  // Earlier versions retained practice dates without the activity breakdown.
  if (track.activity === undefined) track.activity = {}
  return Array.isArray(track.saved) && track.saved.every(k => typeof k === 'string' && Object.hasOwn(wordsByKey,k)) &&
    everyEntry(track.days, (day, value) => dayKey(day) && value === true) &&
    everyEntry(track.history, (key, item) => cardKey(key) && object(item) && dateValue(item.due) && count(item.level)) &&
    everyEntry(track.sessions, validSession) &&
    (track.last === undefined || (typeof track.last === 'string' && Object.hasOwn(track.sessions,track.last))) &&
    everyEntry(track.finished, (id, stat) => sceneKey(id) && result(stat)) &&
    (track.reviewResult === undefined || result(track.reviewResult)) &&
    everyEntry(track.activity, (day, entries) => dayKey(day) && everyEntry(entries, (id, counts) =>
      sceneKey(id) && object(counts) && ['plays','guided','got','again'].every(key => count(counts[key])) &&
      ['wordGot','wordAgain','built','buildAgain'].every(key => counts[key] === undefined || count(counts[key]))))
}

function validResume(track, key) {
  if (key === undefined) return true
  const study = track.wordStudy
  const topic = study?.topics[study.topic]
  if (key === 'flash') return !!topic?.deck
  if (key === 'build') return !!topic?.drafts[topic.current]
  return typeof key === 'string' && Object.hasOwn(track.sessions,key)
}

export function readProfile(profile) {
  if (!object(profile) || !['ms','id'].includes(profile.lang) ||
      !validTrack(profile.ms,'ms') || !validTrack(profile.id,'id') ||
      (profile.savedAt !== undefined && !dateValue(profile.savedAt)) ||
      !validResume(profile[profile.lang],profile.resume)) {
    throw new Error('Invalid Sembang progress')
  }
  return profile
}

export function makeBackup(profile) {
  return JSON.stringify({ format: 'sembang-progress', version: 1, exported: Date.now(), profile })
}

export function parseBackup(text) {
  const file = JSON.parse(text)
  if (file?.format !== 'sembang-progress' || file.version !== 1 || !dateValue(file.exported)) {
    throw new Error('Unsupported backup')
  }
  return { exported: file.exported, profile: readProfile(file.profile) }
}
