import { describe, it, expect } from 'vitest';
import {
    buildQuiz, resolveGame, seriesAtLimit,
    QUIZ_SIZE, SERIES_LIMIT, NOVICE_OPTION_COUNT, INTERMEDIATE_OPTION_COUNT,
} from '../buildQuiz';
import { mulberry32 } from '../random';
import { Series } from '../../types';
import type { GameEntryWithId, QuizMode } from '../../types';

// Synthetic data: the real game list changes constantly and these tests shouldn't care.
function makeGames(): GameEntryWithId[] {
    const games: GameEntryWithId[] = [];
    let id = 1;
    const add = (name: string, extra: Partial<GameEntryWithId> = {}) => {
        games.push({ id, name, songSource: { songName: `${name} theme`, videoId: `vid${id}` }, ...extra });
        id++;
    };
    for (let i = 0; i < 25; i++) add(`Solo ${i}`);
    for (let i = 0; i < 8; i++) add(`Gradius ${i}`, { series: Series.Gradius });
    for (let i = 0; i < 8; i++) add(`Touhou ${i}`, { series: Series.Touhou });
    for (let i = 0; i < 2; i++) add(`Cotton ${i}`, { series: Series.Cotton });
    add('Multi', {
        songSource: [
            { songName: 'Route A', videoId: 'a' },
            { songName: 'Route B', videoId: 'b', startTime: 10, endTime: 50 },
        ],
    });
    add('Arranged', {
        songSource: {
            songName: 'Stage 1',
            arrangements: [
                { source: 'Arcade', videoId: 'arc', startTime: 3 },
                { source: 'NES', videoId: 'nes' },
            ],
        },
    });
    return games;
}

const games = makeGames();
const quotes = Array.from({ length: 30 }, (_, i) => `quote ${i}`);
const build = (mode: QuizMode, seed = 1, event?: Parameters<typeof buildQuiz>[0]['event'], pool = games) =>
    buildQuiz({ games: pool, quotes, mode, random: mulberry32(seed), event });

describe('buildQuiz', () => {
    it('is deterministic for a seed and varies between seeds', () => {
        expect(build('novice', 5)).toEqual(build('novice', 5));
        expect(build('novice', 5).questions.map((q) => q.id)).not.toEqual(build('novice', 6).questions.map((q) => q.id));
    });

    it('asks QUIZ_SIZE distinct games with at most SERIES_LIMIT per series', () => {
        for (let seed = 1; seed <= 50; seed++) {
            const { questions } = build('advanced', seed);
            expect(questions).toHaveLength(QUIZ_SIZE);
            expect(new Set(questions.map((q) => q.id)).size).toBe(QUIZ_SIZE);
            for (const series of Object.values(Series)) {
                expect(questions.filter((q) => q.series === series).length).toBeLessThanOrEqual(SERIES_LIMIT);
            }
        }
    });

    it('asks fewer questions when the pool is smaller than the quiz', () => {
        const { questions, options, questionQuotes } = build('novice', 1, undefined, games.slice(0, 6));
        expect(questions).toHaveLength(6);
        expect(options).toHaveLength(6);
        expect(questionQuotes).toHaveLength(6);
    });

    it('gives each question a distinct quote', () => {
        const { questions, questionQuotes } = build('advanced');
        expect(questionQuotes).toHaveLength(questions.length);
        expect(new Set(questionQuotes).size).toBe(questions.length);
    });

    describe('options', () => {
        it('are empty in advanced mode', () => {
            expect(build('advanced').options).toEqual([]);
        });

        it.each([
            ['novice', NOVICE_OPTION_COUNT],
            ['intermediate', INTERMEDIATE_OPTION_COUNT],
        ] as const)('in %s mode: right count, distinct, include the answer', (mode, count) => {
            for (let seed = 1; seed <= 30; seed++) {
                const { questions, options } = build(mode, seed);
                expect(options).toHaveLength(questions.length);
                questions.forEach((question, i) => {
                    expect(options[i]).toHaveLength(count);
                    expect(new Set(options[i]).size).toBe(count);
                    expect(options[i]).toContain(question.id);
                });
            }
        });

        it('never offer a game that was an earlier question, or a series already at its limit', () => {
            const byId = new Map(games.map((g) => [g.id, g]));
            for (let seed = 1; seed <= 30; seed++) {
                const { questions, options } = build('intermediate', seed);
                questions.forEach((question, i) => {
                    const earlier = questions.slice(0, i);
                    const earlierIds = new Set(earlier.map((q) => q.id));
                    const limited = seriesAtLimit(earlier);
                    for (const optionId of options[i]!.filter((id) => id !== question.id)) {
                        expect(earlierIds.has(optionId)).toBe(false);
                        const series = byId.get(optionId)!.series;
                        expect(series !== undefined && limited.has(series)).toBe(false);
                    }
                });
            }
        });
    });

    describe('special events', () => {
        const touhouEvent = { seriesOverride: Series.Touhou };

        it('seriesOverride restricts questions to that series and lifts the series limit', () => {
            const { questions } = build('advanced', 1, touhouEvent);
            // Only 8 Touhou games exist here, which is more than SERIES_LIMIT.
            expect(questions).toHaveLength(8);
            expect(questions.every((q) => q.series === Series.Touhou)).toBe(true);
        });

        it('seriesOverride keeps wrong-answer options in the series while it has enough games', () => {
            const { questions, options } = build('novice', 1, touhouEvent);
            const touhouIds = new Set(games.filter((g) => g.series === Series.Touhou).map((g) => g.id));
            // Early questions have plenty of unasked Touhou games to draw from…
            expect(options[0]!.every((id) => touhouIds.has(id))).toBe(true);
            // …and all options are always distinct and include the answer, even once the pool
            // runs dry and the full game list is used as a fallback.
            options.forEach((opts, i) => {
                expect(new Set(opts).size).toBe(NOVICE_OPTION_COUNT);
                expect(opts).toContain(questions[i]!.id);
            });
        });

        it('finalSong forces the last question to that game and song', () => {
            const event = { finalSong: { gameName: 'Multi', songName: 'Route B' } };
            for (let seed = 1; seed <= 30; seed++) {
                const { questions } = build('advanced', seed, event);
                expect(questions).toHaveLength(QUIZ_SIZE);
                const last = questions[QUIZ_SIZE - 1]!;
                expect(last.name).toBe('Multi');
                expect(last.songName).toBe('Route B');
                expect(questions.slice(0, -1).some((q) => q.name === 'Multi')).toBe(false);
            }
        });

        it('finalSong that matches no game in the pool is ignored', () => {
            const { questions } = build('advanced', 1, { finalSong: { gameName: 'Nope', songName: 'x' } });
            expect(questions).toHaveLength(QUIZ_SIZE);
        });
    });
});

