import type { Series, Game, GameEntryWithId, QuizMode } from '../types';
import type { SpecialEvent } from '../data/specialEvents';
import { shuffle, type RandomFn } from './random';

export const QUIZ_SIZE = 20;
export const SERIES_LIMIT = 3;
export const NOVICE_OPTION_COUNT = 4;
export const INTERMEDIATE_OPTION_COUNT = 8;

/** The parts of a special event that change how a quiz is built. */
export type QuizEvent = Pick<SpecialEvent, 'seriesOverride' | 'finalSong'>;

export interface BuiltQuiz {
    questions: Game[]
    /** Option game ids per question — multiple choice only, empty in advanced mode. */
    options: number[][]
    /** One quote per question. */
    questionQuotes: string[]
}

/**
 * The series that have already reached SERIES_LIMIT among `questions`, i.e. that can't appear
 * again. `exempt` is a series the limit doesn't apply to (a special event's `seriesOverride`).
 */
export function seriesAtLimit(questions: readonly Pick<Game, 'series'>[], exempt?: Series): Set<Series> {
    const counts = new Map<Series, number>();
    for (const { series } of questions) {
        if (series && series !== exempt) counts.set(series, (counts.get(series) ?? 0) + 1);
    }
    return new Set([...counts].filter(([, count]) => count >= SERIES_LIMIT).map(([series]) => series));
}

export function resolveGame(entry: GameEntryWithId, random: RandomFn, forcedSongName?: string): Game {
    const { name, alias, series, id } = entry;
    const sources = Array.isArray(entry.songSource) ? entry.songSource : [entry.songSource];
    const songEntry = (forcedSongName && sources.find((s) => s.songName === forcedSongName))
        || sources[Math.floor(random() * sources.length)]!;

    if (!('arrangements' in songEntry)) {
        const { songName, videoId, startTime = 0, endTime } = songEntry;
        return { name, alias, series, id, songName, videoId, startTime, endTime };
    }

    const arrangements = songEntry.arrangements;
    const arrangement = arrangements[Math.floor(random() * arrangements.length)]!;
    const { songName } = songEntry;
    const { videoId, startTime = 0, endTime, source } = arrangement;

    return { name, alias, series, id, songName, videoId, startTime, endTime, source };
}

// Picks `count` options for `question`: the correct game plus wrong answers, shuffled. Wrong
// answers skip games already asked and series already at their limit (so an option never gives
// away that a series is "used up"), and prefer the quiz's own pool (e.g. Touhou-only on Cirno
// Day), only falling back to the full game list if that pool runs dry.
function pickOptions(
    question: Game,
    previous: readonly Game[],
    count: number,
    pool: readonly GameEntryWithId[],
    allGames: readonly GameEntryWithId[],
    exemptSeries: Series | undefined,
    random: RandomFn,
): number[] {
    const priorIds = new Set(previous.map((q) => q.id));
    const limited = seriesAtLimit(previous, exemptSeries);
    const eligible = pool.filter(
        (g) => g.id !== question.id && !priorIds.has(g.id) && !(g.series && limited.has(g.series)),
    );
    const incorrectIds = shuffle([...eligible], random).slice(0, count - 1).map((g) => g.id);
    if (incorrectIds.length < count - 1 && pool !== allGames) {
        const used = new Set([...priorIds, ...incorrectIds, question.id]);
        const fallback = shuffle(allGames.filter((g) => !used.has(g.id)), random);
        incorrectIds.push(...fallback.slice(0, count - 1 - incorrectIds.length).map((g) => g.id));
    }
    return shuffle([...incorrectIds, question.id], random);
}

/**
 * Builds a quiz from `random` alone, so the same seed (and game list) always produces the same quiz.
 * The order in which `random` is consumed is part of that contract: changing it changes every
 * daily quiz.
 */
export function buildQuiz(params: {
    games: readonly GameEntryWithId[]
    quotes: readonly string[]
    mode: QuizMode
    random: RandomFn
    event?: QuizEvent
}): BuiltQuiz {
    const { games, quotes, mode, random, event } = params;

    // A special event's seriesOverride restricts the whole quiz to a single series and
    // bypasses the usual per-series limit, both for questions and for wrong-answer options.
    const pool = event?.seriesOverride ? games.filter((g) => g.series === event.seriesOverride) : games;
    const exemptSeries = event?.seriesOverride;

    // A special event's finalSong reserves one game to be resolved separately and appended
    // last, forcing both which game and which of its songs is used.
    const finalSongGame = event?.finalSong
        ? pool.find((g) => g.name === event.finalSong!.gameName)
        : undefined;
    const candidatePool = finalSongGame ? pool.filter((g) => g.id !== finalSongGame.id) : pool;
    const targetSize = finalSongGame ? QUIZ_SIZE - 1 : QUIZ_SIZE;

    const forceFirstGames = candidatePool.filter((g) => g.forceFirst);
    const shuffled = shuffle(candidatePool.filter((g) => !g.forceFirst), random);
    const seriesCounts = new Map<Series, number>();
    const questions: Game[] = [];
    for (const game of [...forceFirstGames, ...shuffled]) {
        if (questions.length >= targetSize) break;
        if (game.series && game.series !== exemptSeries) {
            const count = seriesCounts.get(game.series) ?? 0;
            if (count >= SERIES_LIMIT) continue;
            seriesCounts.set(game.series, count + 1);
        }
        questions.push(resolveGame(game, random));
    }
    if (finalSongGame) {
        questions.push(resolveGame(finalSongGame, random, event!.finalSong!.songName));
    }

    const optionCount = mode === 'novice' ? NOVICE_OPTION_COUNT
        : mode === 'intermediate' ? INTERMEDIATE_OPTION_COUNT
            : 0;
    const options = optionCount === 0
        ? []
        : questions.map((question, i) => pickOptions(question, questions.slice(0, i), optionCount, pool, games, exemptSeries, random));

    return {
        questions,
        options,
        questionQuotes: shuffle([...quotes], random).slice(0, questions.length),
    };
}
