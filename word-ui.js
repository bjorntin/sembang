import { scenes } from './study.js'
import { flag, icon } from './icons.js'
import { vocabulary } from './vocabulary.js'
import { correction, dueWords, nextSentence, splitWords, wordContext } from './drills.js'

const soundButton = (line, slow = false) => `<button class="audio ${slow ? 'slow' : 'circle'}"
  data-drill="sound" data-text="${line}" data-speed="${slow ? 0.75 : 1}"
  aria-label="Play ${line}${slow ? ' slowly' : ''}">${slow ? '0.75×' : icon('audio',20)}</button>`

const language = lang => lang === 'ms' ? 'Malay' : 'Indonesian'
const useWord = word => `<button class="text use-word" data-drill="use" data-text="${word}"
  aria-label="Use ${word} in a sentence">Use it ${icon('next',16)}</button>`

function heading(id, lang, title, step, total) {
  return `<div class="round-head"><a class="circle" href="#words" aria-label="Back to words">${icon('back')}</a>
    <strong>${scenes[id].title}</strong><span>${flag(lang)}</span></div>
    <div class="track"><progress aria-label="Progress" value="${step}" max="${total}"></progress></div>
    <div class="row phase"><h1>${title}</h1><b>${step} / ${total}</b></div>`
}

export function wordsHome(track, lang) {
  const { study, topic, pack, id, deck, draft } = wordContext(track,lang)
  const words = Object.keys(pack.words)
  const due = dueWords(study, pack)
  const continuing = deck && deck.at < deck.order.length
  const started = draft && draft.status !== 'solved'
  const options = Object.values(scenes).map(scene => {
    const ready = dueWords(study,vocabulary[lang][scene.id]).length
    return `<option value="${scene.id}" ${id === scene.id ? 'selected' : ''}>${scene.title}${ready ? ' · ' + ready + ' due' : ''}</option>`
  })
  return `<h1>Words &amp; sentences</h1>
    <p>Learn the words, then put them together.</p>
    <section class="panel vocabulary">
      <label for="topic" class="kicker">Topic</label>
      <div class="topic-pick"><span class="tile color-${scenes[id].number % 5}">${icon(id,25)}</span>
      <select id="topic">${options.join('')}</select></div>
      <div class="row pack-count"><span>${words.length} words</span>
        <span>${topic.completed.length} of ${pack.sentences.length} sentences built</span></div>
      <button class="primary" data-drill="cards">${icon('cards',21)} ${continuing ? 'Resume flashcards' : 'Practise words'}</button>
      <button class="secondary" data-drill="sentences">${icon('tiles',21)} ${started ? 'Resume sentence' :
        nextSentence(topic,pack) < 0 ? 'Practise sentences again' : 'Build sentences'}</button>
      ${due.length && !continuing ? `<button class="text due" data-drill="due">${icon('repeat',18)} Review ${due.length} due ${due.length === 1 ? 'word' : 'words'}</button>` : ''}
    </section>
    <div class="row section-title"><h2>Word list</h2><span class="fine">${language(lang)}</span></div>
    <div class="wordlist">${words.map(word => `<div class="list-item">
      ${soundButton(word)}<span class="stretch"><b lang="${lang}">${word}</b><small>${pack.words[word]}</small></span>
      ${useWord(word)}</div>`).join('')}</div>`
}

export function flash(track, lang) {
  const { pack, id, deck } = wordContext(track,lang)
  const { order, at, total, flipped, reverse } = deck
  if (at === order.length) {
    const missed = order.slice(total)
    return `<div class="result">
      <a class="plain" href="#words">${icon('back',18)} Words</a>
      <div class="badge">${icon('check',36)}</div>
      <h1>Word round complete</h1>
      <p>You recalled ${total - missed.length} of ${total} on your first try.</p>
      ${missed.length ? `<div class="challenge"><h2>Keep practising</h2>
        ${missed.map(w => `<div class="list-item">${soundButton(w)}<span class="stretch"><b lang="${lang}">${w}</b><small>${pack.words[w]}</small></span>
        ${useWord(w)}</div>`).join('')}</div>` : ''}
      <div class="choices"><button class="primary" data-drill="sentences">Build sentences ${icon('arrow')}</button>
      <button class="secondary" data-drill="cards">Practise words again</button></div></div>`
  }
  const word = order[at]
  const gloss = pack.words[word]
  const retry = at >= total
  return `${heading(id,lang,retry ? 'Try again' : 'Flashcards',retry ? at-total+1 : at+1,retry ? order.length-total : total)}
    <section class="panel flashcard">
      <div class="row"><span class="kicker">${reverse ? 'What does this mean?' : 'Say in ' + language(lang)}</span>
      <button class="circle" data-drill="reverse" aria-label="Reverse flashcard direction">${icon('swap')}</button></div>
      <h2 lang="${reverse ? lang : 'en'}">${reverse ? word : gloss}</h2>
      ${reverse ? soundButton(word) : ''}
      ${flipped ? `<div class="translation"><strong lang="${reverse ? 'en' : lang}">${reverse ? gloss : word}</strong>
        ${reverse ? '' : soundButton(word)}</div>` : '<p>Try it aloud from memory.</p>'}
    </section>
    <div class="round-actions">${flipped ?
      `<b>Did you remember?</b><div class="ratings">
      <button class="secondary" data-drill="again">${icon('repeat',18)} Again</button>
      <button class="primary" data-drill="known">${icon('check',19)} Got it</button></div>
      <button class="text" data-drill="use" data-text="${word}">Use in a sentence ${icon('next',16)}</button>` :
      '<button class="primary" data-drill="flip">Show answer</button>'}</div>`
}

