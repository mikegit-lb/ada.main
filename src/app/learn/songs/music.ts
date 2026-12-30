import catalog from './catalog.json';
import type { VoiceGender } from '@/lib/voice-assist';

export const songs = catalog;

export function cue(seconds: number, song: typeof songs[number], voice: VoiceGender | 'karaoke' = 'female') {
  const row = Math.floor((seconds - 1.5) / 3);
  const offset = seconds - 1.5 - row * 3;
  const times = song.lines[row]?.[voice === 'karaoke' ? 'beat' : voice === 'male' ? 'male' : 'times'];
  const word = times?.filter(time => time <= offset + 0.001).length ?? 0;
  return { row, word: word - 1 };
}
