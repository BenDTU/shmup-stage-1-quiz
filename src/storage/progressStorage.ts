import type { QuizMode } from '../types';
import { games } from '../data/games';
import { getActiveSpecialEvent, getEventById, todaysSpecialEvent } from '../data/specialEvents';
import { MODE_LABEL } from '../utils/modeStyle';
import { daysBetweenDates } from '../utils/date';
import { SESSION_DATE } from '../utils/sessionDate';
import type { ActiveEventSelection } from './activeEventStorage';
import { readJson, readString, removeItem, writeJson } from './safeStorage';

export const PROGRESS_KEY = 'shmup-quiz-progress';

// Hash of the structure that drives PRNG consumption when a quiz is built:
// game ID, number of song sources, and arrangement count per source.
// Changes whenever games are added/removed/reordered or song sources/arrangements change.
export const DATA_VERSION: number = (() => {
    let hash = 0;
    for (const g of games) {
        const sources = Array.isArray(g.songSource) ? g.songSource : [g.songSource];
        for (const s of sources) {
            const count = 'arrangements' in s ? s.arrangements.length : 0;
            hash = (Math.imul(31, hash) + g.id) | 0;
            hash = (Math.imul(31, hash) + count) | 0;
        }
    }
    return hash >>> 0;
})();

/**
 * Identifies one date-seeded quiz: the daily quiz for `date`, which on a special event's day is
 * that event's quiz. Replaying a past event is just playing the quiz for its date again, so a run
 * played live on the day and a later replay of that day are the same record.
 */
export interface ChallengeId {
    date: string
    eventId?: string
}

export const todaysChallengeId: ChallengeId = { date: SESSION_DATE, eventId: todaysSpecialEvent?.id };

export function replayChallengeId(selection: ActiveEventSelection): ChallengeId {
    return { date: selection.occurrenceDate, eventId: selection.eventId };
}

/** What a run needs to be restored: the quiz it was for (same id, same data version) plus its answers. */
export interface Progress {
    mode: QuizMode
    answers: number[]
}

interface SavedRun extends ChallengeId, Progress {
    dataVersion: number
}

type Obj = Record<string, unknown>;

const isObject = (value: unknown): value is Obj => typeof value === 'object' && value !== null;

function isProgress(value: unknown): value is Progress {
    return isObject(value)
        && typeof value.mode === 'string' && Object.hasOwn(MODE_LABEL, value.mode)
        && Array.isArray(value.answers) && value.answers.every((a) => typeof a === 'number');
}

function isSavedRun(value: unknown): value is SavedRun {
    return isObject(value) && isProgress(value)
        && typeof value.dataVersion === 'number'
        && typeof value.date === 'string'
        && (value.eventId === undefined || typeof value.eventId === 'string');
}

const isSameChallenge = (a: ChallengeId, b: ChallengeId) => a.date === b.date && a.eventId === b.eventId;

// Before runs were stored together, the daily quiz and the (single) event replay each had a key
// of their own. Carry anything still in those over, once, so a deploy doesn't lose a run in progress.
const LEGACY_DAILY_KEY = 'shmup-quiz-daily';
const LEGACY_EVENT_KEY = 'shmup-quiz-event-progress';

function legacyRuns(): SavedRun[] {
    const runs: SavedRun[] = [];
    // The replay entry goes first: it is the one that wins if both describe the same day.
    const event = readJson(LEGACY_EVENT_KEY, isObject);
    if (event && isProgress(event) && typeof event.dataVersion === 'number'
        && typeof event.eventId === 'string' && typeof event.occurrenceDate === 'string') {
        runs.push({ date: event.occurrenceDate, eventId: event.eventId, dataVersion: event.dataVersion, mode: event.mode, answers: event.answers });
    }
    const daily = readJson(LEGACY_DAILY_KEY, isObject);
    if (daily && isProgress(daily) && typeof daily.dataVersion === 'number' && typeof daily.date === 'string') {
        runs.push({ date: daily.date, eventId: getActiveSpecialEvent(daily.date)?.id, dataVersion: daily.dataVersion, mode: daily.mode, answers: daily.answers });
    }
    return runs;
}

function migrateLegacyRuns(runs: SavedRun[]): SavedRun[] {
    if (readString(LEGACY_EVENT_KEY) === null && readString(LEGACY_DAILY_KEY) === null) return runs;
    const migrated = [...runs];
    for (const run of legacyRuns()) {
        if (!migrated.some((r) => isSameChallenge(r, run))) migrated.push(run);
    }
    writeJson(PROGRESS_KEY, migrated);
    removeItem(LEGACY_EVENT_KEY);
    removeItem(LEGACY_DAILY_KEY);
    return migrated;
}

function readRuns(): SavedRun[] {
    const stored = readJson(PROGRESS_KEY, (v): v is unknown[] => Array.isArray(v)) ?? [];
    return migrateLegacyRuns(stored.filter(isSavedRun));
}

function findRun(id: ChallengeId): SavedRun | undefined {
    return readRuns().find((run) => isSameChallenge(run, id));
}

/** The saved run for this quiz, or null if there is none or it was saved against different game data. */
export function getProgress(id: ChallengeId): Progress | null {
    const run = findRun(id);
    return run && run.dataVersion === DATA_VERSION ? run : null;
}

/** Whether a run was saved for this quiz but discarded because the game data has changed since. */
export function hasStaleProgress(id: ChallengeId): boolean {
    const run = findRun(id);
    return !!run && run.dataVersion !== DATA_VERSION;
}

// A run is only worth keeping for as long as its quiz can still be played: today's, or a past
// event day that is still inside that event's replay window.
function isStillPlayable(run: ChallengeId): boolean {
    const daysAgo = daysBetweenDates(run.date, SESSION_DATE);
    if (daysAgo <= 0) return true;
    return run.eventId !== undefined && daysAgo <= (getEventById(run.eventId)?.postEventDays ?? 0);
}

export function saveProgress(id: ChallengeId, progress: Progress): void {
    const kept = readRuns().filter((run) => !isSameChallenge(run, id) && isStillPlayable(run));
    kept.push({ date: id.date, eventId: id.eventId, dataVersion: DATA_VERSION, mode: progress.mode, answers: [...progress.answers] });
    writeJson(PROGRESS_KEY, kept);
}
