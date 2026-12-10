import { reactive, computed, ref } from 'vue';
import { games } from '../data/games';
import { quotes } from '../data/quotes';
import type { Series, Game, QuizMode } from '../types';
import { buildQuiz, seriesAtLimit, SERIES_LIMIT, type QuizEvent } from '../quiz/buildQuiz';
import { mulberry32, getSeedForDate, shuffle } from '../quiz/random';
import { getDailyProgress, saveDailyProgress, SESSION_DATE } from '../storage/dailyProgressStorage';
import { getActiveEventSelection, getEventProgress, saveEventProgress, type ActiveEventSelection } from '../storage/eventProgressStorage';
import { todaysSpecialEvent, getEventById, type SpecialEvent } from '../data/specialEvents';

interface QuizState {
    questions: Game[]
    currentIndex: number
    answers: number[] // guessed game id per question, -1 for a skip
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

const isDaily = ref(false);
const isResumed = ref(false);
const isEventReplay = ref(false);
const activeSpecialEvent = ref<SpecialEvent | undefined>(undefined);
const activeEventSelection = ref<ActiveEventSelection | undefined>(undefined);

const isFinished = computed(
    () =>
        state.isAnswered &&
        state.questions.length > 0 &&
        state.currentIndex === state.questions.length - 1,
);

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
            if (state.answers[i] === state.questions[i]?.id) correct++;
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

function startQuiz(mode: QuizMode = 'advanced') {
    isDaily.value = false;
    isResumed.value = false;
    isEventReplay.value = false;
    activeSpecialEvent.value = undefined;
    activeEventSelection.value = undefined;
    applyQuiz(mode, Math.random);
}

function startDailyQuiz(mode: QuizMode = 'advanced') {
    isDaily.value = true;
    isResumed.value = false;
    isEventReplay.value = false;
    activeSpecialEvent.value = todaysSpecialEvent;
    activeEventSelection.value = undefined;
    applyQuiz(mode, mulberry32(getSeedForDate(SESSION_DATE)), activeSpecialEvent.value);
}

function startEventReplay(selection: ActiveEventSelection, mode: QuizMode = 'advanced') {
    const event = getEventById(selection.eventId);
    if (!event) return;
    isDaily.value = false;
    isResumed.value = false;
    isEventReplay.value = true;
    activeSpecialEvent.value = event;
    activeEventSelection.value = selection;
    applyQuiz(mode, mulberry32(getSeedForDate(selection.occurrenceDate)), event);
}

// Persists the current answers to whichever progress store applies (daily or event replay); a no-op for a plain random quiz.
function saveProgress() {
    if (isDaily.value) {
        saveDailyProgress({ mode: state.mode, answers: [...state.answers] });
    } else if (isEventReplay.value && activeEventSelection.value) {
        saveEventProgress(activeEventSelection.value, { mode: state.mode, answers: [...state.answers] });
    }
}

// Records that the quiz has been started (0 answers so far), so a browser close before the
// first answer still resumes into the right quiz rather than starting a fresh one.
function markQuizStarted() {
    if (state.answers.length === 0) saveProgress();
}

function submitGuess(gameId: number) {
    if (state.isAnswered) return;
    const currentGame = state.questions[state.currentIndex];
    if (!currentGame) return;
    const isSkip = gameId === -1;
    if (!isSkip && !games.find((g) => g.id === gameId)) return;
    state.answers.push(gameId);
    state.isAnswered = true;
    saveProgress();
}

function nextQuestion() {
    if (state.currentIndex < state.questions.length - 1) {
        state.currentIndex++;
        state.isAnswered = false;
    }
}

function resumeDailyQuiz(): boolean {
    const progress = getDailyProgress();
    if (!progress) return false;
    isDaily.value = true;
    isResumed.value = true;
    isEventReplay.value = false;
    activeSpecialEvent.value = todaysSpecialEvent;
    activeEventSelection.value = undefined;
    applyQuiz(progress.mode, mulberry32(getSeedForDate(SESSION_DATE)), activeSpecialEvent.value);
    state.answers = [...progress.answers];
    const finished = progress.answers.length === state.questions.length;
    state.currentIndex = finished ? state.questions.length - 1 : progress.answers.length;
    state.isAnswered = finished;
    return true;
}

function resumeEventReplay(): boolean {
    const selection = getActiveEventSelection();
    if (!selection) return false;
    const event = getEventById(selection.eventId);
    if (!event) return false;
    const progress = getEventProgress(selection);
    if (!progress) return false;
    isDaily.value = false;
    isResumed.value = true;
    isEventReplay.value = true;
    activeSpecialEvent.value = event;
    activeEventSelection.value = selection;
    applyQuiz(progress.mode, mulberry32(getSeedForDate(selection.occurrenceDate)), event);
    state.answers = [...progress.answers];
    const finished = progress.answers.length === state.questions.length;
    state.currentIndex = finished ? state.questions.length - 1 : progress.answers.length;
    state.isAnswered = finished;
    return true;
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

function resetQuiz() {
    state.questions = [];
    state.currentIndex = 0;
    state.answers = [];
    state.isStarted = false;
    state.isAnswered = false;
    state.mode = 'advanced';
    state.options = [];
    state.questionQuotes = [];
    isResumed.value = false;
    isEventReplay.value = false;
    activeSpecialEvent.value = undefined;
    activeEventSelection.value = undefined;
}

export function useQuiz() {
    return {
        state,
        isDaily,
        isResumed,
        isEventReplay,
        activeSpecialEvent,
        activeEventSelection,
        isFinished,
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
        resetQuiz,
        fillDebugAnswers,
    };
}
