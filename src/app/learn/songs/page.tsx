'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { cue, songs } from './music';
import s from './songs.module.css';

export default function Songs() {
  const [index, select] = useState(0);
  return <main className={s.page}>
    <div className={s.wrap}>
      <Link href="/explore">← All activities · Tüm etkinlikler</Link>
      <h1>Sing along <span>Birlikte söyle</span></h1>
      <nav aria-label="Choose a song">
        {songs.map((item,i) => <button key={item.id} aria-pressed={index===i} onClick={()=>select(i)}>
          <b aria-hidden>{item.icon}</b><span>{item.title}<small>{item.label}</small></span>
        </button>)}
      </nav>
      <Player key={index} song={songs[index]} />
    </div>
  </main>;
}

function Player({song}: {song: typeof songs[number]}) {
  const player = useRef<HTMLAudioElement>(null);
  const [guide, setGuide] = useState(true);
  const [slow, setSlow] = useState(false);
  const [turkish, translate] = useState(false);
  const [time, tick] = useState(0);
  const [error, fail] = useState(false);
  const {row, word} = cue(time, song);
  const src = (voice: boolean) => '/songs/'+song.id+(voice ? '-guide' : '-music')+'.mp3';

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
      <strong>A1 · {song.topic}</strong>
      <audio ref={player} controls preload="metadata" aria-label={song.title} src={src(true)}
        onPlaying={()=>fail(false)} onError={()=>fail(true)}
        onTimeUpdate={e=>tick(e.currentTarget.currentTime)}
        onSeeked={e=>tick(e.currentTarget.currentTime)} />
      <div className={s.options}>
        <button aria-pressed={guide} onClick={switchTrack}>{guide ? 'Guide · Sesli' : 'Karaoke'}</button>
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

