<template>
    <main class="home mx-auto flex w-full max-w-[72.5rem] flex-col gap-10 px-4 py-10 md:px-6 md:py-14">
        <header class="flex flex-col gap-4">
            <h1
                v-if="design === 'pocket'"
                class="text-4xl uppercase md:text-6xl"
            >
                Shmup<br>Stage 1 Quiz
            </h1>
            <h1
                v-else
                class="text-4xl md:text-6xl"
            >
                How well do you know<br class="max-md:hidden">
                your <span class="text-challenge">stage 1</span> themes?
            </h1>
            <p class="max-w-2xl text-lg text-muted [[data-design=pocket]_&]:mx-auto">
                Think you know your shmups? How many can you pick from their stage 1 song? Test your knowledge with a random set of <strong class="text-ink">{{ QUIZ_SIZE }}</strong> tracks.
            </p>
        </header>

        <div class="home-columns">
            <section class="flex flex-1 flex-col gap-4">
                <h2 class="text-xl uppercase">
                    Choose your difficulty
                </h2>
                <div class="mode-list">
                    <button
                        v-for="({ mode, subtitle }, index) in DIFFICULTY_MODES"
                        :key="mode"
                        type="button"
                        class="mode-option"
                        @click="begin(mode)"
                    >
                        <span
                            class="mode-cursor pocket-only"
                            aria-hidden="true"
                        >▶</span>
                        <span
                            class="attract-only w-11 font-display text-3xl"
                            :class="MODE_TEXT[mode]"
                            aria-hidden="true"
                        >{{ index + 1 }}P</span>
                        <span class="flex flex-1 flex-col gap-1">
                            <span
                                class="font-display text-2xl"
                                :class="MODE_TEXT[mode]"
                            >{{ MODE_LABEL[mode] }}</span>
                            <span class="text-muted">{{ subtitle }}</span>
                        </span>
                        <span
                            class="attract-only flex gap-1.5"
                            :class="MODE_TEXT[mode]"
                            aria-hidden="true"
                        >
                            <span
                                v-for="pip in DIFFICULTY_MODES.length"
                                :key="pip"
                                class="h-3.5 w-2.5 bg-current max-sm:hidden"
                                :class="{ 'opacity-25': pip > index + 1 }"
                            />
                        </span>
                    </button>
                </div>
            </section>

            <div class="flex flex-col gap-4 lg:[[data-design=attract]_&]:w-[26rem]">
                <p v-if="activeEventSelection">
                    <a
                        href="#"
                        class="font-semibold text-daily"
                        @click.prevent="backToDaily"
                    >Back to Daily</a>
                </p>
                <p v-else-if="missedEventWindow">
                    <a
                        href="#"
                        class="font-semibold"
                        :style="{ color: accentColor(missedEventWindow.event.themeColor) }"
                        @click.prevent="activateMissedEvent"
                    >I missed {{ missedEventWindow.event.name }}!</a>
                </p>
                <p
                    v-else-if="upcomingEventCountdown"
                    class="font-semibold"
                    :style="{ color: accentColor(upcomingEventCountdown.themeColor) }"
                >
                    {{ upcomingEventCountdown.daysUntil }} day{{ upcomingEventCountdown.daysUntil === 1 ? '' : 's' }} until {{ upcomingEventCountdown.name }}!
                </p>

                <section class="challenge-panel panel panel-challenge flex flex-1 flex-col gap-4 p-6">
                    <h2 class="text-2xl text-challenge uppercase">
                        {{ challengeHeading }}
                    </h2>

                    <!-- Finished state -->
                    <template v-if="challengeProgress && challengeProgress.answers.length === QUIZ_SIZE">
                        <p>{{ completedMessage }}</p>
                        <button
                            type="button"
                            class="btn btn-challenge min-h-14"
                            @click="openChallenge('results')"
                        >
                            View Full Results
                        </button>
                    </template>

                    <!-- In-progress state -->
                    <template v-else-if="challengeProgress">
                        <p>{{ inProgressMessage }}</p>
                        <button
                            type="button"
                            class="btn btn-challenge min-h-14"
                            @click="openChallenge('quiz')"
                        >
                            Resume {{ challengeLabel }} {{ MODE_LABEL[challengeProgress.mode] }}
                        </button>
                    </template>

                    <!-- Default: no progress -->
                    <template v-else>
                        <p
                            v-if="progressInvalidated && !activeEventSelection"
                            class="text-sm text-challenge"
                        >
                            Today's daily challenge has been updated — your previous progress has been cleared.
                        </p>
                        <p>{{ dailyMessage }}</p>
                        <div class="flex flex-col gap-2.5">
                            <button
                                v-for="{ mode } in DIFFICULTY_MODES"
                                :key="mode"
                                type="button"
                                class="btn btn-challenge min-h-14"
                                @click="beginChallenge(mode)"
                            >
                                {{ challengeLabel }} {{ MODE_LABEL[mode] }}
                            </button>
                        </div>
                    </template>

                    <DailyCountdown
                        v-if="!activeEventSelection"
                        class="mt-auto border-t-2 border-dashed border-current/30 pt-3"
                    />
                </section>
            </div>
        </div>

        <footer class="flex flex-wrap justify-between gap-3 border-t-(length:--border-w) border-line pt-5 text-muted [[data-design=pocket]_&]:justify-center">
            <span>There are currently <strong class="text-ink">{{ totalSongs }}</strong> songs from <strong class="text-ink">{{ totalShmups }}</strong> shmups loaded in!</span>
            <RouterLink to="/song-list">
                View Full Song List
            </RouterLink>
        </footer>
    </main>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import { useQuiz } from '../composables/useQuiz';
import { QUIZ_SIZE, NOVICE_OPTION_COUNT, INTERMEDIATE_OPTION_COUNT } from '../quiz/buildQuiz';
import { MODE_LABEL, MODE_TEXT } from '../utils/modeStyle';
import {
    getProgress,
    hasStaleProgress,
    todaysChallengeId,
    replayChallengeId,
    PROGRESS_KEY,
} from '../storage/progressStorage';
import { useActiveEvent } from '../composables/useActiveEvent';
import { useDesign } from '../composables/useDesign';
import { totalSongs, totalShmups } from '../data/games';
import { upcomingEventCountdown, missedEventWindow, type AccentColor } from '../data/specialEvents';
import type { QuizMode } from '../types';
import DailyCountdown from '../components/DailyCountdown.vue';

const DIFFICULTY_MODES: { mode: QuizMode; subtitle: string }[] = [
    { mode: 'novice', subtitle: `Select from a list of ${NOVICE_OPTION_COUNT} games` },
    { mode: 'intermediate', subtitle: `Select from a list of ${INTERMEDIATE_OPTION_COUNT} games` },
    { mode: 'advanced', subtitle: 'Select from the whole list of games' },
];

const router = useRouter();
const { design } = useDesign();

// An event's own color, for the links about it that show before the page takes that color on.
const accentColor = (color?: AccentColor) => `var(--${color ?? 'gold'})`;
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
