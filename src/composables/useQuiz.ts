import { reactive, computed, ref, readonly } from 'vue';
import { games, findGame } from '../data/games';
import { quotes } from '../data/quotes';
import { SKIPPED, type Series, type Game, type QuizMode } from '../types';
import { buildQuiz, seriesAtLimit, SERIES_LIMIT, type QuizEvent } from '../quiz/buildQuiz';
import { mulberry32, getSeedForDate, shuffle } from '../quiz/random';
import { SESSION_DATE } from '../utils/sessionDate';
import { getProgress, saveProgress, todaysChallengeId, replayChallengeId, type ChallengeId } from '../storage/progressStorage';
import type { ActiveEventSelection } from '../storage/activeEventStorage';
import { todaysSpecialEvent, getEventById, type SpecialEvent } from '../data/specialEvents';

interface QuizState {
    questions: Game[]
    currentIndex: number
    answers: number[] // guessed game id per question, SKIPPED for a skip
    isStarted: boolean
    isAnswered: boolean
    mode: QuizMode
    options: number[][] // option IDs per question (populated in novice/intermediate mode)
    questionQuotes: string[] // one quote pre-assigned per question
}

const state = reactive<QuizState>({
    questions: [],
    currentIndex: 0,
    answers: [],
    isStarted: false,
    isAnswered: false,
    mode: 'advanced',
    options: [],
    questionQuotes: [],
});

// Where the current quiz came from. Daily and event-replay quizzes are seeded by date, so
// everyone gets the same one; they're also the only kinds whose progress is saved.
type QuizSource =
    | { kind: 'random' }
    | { kind: 'daily' }
    | { kind: 'event', selection: ActiveEventSelection };

const source = ref<QuizSource>({ kind: 'random' });
const isResumed = ref(false);

const isDaily = computed(() => source.value.kind === 'daily');
const isEventReplay = computed(() => source.value.kind === 'event');
// True for both today's real daily quiz and a replay of a past event — anywhere the "gold"
// (or event-recolored) challenge styling should apply.
const isChallenge = computed(() => source.value.kind !== 'random');
const activeEventSelection = computed(() => (source.value.kind === 'event' ? source.value.selection : undefined));
const activeSpecialEvent = computed<SpecialEvent | undefined>(() => eventFor(source.value));
// "Daily", or the name of the event being played.
const challengeName = computed(() => activeSpecialEvent.value?.name ?? 'Daily');

function eventFor(src: QuizSource): SpecialEvent | undefined {
    if (src.kind === 'daily') return todaysSpecialEvent;
    if (src.kind === 'event') return getEventById(src.selection.eventId);
    return undefined;
}

// The 'YYYY-MM-DD' that seeds a quiz, or undefined for a random (unseeded) one.
function seedDateFor(src: QuizSource): string | undefined {
    if (src.kind === 'daily') return SESSION_DATE;
    if (src.kind === 'event') return src.selection.occurrenceDate;
    return undefined;
}

const isFinished = computed(
    () =>
        state.isAnswered &&
        state.questions.length > 0 &&
        state.currentIndex === state.questions.length - 1,
);

// Whether each answer given so far was correct (index-aligned with state.questions).
const answerResults = computed<boolean[]>(
    () => state.answers.map((answer, i) => answer === state.questions[i]?.id),
);

const score = computed(() => answerResults.value.filter(Boolean).length);

// IDs of games already shown as questions (excluding the current question)
const usedGameIds = computed<Set<number>>(
    () => new Set(state.questions.slice(0, state.currentIndex).map((g) => g.id)),
);

// The series whose last appearance in the quiz was just answered (while the result is being shown), or null.
// Only triggers when the series limit was actually hit (i.e. the quiz contains SERIES_LIMIT songs from that series).
const seriesJustCompleted = computed<Series | null>(() => {
    if (!state.isAnswered)
        return null;
    const currentQuestion = state.questions[state.currentIndex];

    if (!currentQuestion?.series)
        return null;

    const series = currentQuestion.series;

    // Don't show series completion if the series doesn't have enough entries to go beyond the series limit.
    if (games.filter((g) => g.series === series).length <= SERIES_LIMIT)
        return null;

    const seriesQuestions = state.questions.filter((q) => q.series === series);

    if (seriesQuestions.length < SERIES_LIMIT)
        return null;

    const lastIndexOfSeries = state.questions.reduce<number>(
        (maxIdx, q, i) => (q.series === series ? i : maxIdx),
        -1,
    );
    return lastIndexOfSeries === state.currentIndex ? series : null;
});

// Whether the user got more than half the questions from the just-completed series correct
const seriesJustCompletedMajorityCorrect = computed<boolean>(() => {
    const series = seriesJustCompleted.value;
    if (!series) return false;
    let correct = 0;
    let total = 0;
    for (let i = 0; i <= state.currentIndex; i++) {
        if (state.questions[i]?.series === series) {
            total++;
            if (answerResults.value[i]) correct++;
        }
    }
    return total > 0 && correct > total / 2;
});

