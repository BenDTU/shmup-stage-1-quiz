// Dev-only helpers for jumping straight to a finished quiz (e.g. to work on the results page).
// ResultsView imports this dynamically behind `import.meta.env.PROD`, so none of it is in
// production builds.
//
//   /results?fill-<mode>[-daily][&fill-score=<n>]
//
// where <mode> is novice, intermediate or advanced. `-daily` fills today's daily quiz instead of a
// random one; `fill-score` makes exactly n answers correct (otherwise each is a coin flip).

import type { LocationQuery } from 'vue-router';
import { useQuiz } from '../composables/useQuiz';
import { games } from '../data/games';
import { shuffle } from '../quiz/random';
import type { QuizMode } from '../types';

const MODES: QuizMode[] = ['novice', 'intermediate', 'advanced'];

function wrongAnswerFor(correctId: number): number {
    const others = games.filter((g) => g.id !== correctId);
    return others[Math.floor(Math.random() * others.length)]!.id;
}

// Answers every question of the current quiz and marks it finished.
function fillAnswers(targetScore?: number) {
    const { state } = useQuiz();
    const correct = targetScore === undefined
        ? state.questions.map(() => Math.random() < 0.5)
        : (() => {
            const count = Math.max(0, Math.min(targetScore, state.questions.length));
            const correctIndices = new Set(shuffle([...state.questions.keys()]).slice(0, count));
            return state.questions.map((_, i) => correctIndices.has(i));
        })();
    state.answers = state.questions.map((question, i) => (correct[i] ? question.id : wrongAnswerFor(question.id)));
    state.currentIndex = state.questions.length - 1;
    state.isAnswered = true;
}

/** Starts and fills the quiz the query asks for, if it asks for one. Returns whether it did. */
export function applyDebugFill(query: LocationQuery): boolean {
    const { startQuiz, startDailyQuiz } = useQuiz();
    const scoreParam = parseInt(String(query['fill-score']), 10);
    const targetScore = Number.isNaN(scoreParam) ? undefined : scoreParam;

    for (const mode of MODES) {
        for (const daily of [false, true]) {
            if (`fill-${mode}${daily ? '-daily' : ''}` in query) {
                (daily ? startDailyQuiz : startQuiz)(mode);
                fillAnswers(targetScore);
                return true;
            }
        }
    }
    return false;
}
