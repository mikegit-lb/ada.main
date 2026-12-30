import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { workshops } from '@/content/courses/luna-a1-a2/workshops';
import { cue, songs } from '@/app/learn/songs/music';

describe('sing-along timing', () => {
  it('links every workshop in notebook order', () => {
    expect(songs.slice(0, workshops.length).map(s => s.title)).toEqual(workshops.map(w => w.title));
  });
  it('gives each song its own backing track', () => { expect(new Set(songs.map(s => s.beat)).size).toBe(songs.length); });
  songs.forEach((song,index) => it(song.title, () => {
    for (const file of ['Ava'+index, 'Andrew'+index, 'beat'+song.beat]) {
      expect(existsSync('public/audio/songs/'+file+'.mp3')).toBe(true);
    }
    expect(cue(0,song).word).toBe(-1);
    expect(cue(27,song).word).toBe(-1);
    expect(song.lines).toHaveLength(8);
    song.lines.forEach(({line,tr,times,male,beat}, row) => {
      expect(tr).toBeTruthy();
      for (const voice of ['female','male','karaoke'] as const) {
        const offsets = voice === 'karaoke' ? beat : voice === 'female' ? times : male;
        expect(offsets).toHaveLength(line.split(' ').length);
        offsets.forEach((t,word) => {
          expect(cue(1.5 + 3*row + t,song,voice)).toEqual({row,word});
        });
      }
    });
  }));
});
