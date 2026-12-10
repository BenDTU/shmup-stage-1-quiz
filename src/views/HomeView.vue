<template>
    <main class="container py-5">
        <div class="row justify-content-center">
            <div class="col-lg-7 text-center">
                <h1 class="display-4 fw-bold mb-3">
                    Shmup Stage 1 Quiz
                </h1>
                <p class="lead mb-5">
                    Think you know your shmups? How many can you pick from their stage 1 song? Test your knowledge with a random set of <strong class="fw-bold">{{ QUIZ_SIZE }}</strong> tracks.
                </p>
                <h2 class="h5 mb-3">
                    Choose your Difficulty
                </h2>
                <div class="d-flex flex-column align-items-center gap-3 mb-5">
                    <button
                        v-for="{ mode, subtitle } in DIFFICULTY_MODES"
                        :key="mode"
                        :class="`btn btn-${MODE_COLOR[mode]} btn-lg w-100 py-3`"
                        style="max-width: 350px"
                        @click="begin(mode)"
                    >
                        <div class="fw-bold fs-5">
                            {{ MODE_LABEL[mode] }}
                        </div>
                        <div class="small opacity-75">
                            {{ subtitle }}
                        </div>
                    </button>
                </div>
                <br>
                <p
                    v-if="activeEventSelection"
                    class="mb-3"
                >
                    <a
                        href="#"
                        class="text-decoration-underline fw-semibold back-to-daily-link"
                        @click.prevent="backToDaily"
                    >Back to Daily</a>
                </p>
                <p
                    v-else-if="missedEventWindow"
                    class="mb-3"
                >
                    <a
                        href="#"
                        :class="`text-${missedEventWindow.event.themeColor ?? 'warning'}-emphasis text-decoration-underline fw-semibold`"
                        @click.prevent="activateMissedEvent"
                    >I missed {{ missedEventWindow.event.name }}!</a>
                </p>
                <p
                    v-else-if="upcomingEventCountdown"
                    :class="`text-${upcomingEventCountdown.themeColor ?? 'warning'}-emphasis fw-semibold mb-3`"
                >
                    {{ upcomingEventCountdown.daysUntil }} day{{ upcomingEventCountdown.daysUntil === 1 ? '' : 's' }} until {{ upcomingEventCountdown.name }}!
                </p>
                <hr class="mt-1 mb-5 text-warning-emphasis opacity-100">
                <h2 class="mb-2 text-warning-emphasis">
                    {{ challengeHeading }}
                </h2>

                <!-- Finished state -->
                <template v-if="challengeProgress && challengeProgress.answers.length === QUIZ_SIZE">
                    <p class="mb-3">
                        {{ completedMessage }}
                    </p>
                    <div class="mb-4">
                        <button
                            class="btn btn-outline-warning btn-lg py-3 daily-btn"
                            style="width: auto"
                            @click="openChallenge('results')"
                        >
                            <div class="fw-bold">
                                View Full Results
                            </div>
                        </button>
                    </div>
                </template>

                <!-- In-progress state -->
                <template v-else-if="challengeProgress">
                    <p class="mb-4">
                        {{ inProgressMessage }}
                    </p>
                    <div class="mb-4">
                        <button
                            class="btn btn-outline-warning btn-lg py-3 daily-btn"
                            style="width: auto"
                            @click="openChallenge('quiz')"
                        >
                            <div class="fw-bold fs-5">
                                Resume {{ challengeLabel }} {{ MODE_LABEL[challengeProgress.mode] }}
                            </div>
                        </button>
                    </div>
                </template>

                <!-- Default: no progress -->
                <template v-else>
                    <p
                        v-if="progressInvalidated && !activeEventSelection"
                        class="text-warning-emphasis small mb-3"
                    >
                        Today's daily challenge has been updated — your previous progress has been cleared.
                    </p>
                    <p class="mb-4">
                        {{ dailyMessage }}
                    </p>
                    <div class="d-flex flex-column flex-md-row align-items-center align-items-md-stretch justify-content-center gap-3 mb-4">
                        <button
                            v-for="{ mode } in DIFFICULTY_MODES"
                            :key="mode"
                            class="btn btn-outline-warning btn-lg py-3 daily-btn d-flex flex-column justify-content-center"
                            @click="beginChallenge(mode)"
                        >
                            <div class="fw-bold fs-5">
                                {{ challengeLabel }} {{ MODE_LABEL[mode] }}
                            </div>
                        </button>
                    </div>
                </template>

                <DailyCountdown
                    v-if="!activeEventSelection"
                    class="mb-5"
                />
                <hr class="mt-5 mb-5 text-warning-emphasis opacity-100">
                <p class="text-muted small mb-2">
                    There are currently <strong>{{ totalSongs }}</strong> songs from <strong>{{ totalShmups }}</strong> shmups loaded in!
                </p>
                <div>
                    <RouterLink to="/song-list">
                        View Full Song List
                    </RouterLink>
                </div>
            </div>
        </div>
    </main>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import { useQuiz } from '../composables/useQuiz';
