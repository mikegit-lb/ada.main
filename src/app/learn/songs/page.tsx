'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { cue, songs } from './music';
import { useStudentPreferences } from '@/components/student/StudentPreferencesContext';
import { VOICE_MAP } from '@/lib/voice-assist';
import s from './songs.module.css';

export default function Songs() {
  const [index, select] = useState(0);
  const { voice, toggleVoice } = useStudentPreferences();
  useEffect(() => {
    function readSong() {
      const id = Number(window.location.hash.slice(1)) - 1;
      select(Number.isInteger(id) && songs[id] ? id : 0);
    }
    readSong();
    window.addEventListener('hashchange', readSong);
    return () => window.removeEventListener('hashchange', readSong);
  }, []);
  function choose(next: number) {
    window.history.replaceState(null, '', '#' + (next + 1));
    select(next);
  }
  return <main className={s.page}>
    <div className={s.wrap}>
      <Link href="/explore">← My course · Kursum</Link>
      <h1>Sing along <span>Birlikte söyle</span></h1>
      <nav aria-label="Choose a song">
        <button aria-label="Previous song" onClick={()=>choose((index+songs.length-1)%songs.length)}>←</button>
        <select aria-label="Choose a song" value={index} onChange={event=>choose(Number(event.target.value))}>
          {songs.map((song,i)=><option key={song.title} value={i}>{i+1}. {song.title}</option>)}
        </select>
        <button aria-label="Next song" onClick={()=>choose((index+1)%songs.length)}>→</button>
      </nav>
      <div className={s.meta}>
        <strong>{index < songs.length-2 ? 'A1 · '+(index+1)+' / '+(songs.length-2) : 'Bonus · Ek şarkı'}</strong>
        <button onClick={toggleVoice} aria-label="Change voice · Sesi değiştir">♫ {voice === 'female' ? 'Ava' : 'Andrew'} ⇄</button>
      </div>
      <Player key={index+voice} index={index} />
    </div>
  </main>;
}

function Player({index}: {index: number}) {
  const {voice} = useStudentPreferences();
  const song = songs[index]!;
  const actor = VOICE_MAP[voice].split('-')[2]!.replace('Neural', '');
  const player = useRef<HTMLAudioElement>(null);
  const [guide, setGuide] = useState(false);
  const [slow, setSlow] = useState(false);
  const [turkish, translate] = useState(false);
  const [time, tick] = useState(0);
  const [error, fail] = useState(false);
  const {row, word} = cue(time, song, guide ? voice : 'karaoke');
  const src = (voice: boolean) => '/audio/songs/'+(voice ? actor+index : 'beat'+song.beat)+'.mp3?v=4';

  useEffect(() => {
    const audio = player.current!;
    const timer = window.setInterval(() => {
      if (!audio.paused) tick(audio.currentTime);
    }, 40);
    return () => window.clearInterval(timer);
  }, []);

  function play(audio: HTMLAudioElement) {
    audio.play().catch(e => { if (e.name !== 'AbortError') fail(true); });
  }
  function switchTrack() {
    const audio = player.current!;
    const resume = !audio.paused;
    const position = audio.currentTime;
    audio.src = src(!guide);
    audio.currentTime = position;
    audio.defaultPlaybackRate = audio.playbackRate = slow ? 0.75 : 1;
    setGuide(!guide);
    if (resume) play(audio);
  }

  return <section className={s.card} aria-label={song.title}>
    <header>
      <strong>{song.title}</strong>
      <audio ref={player} controls preload="metadata" aria-label={song.title} src={src(false)}
        onPlaying={()=>fail(false)} onError={()=>fail(true)}
        onTimeUpdate={e=>tick(e.currentTarget.currentTime)}
        onSeeked={e=>tick(e.currentTarget.currentTime)} />
      <div className={s.options}>
        <button aria-pressed={!guide} onClick={()=>guide && switchTrack()}>Karaoke</button>
        <button aria-pressed={guide} onClick={()=>!guide && switchTrack()}>Read aloud · Sesli oku</button>
        <button aria-pressed={slow} onClick={()=>{
          player.current!.defaultPlaybackRate = player.current!.playbackRate = slow ? 1 : 0.75;
          setSlow(!slow);
        }}>0.75× · Yavaş</button>
        <button aria-pressed={turkish} onClick={()=>translate(!turkish)}>Türkçe</button>
      </div>
      {error && <p role="alert">Audio unavailable · Ses yüklenemedi <button onClick={()=>player.current?.load()}>Retry · Tekrar dene</button></p>}
    </header>
    <p>Tap a line to sing from there. <span lang="tr">Başlamak için bir satıra dokun.</span></p>
    <div className={s.lyrics}>
      {song.lines.map(({line,tr},i)=><button key={i} aria-current={i===row ? 'true' : undefined}
        onClick={()=>{
          const audio = player.current!;
          audio.currentTime = 1.5+i*3-0.12;
          play(audio);
        }}>
        <span aria-hidden>{i===row ? '♫' : i+1}</span>
        <div>{line.split(' ').map((text,k)=><span key={k}><em className={i===row && k===word ? s.active : ''}>{text}</em>{' '}</span>)}
          {turkish && <small lang="tr">{tr}</small>}</div>
      </button>)}
    </div>
  </section>;
}

