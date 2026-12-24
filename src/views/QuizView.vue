<template>
    <main
        v-if="currentQuestion"
        class="mx-auto flex w-full max-w-[52rem] flex-col gap-5 px-4 py-6 md:px-6"
    >
        <h1
            v-if="isChallenge"
            class="text-center text-2xl text-challenge uppercase"
        >
            {{ challengeHeading }}
        </h1>

        <div class="flex items-end justify-between gap-4 font-display">
            <p class="flex flex-col">
                <span class="text-sm text-muted uppercase">Question</span>
                <span class="text-3xl">{{ questionNumber }} / {{ state.questions.length }}</span>
            </p>
            <p class="flex flex-col text-right">
                <span class="text-sm text-muted uppercase">Score</span>
                <span class="text-3xl">{{ score }} / {{ state.answers.length }}</span>
            </p>
        </div>

        <!-- Progress bar: one block per question -->
        <div
            class="quiz-progress"
            :class="{
                'feedback-wrong': feedbackState === 'wrong',
                'feedback-correct': feedbackState === 'correct',
            }"
            role="progressbar"
            aria-label="Questions answered"
            aria-valuemin="0"
            :aria-valuemax="state.questions.length"
            :aria-valuenow="state.answers.length"
        >
            <span
                v-for="block in state.questions.length"
                :key="block"
                :class="{ 'is-filled': block <= state.answers.length }"
            />
        </div>

        <YouTubePlayer
            :video-id="currentQuestion.videoId"
            :start-time="currentQuestion.startTime"
            :end-time="currentQuestion.endTime"
            :hidden="!state.isAnswered"
            :resuming="isResumed"
            :daily="isChallenge"
            :quote="state.questionQuotes[state.currentIndex]"
            @audio-unlocked="handleAudioUnlocked"
        />

        <!-- Guess form -->
        <div
            v-show="audioUnlocked"
            class="panel flex flex-col gap-4 p-4 md:p-6"
            :class="{ 'panel-challenge': isChallenge }"
        >
            <h2 class="text-xl">
                Which game is this stage 1 theme from?
            </h2>

            <!-- Novice/Intermediate mode: correct/incorrect alert (above options, shown when answered) -->
            <AnswerFeedback
                v-if="state.mode !== 'advanced' && state.isAnswered"
                :answer-type="userAnswerType"
            />

            <!-- Novice/Intermediate mode: multiple choice buttons -->
            <NoviceOptions
                v-if="state.mode !== 'advanced'"
                v-model="selectedGameId"
                :options="state.options[state.currentIndex] ?? []"
                :is-answered="state.isAnswered"
                :correct-id="currentQuestion.id"
                :answered-id="state.answers[state.currentIndex]"
                :song-name="currentQuestion.songName"
                :source="currentQuestion.source"
                @submit="handleNoviceSubmit"
            />

            <!-- Advanced mode: autocomplete + submit/skip buttons -->
            <div
                v-if="state.mode === 'advanced' && !state.isAnswered"
                class="flex flex-col gap-3"
            >
                <AutocompleteInput
                    ref="autocompleteRef"
                    v-model="selectedGameId"
                    :disabled-game-ids="usedGameIds"
                    :series-limited-game-ids="seriesLimitedGameIds"
                    @submit="handleSubmit(true)"
                />
                <div class="flex gap-2">
                    <button
                        type="button"
                        class="btn btn-solid flex-1"
                        :disabled="!isValidGuess"
                        @click="handleSubmit()"
                    >
                        Submit Guess
                    </button>
                    <button
                        type="button"
                        class="btn btn-outline"
                        @click="handleSkipClick"
                    >
                        Skip <SkipForward
                            class="size-4"
                            aria-hidden="true"
                        />
                    </button>
                </div>
            </div>

            <!-- Result section (answered state) -->
            <template v-if="state.isAnswered">
                <!-- Advanced mode: correct/incorrect alert -->
                <AnswerFeedback
                    v-if="state.mode === 'advanced'"
                    :answer-type="userAnswerType"
                    :details="advancedFeedbackDetails"
                />
                <p
                    v-if="seriesJustCompleted && !isFinished"
                    class="flex gap-2 text-sm text-muted"
                >
                    <Info
                        class="mt-0.5 size-4 shrink-0"
                        aria-hidden="true"
                    />
                    <span v-if="seriesJustCompletedMajorityCorrect">
                        That's the last <strong>{{ seriesJustCompleted }}</strong> song you'll hear this quiz.
                    </span>
                    <span v-else>
                        Don't worry - that's the last <strong>{{ seriesJustCompleted }}</strong> song you'll hear this quiz.
                    </span>
                </p>
                <button
                    ref="nextBtn"
                    type="button"
                    class="btn btn-challenge min-h-14 w-full"
                    @click="handleNextClick"
                >
                    <template v-if="isFinished">
                        See Results <Trophy
                            class="size-5"
                            aria-hidden="true"
                        />
                    </template>
                    <template v-else>
                        Next Question <ArrowRight
                            class="size-5"
                            aria-hidden="true"
                        />
                    </template>
                </button>
            </template>
        </div>
    </main>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, nextTick } from 'vue';