import { QUIZ_SIZE, NOVICE_OPTION_COUNT, INTERMEDIATE_OPTION_COUNT } from '../quiz/buildQuiz';
import { MODE_LABEL, MODE_COLOR } from '../utils/modeStyle';
import {
    getProgress,
    hasStaleProgress,
    todaysChallengeId,
    replayChallengeId,
    PROGRESS_KEY,
} from '../storage/progressStorage';
import { useActiveEvent } from '../composables/useActiveEvent';
import { totalSongs, totalShmups } from '../data/games';
import { upcomingEventCountdown, missedEventWindow } from '../data/specialEvents';
import type { QuizMode } from '../types';
import DailyCountdown from '../components/DailyCountdown.vue';

const DIFFICULTY_MODES: { mode: QuizMode; subtitle: string }[] = [
    { mode: 'novice', subtitle: `Select from a list of ${NOVICE_OPTION_COUNT} games` },
    { mode: 'intermediate', subtitle: `Select from a list of ${INTERMEDIATE_OPTION_COUNT} games` },
    { mode: 'advanced', subtitle: 'Select from the whole list of games' },
];

const router = useRouter();
const { startQuiz, startDailyQuiz, startEventReplay, resumeDailyQuiz, resumeEventReplay } = useQuiz();
const { activeEventSelection, activeThemeEvent: activeEvent, setActiveEvent, clearActiveEvent } = useActiveEvent();

// The challenge on offer: a replay of the event the visitor opted into, or else today's.
const challengeId = computed(() => (
    activeEventSelection.value ? replayChallengeId(activeEventSelection.value) : todaysChallengeId
));

// Saved progress lives in localStorage, which Vue can't watch; bump this to re-read it.
const progressVersion = ref(0);
const challengeProgress = computed(() => {
    void progressVersion.value;
    return getProgress(challengeId.value);
});
const progressInvalidated = hasStaleProgress(todaysChallengeId);

const challengeLabel = computed(() => activeEvent.value?.name ?? 'Daily');
const challengeHeading = computed(() => `${challengeLabel.value} Challenge`);

const completedMessage = computed(() => (
    activeEvent.value ? `You've completed the ${activeEvent.value.name} challenge!` : "You've completed today's challenge!"
));
const inProgressMessage = computed(() => (
    activeEvent.value
        ? `You have an unfinished ${activeEvent.value.name} challenge — pick up where you left off!`
        : 'You have an unfinished daily challenge — pick up where you left off!'
));
const dailyMessage = computed(() => {
    if (activeEvent.value?.dailyMessage) return activeEvent.value.dailyMessage;
    if (activeEventSelection.value) return `Replaying the ${activeEvent.value?.name} challenge!`;
    return 'Once per day - challenge the same set of songs as everyone else!';
});

// Another tab may have saved progress.
function handleStorageChange(e: StorageEvent) {
    if (e.key === null || e.key === PROGRESS_KEY) progressVersion.value++;
}

onMounted(() => window.addEventListener('storage', handleStorageChange));
onUnmounted(() => window.removeEventListener('storage', handleStorageChange));

function begin(mode: QuizMode) {
    startQuiz(mode);
    router.push('/quiz');
}

function activateMissedEvent() {
    if (!missedEventWindow) return;
    setActiveEvent({ eventId: missedEventWindow.event.id, occurrenceDate: missedEventWindow.occurrenceDate });
}

function backToDaily() {
    clearActiveEvent();
}

function beginChallenge(mode: QuizMode) {
    // Progress can already exist if the quiz was started in another tab; show that rather than starting over.
    if (getProgress(challengeId.value)) {
        progressVersion.value++;
        return;
    }
    if (activeEventSelection.value) {
        startEventReplay(activeEventSelection.value, mode);
    } else {
        startDailyQuiz(mode);
    }
    router.push('/quiz');
}

// Continues the unfinished challenge ('quiz') or shows the finished one ('results').
function openChallenge(destination: 'quiz' | 'results') {
    const progress = getProgress(challengeId.value);
    const isFinished = !!progress && progress.answers.length >= QUIZ_SIZE;
    const resumed = !!progress && isFinished === (destination === 'results')
        && (activeEventSelection.value ? resumeEventReplay(activeEventSelection.value) : resumeDailyQuiz());
    if (resumed) {
        router.push(`/${destination}`);
    } else {
        // What's on screen is out of date (e.g. finished or cleared in another tab).
        progressVersion.value++;
    }
}
</script>

<style scoped lang="scss">
.daily-btn {
    box-shadow: var(--daily-glow);
    transition: box-shadow 0.2s ease;
    width: 230px;
    color: var(--bs-warning-text-emphasis);
    border-color: var(--bs-warning-text-emphasis);
}

.daily-btn:hover {
    box-shadow: var(--daily-glow-intense);
    color: var(--bs-warning-text-emphasis);
    background-color: var(--bs-warning-bg-subtle);
    border-color: var(--bs-warning-text-emphasis);
}

hr {
    box-shadow: var(--daily-glow);
}

// Always the usual daily gold, even while an event's own color is themeing the rest of the page.
.back-to-daily-link {
    color: var(--daily-gold-text-emphasis);
}
</style>
