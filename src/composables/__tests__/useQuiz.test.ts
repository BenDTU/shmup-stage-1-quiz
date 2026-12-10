import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// Behaviour of the quiz session: starting, saving progress and resuming it, for a random quiz, the
// daily quiz, and a replay of a past event. The modules hold their state (and today's date) at
// module level, so each test sets up the clock and storage, then imports them fresh.

class MemoryStorage {
    private data = new Map<string, string>();
    getItem(key: string) { return this.data.get(key) ?? null; }
    setItem(key: string, value: string) { this.data.set(key, String(value)); }
    removeItem(key: string) { this.data.delete(key); }
    clear() { this.data.clear(); }
    get size() { return this.data.size; }
    keys() { return [...this.data.keys()]; }
}

const storage = new MemoryStorage();

async function loadAt(date: string) {
    vi.resetModules();
    vi.setSystemTime(new Date(`${date}T12:00:00Z`));
    const { useQuiz } = await import('../useQuiz');
    const { games } = await import('../../data/games');
    return { quiz: useQuiz(), games };
}

const NON_EVENT_DAY = '2026-03-01';
const CIRNO_DAY = '2026-09-09';
const DAY_AFTER_CIRNO_DAY = '2026-09-10';

beforeEach(() => {
    storage.clear();
    vi.stubGlobal('localStorage', storage);
    vi.useFakeTimers();
});

afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
});

// Answers the first `count` questions: correctly where `correct(i)` holds, otherwise a skip.
function answer(quiz: Awaited<ReturnType<typeof loadAt>>['quiz'], count: number, correct: (i: number) => boolean = () => true) {
    for (let i = 0; i < count; i++) {
        const q = quiz.state.questions[quiz.state.currentIndex]!;
        quiz.submitGuess(correct(i) ? q.id : -1);
        if (i < count - 1) quiz.nextQuestion();
    }
}

describe('random quiz', () => {
    it('starts unanswered and saves nothing', async () => {
        const { quiz } = await loadAt(NON_EVENT_DAY);
        quiz.startQuiz('novice');
        expect(quiz.state).toMatchObject({ isStarted: true, mode: 'novice', currentIndex: 0, answers: [], isAnswered: false });
        expect(quiz.state.questions).toHaveLength(20);
        expect(quiz.isChallenge.value).toBe(false);
        quiz.markQuizStarted();
        answer(quiz, 3);
        expect(storage.size).toBe(0);
    });

    it('rejects unknown game ids and ignores a second guess for the same question', async () => {
        const { quiz } = await loadAt(NON_EVENT_DAY);
        quiz.startQuiz('advanced');
        quiz.submitGuess(999_999);
        expect(quiz.state.answers).toEqual([]);
        const id = quiz.state.questions[0]!.id;
        quiz.submitGuess(id);
        quiz.submitGuess(-1);
        expect(quiz.state.answers).toEqual([id]);
        expect(quiz.state.isAnswered).toBe(true);
    });

    it('tracks which answers were right, and the score', async () => {
        const { quiz } = await loadAt(NON_EVENT_DAY);
        quiz.startQuiz('advanced');
        expect(quiz.answerResults.value).toEqual([]);
        expect(quiz.score.value).toBe(0);
        answer(quiz, 5, (i) => i % 2 === 0);
        expect(quiz.answerResults.value).toEqual([true, false, true, false, true]);
        expect(quiz.score.value).toBe(3);
    });

    it('nextQuestion advances and clears the answered flag, and stops at the last question', async () => {
        const { quiz } = await loadAt(NON_EVENT_DAY);
        quiz.startQuiz('advanced');
        quiz.submitGuess(-1);
        quiz.nextQuestion();
        expect(quiz.state).toMatchObject({ currentIndex: 1, isAnswered: false });
        answer(quiz, 19);
        expect(quiz.state.currentIndex).toBe(19);
        expect(quiz.isFinished.value).toBe(true);
        quiz.nextQuestion();
        expect(quiz.state.currentIndex).toBe(19);
    });
});

