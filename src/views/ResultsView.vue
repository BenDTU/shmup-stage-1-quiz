<template>
    <main class="container py-5">
        <div class="row justify-content-center">
            <div class="col-lg-7">
                <template v-if="total > 0">
                    <div class="text-center mb-5">
                        <h1
                            class="fw-bold"
                            :class="isChallenge ? 'display-6 text-warning-emphasis mb-1' : 'display-5 mb-3'"
                        >
                            {{ isChallenge ? challengeHeading : 'Quiz Complete!' }} <i class="bi bi-trophy-fill" />
                        </h1>
                        <p
                            v-if="displayDate"
                            class="text-warning-emphasis opacity-75 small mb-3"
                        >
                            {{ displayDate }}
                        </p>
                        <p class="h5 text-muted mb-3">
                            <span
                                class="badge"
                                :class="`bg-${MODE_COLOR[state.mode]}`"
                            >{{ modeLabel }}</span>
                        </p>
                        <p
                            class="lead"
                            :class="isChallenge ? 'text-warning-emphasis' : ''"
                        >
                            You scored <strong>{{ score }}</strong> out of <strong>{{ total }}</strong>.
                        </p>
                        <div
                            class="progress mb-3 mx-auto"
                            style="height: 20px; max-width: 360px"
                        >
                            <div
                                class="progress-bar"
                                :class="scorePercent >= 70 ? 'bg-success' : scorePercent >= 40 ? 'bg-warning text-dark' : 'bg-danger'"
                                role="progressbar"
                                :style="{ width: `${scorePercent}%` }"
                            >
                                {{ scorePercent }}%
                            </div>
                        </div>
                        <p class="text-muted">
                            <span v-if="score === total">Perfect score! You're a true shmup fan. <i class="bi bi-award-fill" /></span>
                            <span v-else-if="scorePercent >= 70">Great job! You clearly know your shmups.</span>
                            <span v-else-if="scorePercent >= 40">Not bad! Keep practicing.</span>
                            <span v-else>Time to play more shmups! <i class="bi bi-emoji-smile" /></span>
                        </p>

                        <!-- Shareable results grid -->

                        <div class="results-grid my-3">
                            <div
                                v-for="(_, index) in state.answers"
                                :key="index"
                                class="result-square"
                                :class="resultSquares[index] ? 'result-square--correct' : 'result-square--wrong'"
                                :title="`#${index + 1}: ${state.questions[index]?.name}`"
                            />
                        </div>
                        <button
                            class="btn btn-sm btn-outline-secondary"
                            @click="copyResults"
                        >
                            <i
                                class="bi"
                                :class="copied ? 'bi-check2' : 'bi-share'"
                            />
                            {{ copied ? 'Copied!' : 'Share' }}
                        </button>

                        <div
                            v-if="isDaily"
                            class="text-center mt-4"
                        >
                            <DailyCountdown />
                        </div>
                        <p
                            v-if="isChallenge && activeSpecialEvent?.resultsMessage"
                            class="fw-bold h4 text-warning-emphasis mt-5 mb-0"
                        >
                            {{ activeSpecialEvent.resultsMessage }}
                        </p>
                        <component
                            :is="activeSpecialEvent.resultsExtra"
                            v-if="isChallenge && activeSpecialEvent?.resultsExtra"
                        />
                        <div
                            v-if="masteredSeries.length > 0"
                            class="mt-5"
                        >
                            <p
                                v-for="series in masteredSeries"
                                :key="series"
                                class="mb-1"
                                :class="isChallenge ? 'text-warning-emphasis' : ''"
                            >
                                {{ series }} master! <i class="bi bi-trophy-fill" />
                            </p>
                        </div>
                    </div>

                    <!-- Answer breakdown -->
                    <h5 class="mb-3">
                        All Answers
                    </h5>
                    <div
                        class="list-group mb-5"
                        :class="isChallenge ? 'list-group-daily' : ''"
                    >
                        <div
                            v-for="(guessId, index) in state.answers"
                            :key="index"
                            class="list-group-item"
                        >
                            <div class="d-flex justify-content-between align-items-center">
                                <div class="d-flex">
                                    <span class="fw-semibold me-2 text-nowrap">#{{ index + 1 }}</span>
                                    <span class="me-2 text-nowrap">
                                        <i
                                            :class="state.questions[index]?.id === guessId ? 'bi bi-check-circle-fill text-success' : 'bi bi-x-circle-fill text-danger'"
                                            role="img"
                                            :aria-label="state.questions[index]?.id === guessId ? 'Correct answer' : 'Incorrect answer'"
                                        />
                                    </span>
                                    <div>
                                        <div class="fw-semibold">
                                            {{ state.questions[index]?.name }}
                                        </div>
                                        <div class="text-muted small">
                                            {{ state.questions[index]?.songName }}<template v-if="state.questions[index]?.source">
                                                ({{ state.questions[index]?.source }} version)
                                            </template>
                                        </div>
                                        <div
                                            v-if="state.questions[index]?.id !== guessId"
                                            class="text-muted small"
                                        >
                                            You guessed: <em>{{ guessedGameName(guessId) }}</em>
                                        </div>
                                    </div>
                                </div>
                                <a
                                    v-if="state.questions[index]?.videoId"
                                    :href="`https://www.youtube.com/watch?v=${encodeURIComponent(state.questions[index]!.videoId)}`"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    class="icon-link ms-3 small"
                                ><i class="bi bi-youtube lh-1" /> YouTube</a>
                            </div>
                        </div>
                    </div>

                    <div class="text-center mt-4">
                        <RouterLink
                            to="/"
                            class="btn btn-outline-secondary icon-link"
                        >
                            <i class="lh-1 bi bi-arrow-left" />
                            Back to Home
                        </RouterLink>
                    </div>
                </template>
            </div>
        </div>
    </main>
