import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

class MemoryStorage {
    private data = new Map<string, string>();
    getItem(key: string) { return this.data.get(key) ?? null; }
    setItem(key: string, value: string) { this.data.set(key, String(value)); }
    removeItem(key: string) { this.data.delete(key); }
    clear() { this.data.clear(); }
}
const storage = new MemoryStorage();

async function loadAt(date: string) {
    vi.resetModules();
    vi.setSystemTime(new Date(`${date}T12:00:00Z`));
    return import('../progressStorage');
}

const TODAY = '2026-03-01';
const CIRNO_DAY = '2026-09-09';
const run = { mode: 'novice' as const, answers: [1, 2, 3] };

beforeEach(() => {
    storage.clear();
    vi.stubGlobal('localStorage', storage);
    vi.useFakeTimers();
});
afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
});

describe('progress storage', () => {
    it('round-trips a run, copying the answers', async () => {
        const store = await loadAt(TODAY);
        const answers = [4, 5];
        store.saveProgress(store.todaysChallengeId, { mode: 'advanced', answers });
        answers.push(6);
        expect(store.getProgress(store.todaysChallengeId)).toMatchObject({ mode: 'advanced', answers: [4, 5] });
    });

    it('keeps different dates and events apart, and overwrites the same one', async () => {
        const store = await loadAt(CIRNO_DAY);
        const plain = { date: CIRNO_DAY };
        const cirno = { date: CIRNO_DAY, eventId: 'cirno-day' };
        store.saveProgress(plain, { mode: 'novice', answers: [1] });
        store.saveProgress(cirno, { mode: 'advanced', answers: [2] });
        expect(store.getProgress(plain)?.answers).toEqual([1]);
        expect(store.getProgress(cirno)?.answers).toEqual([2]);
        store.saveProgress(cirno, { mode: 'advanced', answers: [2, 3] });
        expect(store.getProgress(cirno)?.answers).toEqual([2, 3]);
        expect(store.getProgress(plain)?.answers).toEqual([1]);
        expect(store.getProgress({ date: '2026-09-08' })).toBeNull();
    });

    it("today's id carries today's event, so a live run and a later replay share one record", async () => {
        const live = await loadAt(CIRNO_DAY);
        expect(live.todaysChallengeId).toEqual({ date: CIRNO_DAY, eventId: 'cirno-day' });
        live.saveProgress(live.todaysChallengeId, run);

        const later = await loadAt('2026-09-12');
        const replay = later.replayChallengeId({ eventId: 'cirno-day', occurrenceDate: CIRNO_DAY });
        expect(later.getProgress(replay)?.answers).toEqual(run.answers);
    });

    it('treats a run from different game data as stale: not returned, but reported', async () => {
        const store = await loadAt(TODAY);
        store.saveProgress(store.todaysChallengeId, run);
        expect(store.hasStaleProgress(store.todaysChallengeId)).toBe(false);

        const raw = JSON.parse(storage.getItem(store.PROGRESS_KEY)!) as { dataVersion: number }[];
        raw[0]!.dataVersion += 1;
        storage.setItem(store.PROGRESS_KEY, JSON.stringify(raw));

        expect(store.getProgress(store.todaysChallengeId)).toBeNull();
        expect(store.hasStaleProgress(store.todaysChallengeId)).toBe(true);
        expect(store.hasStaleProgress({ date: '2026-01-01' })).toBe(false);
    });

    it('drops invalid entries one by one rather than losing everything', async () => {
        const store = await loadAt(TODAY);
        store.saveProgress(store.todaysChallengeId, run);
        const good = JSON.parse(storage.getItem(store.PROGRESS_KEY)!) as unknown[];
        storage.setItem(store.PROGRESS_KEY, JSON.stringify([null, 'x', { date: TODAY }, ...good]));
        expect(store.getProgress(store.todaysChallengeId)?.answers).toEqual(run.answers);
    });

    describe('cleanup on save', () => {
        it("forgets past days' plain daily runs, and event days once their replay window closes", async () => {
            const early = await loadAt(CIRNO_DAY);
            early.saveProgress({ date: CIRNO_DAY, eventId: 'cirno-day' }, run);
            early.saveProgress({ date: '2026-09-08' }, run);

            // Inside the 7-day replay window: the event run stays, the plain past day goes.
            const inWindow = await loadAt('2026-09-15');
            inWindow.saveProgress(inWindow.todaysChallengeId, run);
            expect(inWindow.getProgress({ date: CIRNO_DAY, eventId: 'cirno-day' })).not.toBeNull();
            expect(inWindow.getProgress({ date: '2026-09-08' })).toBeNull();

            // Past the window: gone too.
            const after = await loadAt('2026-09-17');
            after.saveProgress(after.todaysChallengeId, run);
            expect(after.getProgress({ date: CIRNO_DAY, eventId: 'cirno-day' })).toBeNull();
            expect(after.getProgress(after.todaysChallengeId)).not.toBeNull();
        });
    });

    describe('legacy storage', () => {
        const legacyDaily = (date: string, extra: object = {}) => JSON.stringify({ date, dataVersion: 0, mode: 'novice', answers: [7], ...extra });

        // The legacy entries were written against whatever data version was current then; mirror it.
        async function loadWithCurrentVersion(date: string) {
            const store = await loadAt(date);
            return { store, version: store.DATA_VERSION };
        }

        it("moves a legacy daily run over under today's id, then removes the old key", async () => {
            const { store, version } = await loadWithCurrentVersion(TODAY);
            storage.setItem('shmup-quiz-daily', legacyDaily(TODAY, { dataVersion: version, answers: [7, 8] }));
            expect(store.getProgress(store.todaysChallengeId)).toMatchObject({ mode: 'novice', answers: [7, 8] });
            expect(storage.getItem('shmup-quiz-daily')).toBeNull();
            expect(storage.getItem(store.PROGRESS_KEY)).not.toBeNull();
        });

        it("files a legacy daily run from an event's day under that event", async () => {
            const { store, version } = await loadWithCurrentVersion('2026-09-12');
            storage.setItem('shmup-quiz-daily', legacyDaily(CIRNO_DAY, { dataVersion: version }));
            expect(store.getProgress({ date: CIRNO_DAY, eventId: 'cirno-day' })?.answers).toEqual([7]);
        });

        it('moves a legacy event replay run over, and prefers it to a daily run for the same day', async () => {
            const { store, version } = await loadWithCurrentVersion('2026-09-12');
            storage.setItem('shmup-quiz-event-progress', JSON.stringify({
                eventId: 'cirno-day', occurrenceDate: CIRNO_DAY, dataVersion: version, mode: 'advanced', answers: [1, 2, 3, 4],
            }));
            storage.setItem('shmup-quiz-daily', legacyDaily(CIRNO_DAY, { dataVersion: version, answers: [9] }));
            expect(store.getProgress({ date: CIRNO_DAY, eventId: 'cirno-day' })).toMatchObject({ mode: 'advanced', answers: [1, 2, 3, 4] });
            expect(storage.getItem('shmup-quiz-event-progress')).toBeNull();
            expect(storage.getItem('shmup-quiz-daily')).toBeNull();
        });

        it('keeps a legacy run from older data as stale, and ignores junk', async () => {
            const { store, version } = await loadWithCurrentVersion(TODAY);
            storage.setItem('shmup-quiz-daily', legacyDaily(TODAY, { dataVersion: version + 1 }));
            expect(store.getProgress(store.todaysChallengeId)).toBeNull();
            expect(store.hasStaleProgress(store.todaysChallengeId)).toBe(true);

            storage.setItem('shmup-quiz-event-progress', '{nope');
            expect(store.getProgress({ date: CIRNO_DAY, eventId: 'cirno-day' })).toBeNull();
        });

        it('does not overwrite a newer run with a leftover legacy one', async () => {
            const { store, version } = await loadWithCurrentVersion(TODAY);
            store.saveProgress(store.todaysChallengeId, { mode: 'advanced', answers: [1, 2] });
            storage.setItem('shmup-quiz-daily', legacyDaily(TODAY, { dataVersion: version }));
            expect(store.getProgress(store.todaysChallengeId)?.answers).toEqual([1, 2]);
        });
    });
});