// IDs of games belonging to series that have reached the per-series limit (SERIES_LIMIT) in the current quiz
const seriesLimitedGameIds = computed<Set<number>>(() => {
    const limited = seriesAtLimit(state.questions.slice(0, state.currentIndex), activeSpecialEvent.value?.seriesOverride);
    if (limited.size === 0) return new Set<number>();
    return new Set(games.filter((g) => g.series && limited.has(g.series)).map((g) => g.id));
});

// Builds a quiz and makes it the current one.
function applyQuiz(mode: QuizMode, random: () => number, event?: QuizEvent) {
    const built = buildQuiz({ games, quotes, mode, random, event });
    state.questions = built.questions;
    state.currentIndex = 0;
    state.answers = [];
    state.isStarted = true;
    state.isAnswered = false;
    state.mode = mode;
    state.options = built.options;
    state.questionQuotes = built.questionQuotes;
}

// Builds the quiz for `next` and makes it current. With `progress`, restores a saved run
// (and positions the quiz after the last answered question). Returns false, changing
// nothing, if `next` refers to an event that no longer exists.
function load(next: QuizSource, mode: QuizMode, progress?: { answers: number[] }): boolean {
    if (next.kind === 'event' && !getEventById(next.selection.eventId)) return false;
    const seedDate = seedDateFor(next);
    source.value = next;
    isResumed.value = !!progress;
    applyQuiz(mode, seedDate ? mulberry32(getSeedForDate(seedDate)) : Math.random, eventFor(next));
    if (progress) {
        state.answers = [...progress.answers];
        const finished = progress.answers.length === state.questions.length;
        state.currentIndex = finished ? state.questions.length - 1 : progress.answers.length;
        state.isAnswered = finished;
    }
    return true;
}

function startQuiz(mode: QuizMode = 'advanced') {
    load({ kind: 'random' }, mode);
}

function startDailyQuiz(mode: QuizMode = 'advanced') {
    load({ kind: 'daily' }, mode);
}

function startEventReplay(selection: ActiveEventSelection, mode: QuizMode = 'advanced') {
    load({ kind: 'event', selection }, mode);
}

function resumeDailyQuiz(): boolean {
    const progress = getProgress(todaysChallengeId);
    return !!progress && load({ kind: 'daily' }, progress.mode, progress);
}

function resumeEventReplay(selection: ActiveEventSelection): boolean {
    const progress = getProgress(replayChallengeId(selection));
    return !!progress && load({ kind: 'event', selection }, progress.mode, progress);
}

// Which saved-progress slot the current quiz uses; none for a random quiz, which is never saved.
function challengeIdFor(src: QuizSource): ChallengeId | undefined {
    if (src.kind === 'daily') return todaysChallengeId;
    if (src.kind === 'event') return replayChallengeId(src.selection);
    return undefined;
}

// Persists the current answers if this quiz is one that is saved (daily or event).
function persistProgress() {
    const id = challengeIdFor(source.value);
    if (id) saveProgress(id, { mode: state.mode, answers: state.answers });
}

// Records that the quiz has been started (0 answers so far), so a browser close before the
// first answer still resumes into the right quiz rather than starting a fresh one.
// Also ends the "resuming" state, since the player has now pressed Start/Resume.
function markQuizStarted() {
    isResumed.value = false;
    if (state.answers.length === 0) persistProgress();
}

function submitGuess(gameId: number) {
    if (state.isAnswered) return;
    const currentGame = state.questions[state.currentIndex];
    if (!currentGame) return;
    if (gameId !== SKIPPED && !findGame(gameId)) return;
    state.answers.push(gameId);
    state.isAnswered = true;
    persistProgress();
}

function nextQuestion() {
    if (state.currentIndex < state.questions.length - 1) {
        state.currentIndex++;
        state.isAnswered = false;
    }
}

function fillDebugAnswers(targetScore?: number) {
    const allGameIds = games.map((g) => g.id);

    if (targetScore !== undefined) {
        const clampedScore = Math.max(0, Math.min(targetScore, state.questions.length));
        const correctIndices = new Set(
            shuffle([...state.questions.keys()]).slice(0, clampedScore),
        );
        state.answers = state.questions.map((question, i) => {
            if (correctIndices.has(i)) return question.id;
            const others = allGameIds.filter((id) => id !== question.id);
            return others[Math.floor(Math.random() * others.length)]!;
        });
    } else {
        state.answers = state.questions.map((question) => {
            if (Math.random() < 0.5) return question.id;
            const others = allGameIds.filter((id) => id !== question.id);
            return others[Math.floor(Math.random() * others.length)]!;
        });
    }

    state.currentIndex = state.questions.length - 1;
    state.isAnswered = true;
}

export function useQuiz() {
    return {
        state,
        isDaily,
        isEventReplay,
        isChallenge,
        challengeName,
        isResumed: readonly(isResumed),
        activeSpecialEvent,
        activeEventSelection,
        isFinished,
        answerResults,
        score,
        usedGameIds,
        seriesLimitedGameIds,
        seriesJustCompleted,
        seriesJustCompletedMajorityCorrect,
        startQuiz,
        startDailyQuiz,
        startEventReplay,
        resumeDailyQuiz,
        resumeEventReplay,
        submitGuess,
        markQuizStarted,
        nextQuestion,
        fillDebugAnswers,
    };
}
