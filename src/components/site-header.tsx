import { Link } from '@tanstack/solid-router'
import { Moon, Pause, Play, Sun, Volume2, VolumeX } from 'lucide-solid'
import { Show } from 'solid-js'
import { KeyboardGuide } from './keyboard-guide'
import { Voyage } from './voyage'
import { usePreferences } from './preferences'

export function BookMark() {
  return (
    <svg aria-hidden="true" class="book-logo" viewBox="0 0 48 40" fill="none">
      <path d="M1 12Q11 11 23 20V38Q13 32 1 32Z" fill="#9057FF"/>
      <path d="M47 12Q35 12 25 20V38Q35 32 47 32Z" fill="#2BBAFB"/>
      <path d="M6 6Q17 8 23 17V35Q16 27 6 26Z" fill="#FF6373"/>
      <path d="M42 6Q32 7 25 17V35Q32 27 42 26Z" fill="#41E8B7"/>
      <path d="M12 1Q20 4 23 13V29Q20 21 12 18Z" fill="#FFCA44"/>
      <path d="M36 1Q29 4 25 13V29Q28 21 36 18Z" fill="#C7FA75"/>
    </svg>
  )
}

export function SiteHeader() {
  const prefs = usePreferences()
  const themeLabel = () => prefs.light() ? 'Usar tema escuro' : 'Usar tema claro'
  const motionLabel = () => prefs.moving() ? 'Pausar animações' : 'Ativar animações'
  const soundTitle = () => {
    if (prefs.soundState() === 'unavailable') return 'Áudio indisponível · Desligar sons da mata'
    if (prefs.soundState() !== 'playing') return prefs.soundLabel()
    return prefs.soundLabel() + (prefs.light() ? ' · Amanhecer' : ' · Noite na mata')
  }
  return (
    <header class="site-header">
      <div class="header-inner">
        <Link to="/" class="wordmark" aria-label="Tucanuvem, página inicial"><BookMark />Tucanuvem</Link>
        <div class="preferences">
          <Voyage><BookMark />Tucanuvem</Voyage>
          <KeyboardGuide/>
          <button class="scene-control sound-toggle" type="button" onClick={prefs.toggleSound}
            aria-label={prefs.ready() ? prefs.soundLabel() : 'Alternar sons da mata'}
            title={prefs.ready() ? soundTitle() : undefined} classList={{ playing: prefs.soundState() === 'playing' }}>
            <Volume2 class="sound-on-icon" size={20} aria-hidden="true"/>
            <VolumeX class="sound-off-icon" size={20} aria-hidden="true"/>
          </button>
          <Show when={!prefs.reduced()}>
            <button class="scene-control motion-toggle" type="button" onClick={prefs.toggleMotion}
              aria-label={prefs.ready() ? motionLabel() : 'Alternar animações'} title={prefs.ready() ? motionLabel() : undefined}>
              <Play class="play-icon" size={16} fill="currentColor" />
              <Pause class="pause-icon" size={16} fill="currentColor" />
            </button>
          </Show>
          <button class="scene-control theme-toggle" type="button" aria-label={prefs.ready() ? themeLabel() : 'Alternar tema'}
            title={prefs.ready() ? themeLabel() : undefined} onClick={prefs.toggleTheme}>
            <Sun class="sun-icon" size={21} /><Moon class="moon-icon" size={20}/>
          </button>
        </div>
      </div>
    </header>
  )
}