export function builder(track,lang) {
  const { pack, id, topic, sentence, draft } = wordContext(track,lang)
  const { tiles, selected, status, hint, meanings } = draft
  const finished = status === 'solved' || status === 'shown'
  const choices = [sentence.text, ...(sentence.also || [])]
  const typed = selected.map(i => tiles[i]).join(' ')
  const match = choices.find(s => splitWords(s).join(' ') === typed)
  const full = nextSentence(topic,pack) < 0
  const tile = (word, i, used) => {
    const disabled = !used && selected.includes(i)
    return `<button class="token" data-drill="${used ? 'remove' : 'add'}" data-index="${i}"
      aria-label="${used ? 'Remove' : 'Add'} ${word}" ${disabled ? 'disabled' : ''}>
      <span lang="${lang}">${word}</span>${meanings && !used ? `<small>${pack.words[word]}</small>` : ''}</button>`
  }
  const help = `<div class="tip">${icon('tip',20)}<span>${sentence.tip}</span></div>`
  const result = `<section class="speech reply"><div class="row"><span class="kicker">
    ${status === 'solved' ? 'You got it' : 'One way to say it'}</span>
    <div class="tools">${soundButton(sentence.text,true)}${soundButton(sentence.text)}</div></div>
    <div class="line" lang="${lang}">${match || sentence.text}</div>
    ${match && match !== sentence.text ? `<p>Listen to another word order</p><b lang="${lang}">${sentence.text}</b>` : '<p>Listen, then say it aloud.</p>'}
    </section>${help}
    <div class="choices">
      ${status === 'solved' ? `<button class="primary" data-drill="next">${full ? 'Finish topic' : 'Next sentence'} ${icon('arrow')}</button>` : ''}
      <button class="${status === 'solved' ? 'secondary' : 'primary'}" data-drill="retry">Try again ${icon('repeat',18)}</button>
    </div>`
  return `${heading(id,lang,'Build a sentence',topic.current+1,pack.sentences.length)}
    <div class="prompt"><div class="kicker">Say in ${language(lang)}</div><h2>${sentence.en}</h2></div>
    ${finished ? result : `
      <div class="answer-area" aria-label="Your sentence">
        <div class="tiles placed">${selected.map(i => tile(tiles[i],i,true)).join('') ||
        '<span class="fine">Tap words below to build your answer.</span>'}</div>
        <div class="row"><span class="fine">${selected.length ? 'Tap a word to remove it.' : ''}</span>
        <button class="text" data-drill="clear" ${!selected.length ? 'disabled' : ''}>Clear</button></div>
      </div>
      ${status === 'miss' ? `<p class="correction" role="status">${correction(draft,sentence)}</p>` : ''}
      ${hint || status === 'miss' ? help : ''}
      <div class="row bank-title"><b>Word bank</b><button class="text" data-drill="meanings" aria-pressed="${meanings}">
        ${meanings ? 'Hide meanings' : 'Show meanings'}</button></div>
      <div class="tiles bank">${tiles.map((word,i) => tile(word,i,false)).join('')}</div>
      <button class="primary" data-drill="check" ${!selected.length || status === 'miss' ? 'disabled' : ''}>Check sentence</button>
      <div class="row builder-help"><button class="text" data-drill="hint" ${status === 'miss' ? 'hidden' : ''}>${icon('tip',18)} ${hint ? 'Hide hint' : 'Hint'}</button>
        <button class="text" data-drill="show">Show answer</button></div>`}`
}