</template>

<script setup lang="ts">
import { onMounted, computed, ref } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useQuiz } from '../composables/useQuiz';
import { SESSION_DATE_FORMATTED } from '../storage/dailyProgressStorage';
import { guessedGameName } from '../functions';
import { formatUtcDate } from '../utils/date';
import DailyCountdown from '../components/DailyCountdown.vue';
import { SERIES_LIMIT } from '../composables/useQuiz';
import { MODE_COLOR, MODE_LABEL } from '../utils/modeStyle';


const router = useRouter();
const route = useRoute();
const {
    state, isDaily, isEventReplay, activeSpecialEvent, activeEventSelection,
    startQuiz, startDailyQuiz, fillDebugAnswers,
} = useQuiz();

// True for both today's real daily quiz and a replay of a past event — anywhere the "gold"
// (or event-recolored) challenge styling should apply.
const isChallenge = computed(() => isDaily.value || isEventReplay.value);
const challengeHeading = computed(() => (
    activeSpecialEvent.value ? `${activeSpecialEvent.value.name} Challenge Complete!` : 'Daily Challenge Complete!'
));
// The date shown under the heading: today's date for the real daily quiz, or the specific
// occurrence date being replayed — null (and hidden) for a plain random quiz.
const displayDate = computed(() => {
    if (isDaily.value) return SESSION_DATE_FORMATTED;
    if (isEventReplay.value && activeEventSelection.value) return formatUtcDate(activeEventSelection.value.occurrenceDate);
    return null;
});

onMounted(() => {
    if (!import.meta.env.PROD) {
        const params = route.query;
        const scoreParam = 'fill-score' in params ? parseInt(params['fill-score'] as string, 10) : undefined;
        const targetScore = scoreParam !== undefined && !isNaN(scoreParam) ? scoreParam : undefined;

        if ('fill-novice' in params) {
            startQuiz('novice');
            fillDebugAnswers(targetScore);
            return;
        }
        if ('fill-intermediate' in params) {
            startQuiz('intermediate');
            fillDebugAnswers(targetScore);
            return;
        }
        if ('fill-advanced' in params) {
            startQuiz('advanced');
            fillDebugAnswers(targetScore);
            return;
        }
        if ('fill-novice-daily' in params) {
            startDailyQuiz('novice');
            fillDebugAnswers(targetScore);
            return;
        }
        if ('fill-intermediate-daily' in params) {
            startDailyQuiz('intermediate');
            fillDebugAnswers(targetScore);
            return;
        }
        if ('fill-advanced-daily' in params) {
            startDailyQuiz('advanced');
            fillDebugAnswers(targetScore);
            return;
        }
    }

    if (!state.isStarted || state.answers.length === 0) {
        router.replace('/');
    }
});

const resultSquares = computed(() => state.answers.map((id, i) => state.questions[i]?.id === id));
const score = computed(() => resultSquares.value.filter(Boolean).length);
const total = computed(() => state.answers.length);
const scorePercent = computed(() => Math.round((score.value / total.value) * 100));
const modeLabel = computed(() => MODE_LABEL[state.mode]);

const copied = ref(false);

function copyResults() {
    const secondLineParts = [
        (displayDate.value ?? 'Random'),
        modeLabel.value,
    ];
    const squareList = resultSquares.value.map(correct => correct ? '🟩' : '🟥');
    const squares = [
        squareList.slice(0, 10).join(''),
        squareList.slice(10).join(''),
    ].filter(Boolean).join('\n');
    const text = [
        'Shmup Stage 1 Quiz',
        secondLineParts.join(' • '),
        `${score.value}/${total.value} (${scorePercent.value}%)`,
        squares,
        `Play now - ${window.location.origin}`,
    ].join('\n');
    navigator.clipboard.writeText(text).then(() => {
        copied.value = true;
        setTimeout(() => { copied.value = false; }, 2000);
    });
}

// A series is "mastered" when the quiz asked the full SERIES_LIMIT questions from it and every one
// was answered correctly. Series-override events (e.g. Cirno Day) ask far more than SERIES_LIMIT
// questions from a single series, so they never award one.
const masteredSeries = computed(() => {
    const tallies = new Map<string, { asked: number; correct: number }>();
    state.questions.forEach((question, i) => {
        if (!question.series) return;
        const tally = tallies.get(question.series) ?? { asked: 0, correct: 0 };
        tally.asked++;
        if (state.answers[i] === question.id) tally.correct++;
        tallies.set(question.series, tally);
    });
    return [...tallies.entries()]
        .filter(([, { asked, correct }]) => asked === SERIES_LIMIT && correct === asked)
        .map(([series]) => series);
});

</script>

<style scoped lang="scss">
.results-grid {
    display: grid;
    grid-template-columns: repeat(10, 28px);
    grid-template-rows: repeat(2, 28px);
    justify-content: center;
    gap: 4px;
}

.result-square {
    width: 28px;
    height: 28px;
    border-radius: 3px;
}

.result-square--correct {
    background-color: var(--bs-success);
}

.result-square--wrong {
    background-color: var(--bs-danger);
}

.list-group-daily {
    --bs-list-group-border-color: var(--bs-warning-text-emphasis);
    box-shadow: var(--daily-glow);

    .list-group-item {
        border-color: var(--bs-warning-text-emphasis);
    }
}
</style>
