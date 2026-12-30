import { describe, expect, it } from 'vitest';
import { cue, songs } from '@/app/learn/songs/music';

describe('sing-along timing', () => {
  for (const song of songs) it(song.title, () => {
    expect(cue(0,song).word).toBe(-1);
    expect(cue(27,song).word).toBe(-1);
    song.lines.forEach(({line,times}, row) => {
      expect(times).toHaveLength(line.split(' ').length);
      times.forEach((t,word) => {
        expect(cue(1.5 + 3*row + t,song)).toEqual({row,word});
      });
    });
  });
});