describe('daily quiz', () => {
    it('is the same for everyone on a given day, and different on another', async () => {
        const ids = async (date: string) => (await loadAt(date)).quiz;
        const a = await ids(NON_EVENT_DAY);
        a.startDailyQuiz('novice');
        const first = JSON.stringify([a.state.questions, a.state.options]);
        const b = await ids(NON_EVENT_DAY);
        b.startDailyQuiz('novice');
        expect(JSON.stringify([b.state.questions, b.state.options])).toBe(first);
        const c = await ids('2026-03-02');
        c.startDailyQuiz('novice');
        expect(JSON.stringify([c.state.questions, c.state.options])).not.toBe(first);
    });

    it('can be resumed mid-quiz with the same questions and answers', async () => {
        const { quiz } = await loadAt(NON_EVENT_DAY);
        quiz.startDailyQuiz('intermediate');
        expect(quiz.isDaily.value).toBe(true);
        expect(quiz.isChallenge.value).toBe(true);
        expect(quiz.activeSpecialEvent.value).toBeUndefined();
        quiz.markQuizStarted();
        answer(quiz, 5, (i) => i % 2 === 0);
        const before = { questions: quiz.state.questions, options: quiz.state.options, answers: [...quiz.state.answers] };

        const { quiz: reopened } = await loadAt(NON_EVENT_DAY);
        expect(reopened.resumeDailyQuiz()).toBe(true);
        expect(reopened.isResumed.value).toBe(true);
        expect(reopened.state).toMatchObject({ mode: 'intermediate', answers: before.answers, currentIndex: 5, isAnswered: false });
        expect(reopened.state.questions).toEqual(before.questions);
        expect(reopened.state.options).toEqual(before.options);
        reopened.markQuizStarted();
        expect(reopened.isResumed.value).toBe(false);
    });

    it('records a started quiz before any answer, so a reload resumes it rather than re-rolling the mode', async () => {
        const { quiz } = await loadAt(NON_EVENT_DAY);
        quiz.startDailyQuiz('advanced');
        quiz.markQuizStarted();
        const { quiz: reopened } = await loadAt(NON_EVENT_DAY);
        expect(reopened.resumeDailyQuiz()).toBe(true);
        expect(reopened.state).toMatchObject({ mode: 'advanced', answers: [], currentIndex: 0 });
    });

    it('resumes a finished quiz on its last question, answered', async () => {
        const { quiz } = await loadAt(NON_EVENT_DAY);
        quiz.startDailyQuiz('advanced');
        answer(quiz, 20);
        const { quiz: reopened } = await loadAt(NON_EVENT_DAY);
        expect(reopened.resumeDailyQuiz()).toBe(true);
        expect(reopened.state).toMatchObject({ currentIndex: 19, isAnswered: true });
        expect(reopened.isFinished.value).toBe(true);
    });

    it('has nothing to resume on another day', async () => {
        const { quiz } = await loadAt(NON_EVENT_DAY);
        quiz.startDailyQuiz('advanced');
        answer(quiz, 2);
        const { quiz: tomorrow } = await loadAt('2026-03-02');
        expect(tomorrow.resumeDailyQuiz()).toBe(false);
    });

    it('discards saved progress from a different version of the game data', async () => {
        const { quiz } = await loadAt(NON_EVENT_DAY);
        quiz.startDailyQuiz('advanced');
        answer(quiz, 2);
        for (const key of storage.keys()) {
            const saved = JSON.parse(storage.getItem(key)!) as { dataVersion: number }[];
            for (const run of saved) run.dataVersion += 1;
            storage.setItem(key, JSON.stringify(saved));
        }
        const { quiz: reopened } = await loadAt(NON_EVENT_DAY);
        expect(reopened.resumeDailyQuiz()).toBe(false);
    });

    it.each([
        ['not JSON', '{oops'],
        ['the wrong shape', JSON.stringify({ date: NON_EVENT_DAY, dataVersion: 1, mode: 'novice', answers: [] })],
        ['a run with non-numeric answers', JSON.stringify([{ date: NON_EVENT_DAY, dataVersion: 1, mode: 'novice', answers: 'nope' }])],
        ['a run with an unknown mode', JSON.stringify([{ date: NON_EVENT_DAY, dataVersion: 1, mode: 'impossible', answers: [] }])],
    ])('ignores saved progress that is %s', async (_, saved) => {
        const { quiz } = await loadAt(NON_EVENT_DAY);
        quiz.startDailyQuiz('advanced');
        answer(quiz, 1);
        for (const key of storage.keys()) storage.setItem(key, saved);
        const { quiz: reopened } = await loadAt(NON_EVENT_DAY);
        expect(reopened.resumeDailyQuiz()).toBe(false);
    });

    it('keeps working when storage is unavailable', async () => {
        const boom = () => { throw new DOMException('denied', 'SecurityError'); };
        vi.stubGlobal('localStorage', { getItem: boom, setItem: boom, removeItem: boom });
        const { quiz } = await loadAt(NON_EVENT_DAY);
        quiz.startDailyQuiz('advanced');
        expect(() => answer(quiz, 3)).not.toThrow();
        expect(quiz.state.answers).toHaveLength(3);
    });

    it('is a Cirno Day quiz on Cirno Day: all Touhou, ending on the forced song', async () => {
        const { quiz } = await loadAt(CIRNO_DAY);
        quiz.startDailyQuiz('advanced');
        expect(quiz.activeSpecialEvent.value?.id).toBe('cirno-day');
        expect(quiz.challengeName.value).toBe('Cirno Day');
        expect(quiz.state.questions.every((q) => q.series === 'Touhou Project')).toBe(true);
        expect(quiz.state.questions.at(-1)).toMatchObject({
            name: 'Touhou 9: Phantasmagoria of Flower View',
            songName: 'Adventure of the Lovestruck Tomboy',
        });
    });
});

