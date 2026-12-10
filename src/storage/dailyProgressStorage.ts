import type { QuizMode } from '../types';
import { games } from '../data/games';
import { formatUtcDate } from '../utils/date';
import { readJson, writeJson } from './safeStorage';
import { MODE_LABEL } from '../utils/modeStyle';

export const STORAGE_KEY = 'shmup-quiz-daily';

let dataVersionMismatch = false;

export function wasProgressInvalidated(): boolean {
    return dataVersionMismatch;
}

// Captured once when the module first loads — fixed for the lifetime of this page session
export const SESSION_DATE: string = new Date().toISOString().slice(0, 10);

export const SESSION_DATE_FORMATTED: string = formatUtcDate(SESSION_DATE);

// Hash of the structure that drives PRNG consumption in resolveGame:
// game ID, number of song sources, and arrangement count per source.
// Changes whenever games are added/removed/reordered or song sources/arrangements change.
// Exported so other progress stores (e.g. eventProgressStorage.ts) invalidate on the same basis.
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

/** The part of a saved run shared by the daily and event-replay stores. */
export interface StoredRun {
    dataVersion: number
    mode: QuizMode
    answers: number[]
}

export function isStoredRun(value: unknown): value is StoredRun {
    if (typeof value !== 'object' || value === null) return false;
    const run = value as Record<string, unknown>;
    return typeof run.dataVersion === 'number'
        && typeof run.mode === 'string' && Object.hasOwn(MODE_LABEL, run.mode)
        && Array.isArray(run.answers) && run.answers.every((a) => typeof a === 'number');
}

export interface DailyProgress extends StoredRun {
    date: string
}

function isDailyProgress(value: unknown): value is DailyProgress {
    return isStoredRun(value) && typeof (value as { date?: unknown }).date === 'string';
}

export function getDailyProgress(): DailyProgress | null {
    const stored = readJson(STORAGE_KEY, isDailyProgress);
    if (!stored || stored.date !== SESSION_DATE) return null;
    if (stored.dataVersion !== DATA_VERSION) {
        dataVersionMismatch = true;
        return null;
    }
    return stored;
}

export function saveDailyProgress(progress: Omit<DailyProgress, 'date' | 'dataVersion'>): void {
    writeJson(STORAGE_KEY, { ...progress, date: SESSION_DATE, dataVersion: DATA_VERSION });
}

// Unlike getDailyProgress(), does not require date to match today — used to recover an
// orphaned entry from a past day (e.g. a special event played live; see eventProgressStorage.ts).
export function peekStoredDailyProgress(): DailyProgress | null {
    const stored = readJson(STORAGE_KEY, isDailyProgress);
    return stored && stored.dataVersion === DATA_VERSION ? stored : null;
}
