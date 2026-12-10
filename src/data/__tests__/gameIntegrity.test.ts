import { describe, it, expect } from 'vitest';
import { gameEntries } from '../games';
import { Series } from '../../types';
import type { GameEntry, SongEntry } from '../../types';

// Offline checks on the shape of the game data (no network needed). The YouTube availability
// checks live in games.test.ts.

function songsOf(game: GameEntry): SongEntry[] {
    return Array.isArray(game.songSource) ? game.songSource : [game.songSource];
}

interface VideoUse {
    game: string
    label: string
    videoId: string
    startTime?: number
    endTime?: number
}

// Every video reference in the data, including entries still waiting on a video (they have none).
function videoUses(): VideoUse[] {
    return gameEntries.flatMap((game) => songsOf(game).flatMap((song): VideoUse[] => {
        if ('arrangements' in song) {
            return song.arrangements.flatMap((a) => (a.videoId
                ? [{ game: game.name, label: `${song.songName} (${a.source})`, videoId: a.videoId, startTime: a.startTime, endTime: a.endTime }]
                : []));
        }
        return song.videoId
            ? [{ game: game.name, label: song.songName, videoId: song.videoId, startTime: song.startTime, endTime: song.endTime }]
            : [];
    }));
}

// Videos that two *different* games share without either one setting a startTime — almost always
// a copy-paste error, since a genuinely shared video (e.g. a multi-game compilation) needs
// startTimes to tell the tracks apart. Known cases still to be investigated are listed here; the
// test below fails if one of them stops being a duplicate, so this list can't go stale.
const KNOWN_SUSPECT_SHARED_VIDEOS = new Set(['9NpFVWZQYXk']); // Acrobat Mission / Air Buster (Arcade)

describe('Game data integrity', () => {
    it('game names are unique', () => {
        const names = gameEntries.map((g) => g.name);
        const dupes = names.filter((n, i) => names.indexOf(n) !== i);
        expect(dupes).toEqual([]);
    });

    it('endTime is after startTime', () => {
        const bad = videoUses()
            .filter((u) => u.endTime !== undefined && u.endTime <= (u.startTime ?? 0))
            .map((u) => `${u.game} — ${u.label}: ${u.startTime ?? 0}s → ${u.endTime}s`);
        expect(bad).toEqual([]);
    });

    it('arrangement sources are unique within a song', () => {
        const bad = gameEntries.flatMap((game) => songsOf(game).flatMap((song) => {
            if (!('arrangements' in song)) return [];
            const sources = song.arrangements.map((a) => a.source);
            return sources.filter((s, i) => sources.indexOf(s) !== i).map((s) => `${game.name} — ${song.songName}: "${s}"`);
        }));
        expect(bad).toEqual([]);
    });

    it('a video shared between different games distinguishes them with startTimes', () => {
        const byVideo = new Map<string, VideoUse[]>();
        for (const use of videoUses()) byVideo.set(use.videoId, [...(byVideo.get(use.videoId) ?? []), use]);

        const suspect = new Set<string>();
        for (const [videoId, uses] of byVideo) {
            const games = new Set(uses.map((u) => u.game));
            if (games.size > 1 && uses.some((u) => u.startTime === undefined)) suspect.add(videoId);
        }

        const unexpected = [...suspect].filter((id) => !KNOWN_SUSPECT_SHARED_VIDEOS.has(id));
        expect(unexpected, `Unexpected shared videos: ${unexpected.join(', ')}`).toEqual([]);
        const stale = [...KNOWN_SUSPECT_SHARED_VIDEOS].filter((id) => !suspect.has(id));
        expect(stale, `No longer shared — remove from KNOWN_SUSPECT_SHARED_VIDEOS: ${stale.join(', ')}`).toEqual([]);
    });

    it('every Series is used by at least one game', () => {
        const used = new Set(gameEntries.map((g) => g.series));
        const unused = Object.values(Series).filter((s) => !used.has(s));
        expect(unused).toEqual([]);
    });
});
