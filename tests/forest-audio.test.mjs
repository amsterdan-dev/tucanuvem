import assert from 'node:assert/strict'
import test from 'node:test'
import { setImmediate } from 'node:timers/promises'
import { createForestAudio } from '../src/components/forest-audio.ts'

// Simulate the browser's audio clock and policy without a sound device in CI.
function browser(t) {
  const requests = [], contexts = [], voices = [], states = []
  const policy = { allowed: true }
  class AudioContext {
    currentTime = 20
    state = 'suspended'
    constructor() { contexts.push(this) }
    async resume() {
      if (!policy.allowed) return
      this.state = 'running'
      this.onstatechange?.()
    }
    async suspend() { this.state = 'suspended'; this.onstatechange?.() }
    async close() { this.state = 'closed' }
    async decodeAudioData(bytes) { return bytes }
    createBufferSource() {
      const source = {
        connect(volume) { this.volume = volume; return volume },
        start(time) { this.startTime = time; voices.push(this) },
        stop(time) { this.stopTime = time },
      }
      return source
    }
    createGain() {
      return { connect() {}, gain: {
        cancelScheduledValues() {},
        setValueAtTime(value) { this.value = value },
        linearRampToValueAtTime(value, time) { this.value = value; this.end = time },
      } }
    }
  }
  const window = new EventTarget(), document = new EventTarget()
  const globals = { window, document, AudioContext, Element: class {} }
  Object.assign(globalThis, globals)
  t.mock.method(globalThis, 'fetch', async (url, {signal}) => {
    requests.push({url, signal})
    return {ok: true, arrayBuffer: async () => url}
  })
  const player = createForestAudio(state => states.push(state))
  t.after(() => {
    player.dispose()
    for (const key of Object.keys(globals)) delete globalThis[key]
  })
  return { player, requests, contexts, voices, states, policy, window, document }
}

test('som desligado evita a rede e cancela a decodificação em andamento', async t => {
  const {player, requests, voices, contexts, window} = browser(t)
  player.set(false, true)
  window.dispatchEvent(new Event('click'))
  assert.equal(requests.length, 0)
  assert.equal(contexts.length, 0)
  player.set(true, true)
  player.set(false, true)
  await setImmediate()
  assert.ok(requests[0].signal.aborted)
  assert.equal(voices.length, 0)
  assert.equal(contexts[0].state, 'closed')
})

test('o teclado libera a reprodução bloqueada e a aba oculta pausa a mesma faixa', async t => {
  const {player, states, voices, window, document, policy, contexts} = browser(t)
  policy.allowed = false
  player.set(true, false)
  await setImmediate()
  assert.equal(states.at(-1), 'waiting')
  policy.allowed = true
  window.dispatchEvent(new Event('keydown'))
  assert.equal(states.at(-1), 'playing')
  document.hidden = true
  document.dispatchEvent(new Event('visibilitychange'))
  assert.equal(contexts[0].state, 'suspended')
  document.hidden = false
  document.dispatchEvent(new Event('visibilitychange'))
  assert.equal(states.at(-1), 'playing')
  assert.equal(voices.length, 1)
})

test('as faixas se sobrepõem na troca de tema e a última escolha prevalece', async t => {
  const {player, voices, requests, contexts, states} = browser(t)
  player.set(true, false)
  await setImmediate()
  assert.equal(states.at(-1), 'playing')
  player.set(true, true)
  player.set(true, false)
  await setImmediate()
  assert.ok(requests[1].signal.aborted)
  assert.equal(voices.length, 1)
  player.set(true, true)
  await setImmediate()
  assert.deepEqual(voices.map(v => v.buffer), ['/sons/noite-da-mata.mp3', '/sons/amanhecer.mp3'])
  const [night, day] = voices
  assert.ok(night.loop && day.loop)
  assert.equal(night.volume.gain.value, 0)
  assert.ok(day.volume.gain.value > 0)
  assert.equal(night.stopTime, day.volume.gain.end)
  assert.ok(night.stopTime > day.startTime)
  player.set(false, true)
  assert.equal(contexts[0].state, 'closed')
  assert.equal(states.at(-1), 'off')
})