describe('event replay', () => {
    const selection = { eventId: 'cirno-day', occurrenceDate: CIRNO_DAY };

    it('rebuilds exactly the quiz that was played live on the day', async () => {
        const { quiz: live } = await loadAt(CIRNO_DAY);
        live.startDailyQuiz('novice');

        const { quiz } = await loadAt(DAY_AFTER_CIRNO_DAY);
        quiz.startEventReplay(selection, 'novice');
        expect(quiz.isEventReplay.value).toBe(true);
        expect(quiz.isDaily.value).toBe(false);
        expect(quiz.activeEventSelection.value).toEqual(selection);
        expect(quiz.state.questions).toEqual(live.state.questions);
        expect(quiz.state.options).toEqual(live.state.options);
    });

    it('picks up a run that was played live on the day itself', async () => {
        const { quiz: live } = await loadAt(CIRNO_DAY);
        live.startDailyQuiz('advanced');
        live.markQuizStarted();
        answer(live, 4);

        const { quiz } = await loadAt(DAY_AFTER_CIRNO_DAY);
        expect(quiz.resumeEventReplay(selection)).toBe(true);
        expect(quiz.state.answers).toEqual(live.state.answers);
        expect(quiz.state.currentIndex).toBe(4);
        expect(quiz.isResumed.value).toBe(true);
    });

    it('saves replay progress separately from daily progress', async () => {
        const { quiz } = await loadAt(DAY_AFTER_CIRNO_DAY);
        quiz.startDailyQuiz('advanced');
        quiz.markQuizStarted();
        answer(quiz, 2);
        const dailyAnswers = [...quiz.state.answers];

        quiz.startEventReplay(selection, 'advanced');
        quiz.markQuizStarted();
        answer(quiz, 3);

        expect(quiz.resumeEventReplay(selection)).toBe(true);
        expect(quiz.state.answers).toHaveLength(3);
        expect(quiz.resumeDailyQuiz()).toBe(true);
        expect(quiz.state.answers).toEqual(dailyAnswers);
    });

    it('does nothing for an unknown event', async () => {
        const { quiz } = await loadAt(DAY_AFTER_CIRNO_DAY);
        quiz.startQuiz('advanced');
        const before = quiz.state.questions;
        quiz.startEventReplay({ eventId: 'no-such-event', occurrenceDate: CIRNO_DAY }, 'advanced');
        expect(quiz.state.questions).toBe(before);
        expect(quiz.isEventReplay.value).toBe(false);
    });
});
