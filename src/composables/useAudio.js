import {
  antivirusSoundEffects,
  messengerSoundEffect,
  popupSoundEffects
} from '../data/soundEffects'

let audioContext = null
let soundsMuted = false
let lastPopupSound = null

export function isAudioMuted() {
  return soundsMuted
}

export function setAudioMuted(muted) {
  soundsMuted = muted
  if (!audioContext || audioContext.state === 'closed') return

  const audioAction = soundsMuted ? audioContext.suspend() : audioContext.resume()
  audioAction.catch((error) => {
    console.error(soundsMuted ? 'No se pudo silenciar el sonido.' : 'No se pudo activar el sonido.', error)
  })
}

export function initializeMessengerAudio(playOnResume = true, onPlaybackError) {
  const AudioContextConstructor = window.AudioContext || window.webkitAudioContext
  if (!AudioContextConstructor) return
  if (!audioContext || audioContext.state === 'closed') {
    audioContext = new AudioContextConstructor()
  }

  const resumeAudio = soundsMuted ? audioContext.suspend() : audioContext.resume()
  if (!playOnResume) {
    resumeAudio.catch((error) => {
      console.error('No se pudo activar el sonido de Windows Messenger.', error)
    })
    return
  }

  resumeAudio.then(playMessengerSound).catch((error) => {
    console.error('No se pudo reproducir el sonido de Windows Messenger.', error)
    onPlaybackError?.(error)
  })
}

export function playMessengerSound() {
  if (soundsMuted || !audioContext || audioContext.state !== 'running') return

  const now = audioContext.currentTime
  const oscillator = audioContext.createOscillator()
  const volume = audioContext.createGain()
  oscillator.type = messengerSoundEffect.type
  oscillator.frequency.setValueAtTime(messengerSoundEffect.frequencies[0], now)
  oscillator.frequency.setValueAtTime(messengerSoundEffect.frequencies[1], now + messengerSoundEffect.noteInterval)
  volume.gain.setValueAtTime(0.0001, now)
  volume.gain.linearRampToValueAtTime(messengerSoundEffect.gain, now + 0.02)
  volume.gain.setValueAtTime(messengerSoundEffect.gain, now + 0.13)
  volume.gain.exponentialRampToValueAtTime(0.0001, now + 0.34)
  oscillator.connect(volume)
  volume.connect(audioContext.destination)
  oscillator.start(now)
  oscillator.stop(now + messengerSoundEffect.duration)
}

export function playPopupSound() {
  if (soundsMuted || !audioContext || audioContext.state !== 'running') return

  const availableSounds = popupSoundEffects.filter((sound) => sound.name !== lastPopupSound)
  const sound = availableSounds[Math.floor(Math.random() * availableSounds.length)]
  lastPopupSound = sound.name
  const now = audioContext.currentTime
  const oscillator = audioContext.createOscillator()
  const volume = audioContext.createGain()
  oscillator.type = sound.type
  sound.frequencies.forEach((frequency, index) => {
    oscillator.frequency.setValueAtTime(frequency, now + index * sound.noteInterval)
  })
  volume.gain.setValueAtTime(0.0001, now)
  volume.gain.linearRampToValueAtTime(sound.gain, now + 0.006)
  volume.gain.setValueAtTime(sound.gain, now + sound.duration * 0.55)
  volume.gain.exponentialRampToValueAtTime(0.0001, now + sound.duration)
  oscillator.connect(volume)
  volume.connect(audioContext.destination)
  oscillator.start(now)
  oscillator.stop(now + sound.duration + 0.01)
}

export function playAntivirusSound() {
  if (soundsMuted || !audioContext || audioContext.state !== 'running') return

  const availableSounds = antivirusSoundEffects.filter((sound) => sound.name !== lastPopupSound)
  const sound = availableSounds[Math.floor(Math.random() * availableSounds.length)]
  lastPopupSound = sound.name
  const now = audioContext.currentTime
  const volume = audioContext.createGain()
  const oscillator = audioContext.createOscillator()
  oscillator.type = sound.type
  sound.frequencies.forEach((frequency, index) => {
    oscillator.frequency.setValueAtTime(frequency, now + index * sound.interval)
  })
  volume.gain.setValueAtTime(0.0001, now)
  volume.gain.linearRampToValueAtTime(0.045, now + 0.025)
  volume.gain.setValueAtTime(0.045, now + sound.duration * 0.6)
  volume.gain.exponentialRampToValueAtTime(0.0001, now + sound.duration)
  oscillator.connect(volume)
  volume.connect(audioContext.destination)
  oscillator.start(now)
  oscillator.stop(now + sound.duration + 0.01)
}

export function closeAudio() {
  if (audioContext && audioContext.state !== 'closed') {
    audioContext.close().catch((error) => {
      console.error('No se pudo cerrar el audio de Windows Messenger.', error)
    })
  }
  audioContext = null
}

export function useAudio() {
  return {
    closeAudio,
    initializeMessengerAudio,
    isAudioMuted,
    playAntivirusSound,
    playMessengerSound,
    playPopupSound,
    setAudioMuted
  }
}