describe('resolveGame', () => {
    const multi = games.find((g) => g.name === 'Multi')!;
    const arranged = games.find((g) => g.name === 'Arranged')!;

    it('defaults startTime to 0 and carries through endTime', () => {
        const solo = resolveGame(games[0]!, mulberry32(1));
        expect(solo).toMatchObject({ name: 'Solo 0', songName: 'Solo 0 theme', videoId: 'vid1', startTime: 0 });
        expect(solo.endTime).toBeUndefined();
        expect(resolveGame(multi, mulberry32(1), 'Route B')).toMatchObject({ videoId: 'b', startTime: 10, endTime: 50 });
    });

    it('forcedSongName selects that song regardless of the random sequence', () => {
        for (let seed = 1; seed <= 20; seed++) {
            expect(resolveGame(multi, mulberry32(seed), 'Route A').songName).toBe('Route A');
        }
    });

    it('picks an arrangement and reports its source', () => {
        const seen = new Set<string>();
        for (let seed = 1; seed <= 40; seed++) {
            const game = resolveGame(arranged, mulberry32(seed));
            seen.add(game.source!);
            expect(game.songName).toBe('Stage 1');
            expect(game.videoId).toBe(game.source === 'Arcade' ? 'arc' : 'nes');
        }
        expect(seen).toEqual(new Set(['Arcade', 'NES']));
    });
});

describe('seriesAtLimit', () => {
    const q = (series?: Series) => ({ series });

    it('includes series with SERIES_LIMIT or more questions', () => {
        const questions = [q(Series.Gradius), q(Series.Gradius), q(Series.Gradius), q(Series.Cotton), q(), q()];
        expect(seriesAtLimit(questions)).toEqual(new Set([Series.Gradius]));
    });

    it('ignores the exempt series', () => {
        const questions = Array.from({ length: 6 }, () => q(Series.Touhou));
        expect(seriesAtLimit(questions, Series.Touhou).size).toBe(0);
        expect(seriesAtLimit(questions)).toEqual(new Set([Series.Touhou]));
    });
});
