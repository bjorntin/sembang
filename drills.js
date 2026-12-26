import { vocabulary } from './vocabulary.js'
import { logPractice, schedule } from './study.js'

export const splitWords = text => text.toLowerCase().match(/[a-z]+(?:-[a-z]+)*/g)
export const newStudy = () => ({ topic: 'greet', topics: {}, reviews: {} })
export const newTopic = () => ({ current: 0, drafts: {}, completed: [] })

function shuffle(list) {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const previous = copy[i]
    copy[i] = copy[j]
    copy[j] = previous
  }
  return copy
}

export function wordContext(track, lang) {
  const study = track.wordStudy ??= newStudy()
  const id = study.topic
  const topic = study.topics[id] ??= newTopic()
  const pack = vocabulary[lang][id]
  return { study, id, topic, pack, deck: topic.deck, draft: topic.drafts[topic.current],
    sentence: pack.sentences[topic.current] }
}

export function dueWords(study, pack, now = Date.now()) {
  return Object.keys(pack.words).filter(word => study.reviews[word]?.due <= now)
}

export function beginDeck(topic, words) {
  topic.deck = { order: shuffle(words), total: words.length, at: 0, flipped: false, reverse: false }
}

export function rateWord(track, lang, got, now = Date.now()) {
  const { id,study,deck } = wordContext(track,lang)
  if (!deck.flipped || deck.at >= deck.order.length) return
  const word = deck.order[deck.at]
  const retry = deck.at >= deck.total
  if (!retry || !got) study.reviews[word] = schedule(study.reviews[word],got,now)
  if (!got && !retry) deck.order.push(word)
  logPractice(track,id,got ? 'wordGot' : 'wordAgain',now)
  deck.at++
  deck.flipped = false
}

// Drafts track this round. Completed sentences stay on the learner's record across replays.
export function nextSentence(topic, pack, word) {
  return pack.sentences.findIndex((s,i) => topic.drafts[i]?.status !== 'solved' &&
    (!word || splitWords(s.text).includes(word)))
}

export function prepareSentence(topic, pack, index) {
  topic.current = index
  if (topic.drafts[index]) return
  const target = splitWords(pack.sentences[index].text)
  const extra = shuffle(Object.keys(pack.words).filter(w => !target.includes(w))).slice(0,2)
  const tiles = shuffle([...target, ...extra])
  // Keep repeated words as separate tiles, and never present the answer in order.
  const orders = [pack.sentences[index].text, ...(pack.sentences[index].also || [])].map(splitWords)
  if (orders.some(order => order.every((w,i) => tiles[i] === w))) tiles.unshift(tiles.pop())
  topic.drafts[index] = { tiles, selected: [], status: 'ready', meanings: false, hint: false }
}

export function matches(draft, sentence) {
  const answer = draft.selected.map(i => draft.tiles[i]).join(' ')
  return [sentence.text, ...(sentence.also || [])].some(line => splitWords(line).join(' ') === answer)
}

export function correction(draft, sentence) {
  const words = draft.selected.map(i => draft.tiles[i])
  const orders = [sentence.text, ...(sentence.also || [])].map(splitWords)
  const lengths = orders.map(order => {
    const index = words.findIndex((word,i) => word !== order[i])
    return index === -1 ? words.length : index
  })
  const prefix = Math.max(...lengths)
  if (prefix === words.length) return 'Good start. Add the remaining words.'
  if (prefix === orders[0].length) return 'You have the full sentence. Remove the extra words at the end.'
  return prefix === 0 ? 'Try a different first word.' :
    `Keep “${words.slice(0,prefix).join(' ')}” and check the next word.`
}

export function checkSentence(track, lang) {
  const { id,topic,draft,sentence } = wordContext(track,lang)
  if (draft.status !== 'ready' || !draft.selected.length) return
  const correct = matches(draft,sentence)
  draft.status = correct ? 'solved' : 'miss'
  if (correct && !topic.completed.includes(topic.current)) topic.completed.push(topic.current)
  logPractice(track,id,correct ? 'built' : 'buildAgain')
}

export function editSentence(draft, command, index) {
  if (['solved','shown'].includes(draft.status)) return
  if (command === 'add' && !draft.selected.includes(index)) draft.selected.push(index)
  if (command === 'remove') draft.selected = draft.selected.filter(i => i !== index)
  if (command === 'clear') draft.selected = []
  draft.status = 'ready'
}

// Validate saved tile indices and words against this language before displaying a backup.
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value)
const entries = (value, check) => object(value) && Object.entries(value).every(([k,v]) => check(k,v))
const unique = list => Array.isArray(list) && new Set(list).size === list.length
const position = (n, list) => Number.isInteger(n) && n >= 0 && n < list.length

function validDeck(deck, words) {
  if (deck === undefined) return true
  if (!object(deck) || !Array.isArray(deck.order)) return false
  const { order,total,at,flipped,reverse } = deck
  if (!Number.isInteger(total) || total < 1 || total > order.length ||
      !(position(at,order) || at === order.length)) return false
  const first = order.slice(0,total)
  const retries = order.slice(total)
  return typeof flipped === 'boolean' && typeof reverse === 'boolean' &&
    unique(first) && unique(retries) && first.every(w => typeof w === 'string' && Object.hasOwn(words,w)) &&
    retries.every(w => first.slice(0,at).includes(w))
}

function validDraft(draft, pack, sentence) {
  if (!object(draft) || !sentence) return false
  const { tiles,selected,status,meanings,hint } = draft
  if (!Array.isArray(tiles) || !tiles.every(w => typeof w === 'string' && Object.hasOwn(pack.words,w)) ||
      !unique(selected) || !selected.every(i => position(i,tiles)) ||
      !['ready','miss','solved','shown'].includes(status) ||
      typeof meanings !== 'boolean' || typeof hint !== 'boolean') return false
  const pool = [...tiles]
  for (const word of splitWords(sentence.text)) {
    const index = pool.indexOf(word)
    if (index < 0) return false
    pool.splice(index,1)
  }
  return status !== 'solved' || matches(draft,sentence)
}

export function validStudy(study, lang) {
  if (study === undefined) return true
  const packs = vocabulary[lang]
  if (!object(study) || typeof study.topic !== 'string' || !Object.hasOwn(packs,study.topic)) return false
  return entries(study.topics, (id,topic) => {
    if (!Object.hasOwn(packs,id) || !object(topic)) return false
    const pack = packs[id]
    return position(topic.current,pack.sentences) &&
      unique(topic.completed) && topic.completed.every(i => position(i,pack.sentences)) &&
      validDeck(topic.deck,pack.words) &&
      entries(topic.drafts,(i,d) => String(Number(i)) === i && position(Number(i), pack.sentences) &&
        validDraft(d,pack,pack.sentences[i]))
  }) && entries(study.reviews,(word,item) => Object.values(packs).some(p => Object.hasOwn(p.words,word)) &&
      object(item) && Number.isSafeInteger(item.due) && item.due >= 0 &&
      Number.isSafeInteger(item.level) && item.level >= 0)
}
