const player = new Audio()
const banks = {}
let currentButton, request = 0, recorder, recordingUrl, timeLimit, permission = 0, waiting = false
let messageTimer

export function notify(message) {
  const el = document.querySelector('#notice')
  el.textContent = message
  clearTimeout(messageTimer)
  messageTimer = setTimeout(() => { el.textContent = '' }, 3600)
}

export function loadBank(lang) {
  banks[lang] ??= fetch('./audio/' + lang + '.json').then(response => {
    if (!response.ok) throw new Error('Audio unavailable')
    return response.json()
  }).catch(() => {
    delete banks[lang]
    return null
  })
  return banks[lang]
}

function resetButton() {
  currentButton?.classList.remove('playing')
  currentButton = null
}
player.onended = resetButton

export function silence() {
  request++
  player.pause()
  player.removeAttribute('src')
  player.load()
  resetButton()
}

export async function listen(button, lang, key, speed = 1) {
  if (recorder || waiting) {
    notify('Finish recording first.')
    return
  }
  const same = currentButton === button && !player.paused
  silence()
  if (same) return
  const token = request
  currentButton = button
  button?.classList.add('playing')
  let src = recordingUrl
  if (key) {
    const bank = await loadBank(lang)
    if (token !== request) return
    src = bank?.[key] && 'data:audio/mpeg;base64,' + bank[key]
  }
  if (!src) {
    resetButton()
    notify('Couldn’t load the audio. Reconnect and tap to retry.')
    return
  }
  try {
    player.src = src
    player.playbackRate = speed
    await player.play()
    return token === request
  } catch {
    if (token !== request) return
    resetButton()
    notify('Tap the speaker to play the line.')
  }
}

export function clearRecording() {
  permission++
  waiting = false
  clearTimeout(timeLimit)
  if (recorder) {
    recorder.onstop = null
    if (recorder.state !== 'inactive') recorder.stop()
    recorder.stream.getTracks().forEach(track => track.stop())
    recorder = null
  }
  if (recordingUrl) URL.revokeObjectURL(recordingUrl)
  recordingUrl = null
}

export function micState() {
  return { supported: !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder),
    recording: !!recorder, waiting, recorded: !!recordingUrl }
}

export function downloadRecording(name) {
  if (!recordingUrl) return
  const link = document.createElement('a')
  link.href = recordingUrl
  link.download = name + '.' + recordingExtension
  link.click()
}

let recordingExtension

export async function record(update) {
  silence()
  if (recorder) {
    if (recorder.state === 'recording') recorder.stop()
    return
  }
  if (waiting) return
  clearRecording()
  const token = permission
  waiting = true
  update()
  let stream
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    if (token !== permission) {
      stream.getTracks().forEach(track => track.stop())
      return
    }
    waiting = false
    recorder = new MediaRecorder(stream)
    const chunks = []
    recorder.ondataavailable = event => { if (event.data.size) chunks.push(event.data) }
    recorder.onstop = () => {
      stream.getTracks().forEach(track => track.stop())
      if (token !== permission) return
      clearTimeout(timeLimit)
      if (chunks.length) {
        const type = recorder.mimeType || chunks[0].type
        recordingExtension = type.includes('mp4') ? 'm4a' : type.includes('ogg') ? 'ogg' : 'webm'
        recordingUrl = URL.createObjectURL(new Blob(chunks, { type }))
      } else notify('No sound captured. Try a longer reply.')
      recorder = null
      update()
    }
    recorder.onerror = () => {
      if (token === permission) {
        clearRecording()
        update()
        notify('Recording stopped. You can still practise aloud.')
      }
    }
    recorder.start()
    timeLimit = setTimeout(() => { if (recorder?.state === 'recording') recorder.stop() }, 30000)
    update()
  } catch {
    stream?.getTracks().forEach(track => track.stop())
    if (token !== permission) return
    clearRecording()
    update()
    notify('Microphone unavailable. Say your reply aloud and continue.')
  }
}
