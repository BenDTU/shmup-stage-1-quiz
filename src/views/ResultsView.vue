<template>
    <main class="mx-auto flex w-full max-w-[50rem] flex-col gap-8 px-4 py-10 md:px-6">
        <template v-if="total > 0">
            <section
                class="panel flex flex-col items-center gap-4 p-4 text-center md:p-8"
                :class="{ 'panel-challenge': isChallenge }"
            >
                <h1
                    class="text-2xl uppercase md:text-3xl"
                    :class="{ 'text-challenge': isChallenge }"
                >
                    {{ isChallenge ? challengeHeading : 'Quiz Complete!' }}
                    <Trophy
                        class="inline size-6 align-[-0.15em]"
                        aria-hidden="true"
                    />
                </h1>
                <p class="flex flex-wrap items-center justify-center gap-3 text-muted">
                    <span v-if="displayDate">{{ displayDate }}</span>
                    <span
                        class="rounded-(--radius) border-2 border-current px-2.5 py-0.5 font-bold"
                        :class="MODE_TEXT[state.mode]"
                    >{{ modeLabel }}</span>
                </p>
                <p class="sr-only">
                    You scored {{ score }} out of {{ total }}.
                </p>
                <p
                    class="font-display text-8xl leading-none"
                    aria-hidden="true"
                >
                    {{ score }}<span class="text-4xl text-muted"> / {{ total }}</span>
                </p>
                <p class="text-lg">
                    <strong :class="scorePercent >= 70 ? 'text-ok' : scorePercent >= 40 ? 'text-daily' : 'text-bad'">{{ scorePercent }}%</strong>
                    ·
                    <span v-if="score === total">Perfect score! You're a true shmup fan. <Award
                        class="inline size-5 align-[-0.2em]"
                        aria-hidden="true"
                    /></span>
                    <span v-else-if="scorePercent >= 70">Great job! You clearly know your shmups.</span>
                    <span v-else-if="scorePercent >= 40">Not bad! Keep practicing.</span>
                    <span v-else>Time to play more shmups! <Smile
                        class="inline size-5 align-[-0.2em]"
                        aria-hidden="true"
                    /></span>
                </p>

                <!-- Shareable results grid -->
                <div class="grid grid-cols-10 gap-1 sm:gap-1.5">
                    <div
                        v-for="(_, index) in state.answers"
                        :key="index"
                        class="flex size-7 items-center justify-center rounded-[calc(var(--radius)/2)] text-(--on-color) sm:size-9"
                        :class="answerResults[index] ? 'bg-ok' : 'bg-bad'"
                        :title="`#${index + 1}: ${state.questions[index]?.name}`"
                    >
                        <component
                            :is="answerResults[index] ? Check : X"
                            class="size-4"
                            aria-hidden="true"
                        />
                    </div>
                </div>
                <button
                    type="button"
                    class="btn btn-challenge px-8"
                    @click="copyResults"
                >
                    <component
                        :is="copied ? Check : Share2"
                        class="size-4"
                        aria-hidden="true"
                    />
                    {{ copied ? 'Copied!' : 'Share' }}
                </button>

                <DailyCountdown
                    v-if="isDaily"
                    class="justify-center!"
                />
                <p
                    v-if="isChallenge && activeSpecialEvent?.resultsMessage"
                    class="mt-4 font-display text-2xl text-challenge"
                >
                    {{ activeSpecialEvent.resultsMessage }}
                </p>
                <component
                    :is="activeSpecialEvent.resultsExtra"
                    v-if="isChallenge && activeSpecialEvent?.resultsExtra"
                />
                <div
                    v-if="masteredSeries.length > 0"
                    class="flex flex-col gap-1 font-display text-challenge"
                >
                    <p
                        v-for="series in masteredSeries"
                        :key="series"
                    >
                        {{ series }} master!
                        <Trophy
                            class="inline size-4 align-[-0.15em]"
                            aria-hidden="true"
                        />
                    </p>
                </div>
            </section>

            <!-- Answer breakdown -->
            <section class="flex flex-col gap-3">
                <h2 class="text-xl uppercase">
                    All Answers
                </h2>
                <ol class="panel divide-y divide-line/50">
                    <li
                        v-for="(guessId, index) in state.answers"
                        :key="index"
                        class="flex items-center gap-3 px-4 py-3"
                    >
                        <span class="w-9 shrink-0 font-display text-muted">#{{ index + 1 }}</span>
                        <component
                            :is="answerResults[index] ? CircleCheck : CircleX"
                            class="size-5 shrink-0"
                            :class="answerResults[index] ? 'text-ok' : 'text-bad'"
                            role="img"
                            :aria-label="answerResults[index] ? 'Correct answer' : 'Incorrect answer'"
                        />
                        <div class="flex min-w-0 flex-1 flex-col">
                            <span class="font-bold">{{ state.questions[index]?.name }}</span>
                            <span class="text-sm text-muted">
                                {{ state.questions[index]?.songName }}<template v-if="state.questions[index]?.source">
                                    ({{ state.questions[index]?.source }} version)
                                </template>
                            </span>
                            <span
                                v-if="!answerResults[index]"
                                class="text-sm text-muted"
                            >
                                You guessed: <em>{{ answerLabel(guessId) }}</em>
                            </span>
                        </div>
                        <a
                            v-if="state.questions[index]?.videoId"
                            :href="`https://www.youtube.com/watch?v=${encodeURIComponent(state.questions[index]!.videoId)}`"
                            target="_blank"
                            rel="noopener noreferrer"
                            class="inline-flex min-h-11 shrink-0 items-center gap-1.5 text-sm"
                        >
                            <YouTubeIcon class="size-4" />
                            <span class="max-sm:sr-only">YouTube</span>
                        </a>
                    </li>
                </ol>
            </section>

            <RouterLink
                to="/"
                class="btn btn-outline self-center"
            >
                <ArrowLeft
                    class="size-4"
                    aria-hidden="true"
                />
                Back to Home
            </RouterLink>
        </template>
    </main>
