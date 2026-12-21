export type ForestState = 'off' | 'waiting' | 'playing' | 'unavailable'

const tracks = { day: '/sons/amanhecer.mp3', night: '/sons/noite-da-mata.mp3' }
type Track = keyof typeof tracks
type Voice = { track: Track, source: AudioBufferSourceNode, volume: GainNode }

// One player for the whole reader. The audio clock keeps the loop and the
// transition independent of scrolling, route changes and visual animations.
export function createForestAudio(report: (state: ForestState) => void) {
  let context: AudioContext | undefined
  let current: Voice | undefined
  let pending: AbortController | undefined
  let wanted: Track | undefined

  function stop() {
    pending?.abort()
    pending = undefined
    current = undefined
    if (context) {
      context.onstatechange = null
      void context.close().catch(() => {})
      context = undefined
    }
  }

  function status() {
    report(current && context?.state === 'running' ? 'playing' : 'waiting')
  }

  async function switchTrack(audio: AudioContext, track: Track, signal: AbortSignal) {
    try {
      const response = await fetch(tracks[track], { signal })
      if (!response.ok) throw new Error('Áudio indisponível')
      const buffer = await audio.decodeAudioData(await response.arrayBuffer())
      // A decode already in progress cannot be cancelled by aborting fetch.
      if (signal.aborted) return

      const source = audio.createBufferSource()
      const volume = audio.createGain()
      source.buffer = buffer
      source.loop = true
      source.connect(volume).connect(audio.destination)
      const now = audio.currentTime
      const end = now + (current ? 1.5 : .8)
      volume.gain.setValueAtTime(0, now)
      volume.gain.linearRampToValueAtTime(.7, end)
      source.start(now)
      if (current) {
        const gain = current.volume.gain
        const value = gain.value
        gain.cancelScheduledValues(now)
        gain.setValueAtTime(value, now)
        gain.linearRampToValueAtTime(0, end)
        current.source.stop(end)
      }
      current = { track, source, volume }
      pending = undefined
      status()
    } catch {
      if (signal.aborted) return
      stop()
      report('unavailable')
    }
  }

  function resume(event?: Event) {
    if (!context || context.state === 'running' || document.hidden) return
    // If the first gesture is "mute", don't unlock the sound just before it.
    if (event?.target instanceof Element && event.target.closest('.sound-toggle')) return
    void context.resume().catch(() => {}) // Browsers may require another gesture.
  }

  function update() {
    if (!wanted) {
      stop()
      report('off')
      return
    }
    if (document.hidden) {
      void context?.suspend().catch(() => {})
      return
    }
    if (!context) {
      try {
        context = new AudioContext({ latencyHint: 'playback' })
        context.onstatechange = status
      } catch {
        report('unavailable')
        return
      }
    }
    resume()
    status()
    if (current?.track === wanted || pending) return
    pending = new AbortController()
    void switchTrack(context, wanted, pending.signal)
  }

  window.addEventListener('click', resume, true)
  window.addEventListener('keydown', resume, true)
  document.addEventListener('visibilitychange', update)
  return {
    set(enabled: boolean, light: boolean) {
      const track = enabled ? (light ? 'day' : 'night') : undefined
      if (wanted === track) return
      wanted = track
      pending?.abort()
      pending = undefined
      update()
    },
    dispose() {
      window.removeEventListener('click', resume, true)
      window.removeEventListener('keydown', resume, true)
      document.removeEventListener('visibilitychange', update)
      stop()
    },
  }
}