import { useRouter } from 'vue-router';
import { ArrowRight, Info, SkipForward, Trophy } from '@lucide/vue';
import YouTubePlayer from '../components/YouTubePlayer.vue';
import AutocompleteInput from '../components/AutocompleteInput.vue';
import NoviceOptions from '../components/NoviceOptions.vue';
import AnswerFeedback from '../components/AnswerFeedback.vue';
import { useQuiz } from '../composables/useQuiz';
import { answerLabel } from '../utils/gameNames';
import { findGame } from '../data/games';
import { AnswerType, SKIPPED, type AdvancedFeedbackDetails } from '../types';

const router = useRouter();
const {
    state, isResumed, isChallenge, challengeName, isFinished, answerResults, score,
    usedGameIds, seriesLimitedGameIds, seriesJustCompleted, seriesJustCompletedMajorityCorrect,
    submitGuess, markQuizStarted, nextQuestion,
} = useQuiz();

const selectedGameId = ref<number | null>(null);
const audioUnlocked = ref(false);
const nextBtn = ref<HTMLButtonElement | null>(null);
const autocompleteRef = ref<{ focus: () => void } | null>(null);
const feedbackState = ref<'correct' | 'wrong' | null>(null);
let feedbackTimer: ReturnType<typeof setTimeout> | null = null;

const challengeHeading = computed(() => `${challengeName.value} Challenge!`);

function handleAudioUnlocked() {
    audioUnlocked.value = true;
    markQuizStarted();
}

function setFeedback(value: 'correct' | 'wrong') {
    if (feedbackTimer !== null) clearTimeout(feedbackTimer);
    feedbackState.value = value;
    feedbackTimer = setTimeout(() => {
        feedbackState.value = null;
        feedbackTimer = null;
    }, value === 'correct' ? 800 : 600);
}

function setFeedbackFromAnswer() {
    setFeedback(isAnswerCorrect.value ? 'correct' : 'wrong');
}

onMounted(() => {
    if (!state.isStarted || state.questions.length === 0) {
        router.replace('/');
    }
});

const currentQuestion = computed(() => state.questions[state.currentIndex]);
const questionNumber = computed(() => state.currentIndex + 1);

const userAnswerType = computed<AnswerType>(() => {
    if (isAnswerCorrect.value) return AnswerType.Correct;
    if (isAlmostCorrect.value) return AnswerType.AlmostCorrect;
    return AnswerType.Incorrect;
});

const isAnswerCorrect = computed(() => answerResults.value[state.currentIndex] === true);

const isAlmostCorrect = computed(() => {
    const answerId = state.answers[state.currentIndex];
    if (!answerId || answerId === SKIPPED) return false;
    const correctSeries = currentQuestion.value?.series;
    if (correctSeries === undefined) return false;
    return findGame(answerId)?.series === correctSeries;
});

const advancedFeedbackDetails = computed<AdvancedFeedbackDetails>(() => ({
    songName: currentQuestion.value?.songName ?? '',
    gameName: currentQuestion.value?.name ?? '',
    source: currentQuestion.value?.source,
    guessedName: answerLabel(state.answers[state.currentIndex]!),
}));

// Only allow submitting a guess that corresponds to an available game in the pool
const isValidGuess = computed(() => {
    if (selectedGameId.value === null) return false;
    if (state.mode !== 'advanced') return true;
    return !usedGameIds.value.has(selectedGameId.value) && !seriesLimitedGameIds.value.has(selectedGameId.value);
});

async function handleSubmit(viaKeyboard = false) {
    if (!isValidGuess.value || state.isAnswered) return;
    submitGuess(selectedGameId.value!);
    setFeedbackFromAnswer();
    if (viaKeyboard) {
        await nextTick();
        nextBtn.value?.focus();
    }
}

async function handleNoviceSubmit(optionId: number, viaKeyboard = false) {
    if (state.isAnswered) return;
    selectedGameId.value = optionId;
    submitGuess(optionId);
    setFeedbackFromAnswer();
    if (viaKeyboard) {
        await nextTick();
        nextBtn.value?.focus();
    }
}

async function handleSkipClick(event: MouseEvent) {
    if (state.isAnswered) return;
    // event.detail is 0 for keyboard-triggered clicks (Enter/Space) and ≥1 for mouse clicks
    const isKeyboard = event.detail === 0;
    submitGuess(SKIPPED);
    setFeedback('wrong');
    if (isKeyboard) {
        await nextTick();
        nextBtn.value?.focus();
    }
}

function handleNext() {
    if (isFinished.value) {
        router.push('/results');
    } else {
        selectedGameId.value = null;
        if (feedbackTimer !== null) {
            clearTimeout(feedbackTimer);
            feedbackTimer = null;
        }
        feedbackState.value = null;
        nextQuestion();
    }
}

async function handleNextClick(event: MouseEvent) {
    // event.detail is 0 for keyboard-triggered clicks (Enter/Space) and ≥1 for mouse clicks
    const isKeyboard = event.detail === 0;
    const wasFinished = isFinished.value;
    handleNext();
    if (isKeyboard && !wasFinished && state.mode === 'advanced') {
        await nextTick();
        autocompleteRef.value?.focus();
    }
}
</script>