</template>

<script setup lang="ts">
import { onMounted, computed, ref } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { ArrowLeft, Award, Check, CircleCheck, CircleX, Share2, Smile, Trophy, X } from '@lucide/vue';
import { useQuiz } from '../composables/useQuiz';
import { SESSION_DATE_FORMATTED } from '../utils/sessionDate';
import { answerLabel } from '../utils/gameNames';
import { formatUtcDate } from '../utils/date';
import DailyCountdown from '../components/DailyCountdown.vue';
import YouTubeIcon from '../components/icons/YouTubeIcon.vue';
import { SERIES_LIMIT } from '../quiz/buildQuiz';
import { MODE_LABEL, MODE_TEXT } from '../utils/modeStyle';

const router = useRouter();
const route = useRoute();
const {
    state, isDaily, isEventReplay, isChallenge, challengeName, activeSpecialEvent, activeEventSelection,
    answerResults, score,
} = useQuiz();

const challengeHeading = computed(() => `${challengeName.value} Challenge Complete!`);
// The date shown under the heading: today's date for the real daily quiz, or the specific
// occurrence date being replayed — null (and hidden) for a plain random quiz.
const displayDate = computed(() => {
    if (isDaily.value) return SESSION_DATE_FORMATTED;
    if (isEventReplay.value && activeEventSelection.value) return formatUtcDate(activeEventSelection.value.occurrenceDate);
    return null;
});

onMounted(async () => {
    if (!import.meta.env.PROD) {
        // Dev-only: /results?fill-novice etc. jump straight to a filled-in quiz (see src/debug/fillQuiz.ts).
        const { applyDebugFill } = await import('../debug/fillQuiz');
        if (applyDebugFill(route.query)) return;
    }

    if (!state.isStarted || state.answers.length === 0) {
        router.replace('/');
    }
});

const total = computed(() => state.answers.length);
const scorePercent = computed(() => Math.round((score.value / total.value) * 100));
const modeLabel = computed(() => MODE_LABEL[state.mode]);

const copied = ref(false);

function copyResults() {
    const secondLineParts = [
        (displayDate.value ?? 'Random'),
        modeLabel.value,
    ];
    const squareList = answerResults.value.map(correct => correct ? '🟩' : '🟥');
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
        if (answerResults.value[i]) tally.correct++;
        tallies.set(question.series, tally);
    });
    return [...tallies.entries()]
        .filter(([, { asked, correct }]) => asked === SERIES_LIMIT && correct === asked)
        .map(([series]) => series);
});
</script>
