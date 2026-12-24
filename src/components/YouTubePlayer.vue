<template>
    <div class="relative aspect-video overflow-hidden rounded-(--radius) border-(length:--border-w) border-line bg-(--screen-bg)">
        <!-- One-time Start overlay — only shown before the user's first
         audio interaction. The iframe behind it is already playing the
         video muted (muted autoplay is permitted by every browser).
         Clicking Play sends an unMute command via postMessage inside the
         gesture, which transfers user activation into the iframe and
         allows Safari (and all other browsers) to enable audio. -->
        <div
            v-if="!audioUnlocked"
            :class="overlayClass"
        >
            <button
                class="btn min-h-14 px-8 font-display text-2xl"
                :class="daily ? 'border-(--challenge-bright) text-(--challenge-bright) shadow-[0_0_18px_var(--challenge-bright)] hover:bg-white/10' : 'border-current hover:bg-white/10'"
                type="button"
                @click="startAudio"
            >
                {{ resuming ? 'Resume!' : 'Start!' }}
            </button>
        </div>
        <!-- Spoiler overlay — shown while the answer is still hidden -->
        <div
            v-else-if="hidden"
            :class="overlayClass"
        >
            <div
                class="bars mb-3"
                aria-hidden="true"
            >
                <span
                    v-for="bar in 11"
                    :key="bar"
                />
            </div>
            <p class="flex items-center gap-2 font-display text-xl">
                <Music
                    class="size-5"
                    aria-hidden="true"
                /> Now Playing…
            </p>
            <p class="mb-2 text-sm text-(--screen-muted)">
                {{ currentQuote }}
            </p>
            <button
                class="btn border-current text-sm hover:bg-white/10"
                type="button"
                @click="restartAudio"
            >
                <span
                    class="inline-flex"
                    :class="{ 'spin-once': restartSpinning }"
                    @animationend="onRestartAnimationEnd"
                >
                    <RotateCcw
                        class="size-4"
                        aria-hidden="true"
                    />
                </span> Restart
            </button>
        </div>
        <!-- src is managed imperatively (onMounted + watcher + startAudio).
         No :key so the same element — and its user-activation state —
         persists for every question without a src reload. -->
        <iframe
            ref="iframeRef"
            class="absolute inset-0 size-full"
            src=""
            title="Stage 1 theme"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowfullscreen
        />
    </div>
</template>

<script setup lang="ts">
import { computed, ref, watch, onMounted, onUnmounted, nextTick } from 'vue';
import { Music, RotateCcw } from '@lucide/vue';

const props = defineProps<{
    videoId: string
    startTime?: number
    endTime?: number
    hidden?: boolean
    resuming?: boolean
    daily?: boolean
    quote?: string
}>();

const emit = defineEmits<{
    (e: 'audioUnlocked'): void
}>();

// Covers the video while leaving the iframe underneath fully active, so autoplay=1 is honoured.
// The screen is dark in both light and dark mode.
const overlayClass = 'absolute inset-0 z-10 flex flex-col items-center justify-center bg-(--screen-bg) text-center text-(--screen-ink)';

const iframeRef = ref<HTMLIFrameElement | null>(null);

// Whether the user has performed the one-time audio-unlock interaction.
// Component-level: persists while the quiz view is mounted; automatically
// resets when the user navigates away (component is destroyed).
const audioUnlocked = ref(false);

// Muted autoplay is permitted by every browser including Safari.
// enablejsapi=1 lets us send postMessage commands (unMute, loadVideoById)
// to the running player without ever changing the iframe's src again.
// origin= is required by the IFrame Player API so postMessage commands
// (seekTo, unMute, loadVideoById) are accepted when deployed.
const embedSrc = computed(() => {
    const start = props.startTime ?? 0;
    const origin =
        typeof window !== 'undefined'
            ? `&origin=${encodeURIComponent(window.location.origin)}`
            : '';
    return `https://www.youtube-nocookie.com/embed/${props.videoId}?autoplay=1&mute=1&enablejsapi=1&start=${start}&rel=0&modestbranding=1${origin}`;
});

// Send a postMessage command to the YouTube player.
function sendCommand(func: string, args: unknown[] = []) {
    iframeRef.value?.contentWindow?.postMessage(
        JSON.stringify({ event: 'command', func, args }),
        'https://www.youtube-nocookie.com',
    );
}

// Stop timer: when endTime is set, pause the video when it is reached.
let stopTimer: ReturnType<typeof setTimeout> | null = null;

function clearStopTimer() {
    if (stopTimer !== null) {
        clearTimeout(stopTimer);
        stopTimer = null;
    }
}

function scheduleStop() {
    clearStopTimer();
    if (!props.endTime || !audioUnlocked.value) return;
    const duration = (props.endTime - (props.startTime ?? 0)) * 1000;
    if (duration <= 0) return;
    stopTimer = setTimeout(() => {
        sendCommand('pauseVideo');
    }, duration);
}

onUnmounted(() => {
    clearStopTimer();
});

const currentQuote = computed(() => props.quote ?? '');

// Start the first video playing silently so the player is active
// by the time the user clicks Play.
onMounted(() => {
    if (iframeRef.value) {
        iframeRef.value.src = embedSrc.value;
    }
});

// When the question changes:
// • If audio is already unlocked, use loadVideoById so the same player
//   instance (and its user-activation state) is reused — no src reload.
// • Otherwise reload the iframe for a fresh muted-autoplay start.
// Watching the start/end times as well as the video means two consecutive questions that share
// a video but start at different points still seek to the right place.
watch(() => [props.videoId, props.startTime, props.endTime], () => {
    clearStopTimer();
    if (audioUnlocked.value) {
        sendCommand('loadVideoById', [props.videoId, props.startTime ?? 0]);
        scheduleStop();
    } else if (iframeRef.value) {
        iframeRef.value.src = embedSrc.value;
    }
}, { flush: 'post' });

function startAudio() {
    // Seek back to the configured start time before unmuting, so the
    // listener always hears the track from the beginning regardless of
    // how long the silent pre-roll has been running.
    // Calling postMessage inside the click handler transfers user
    // activation into the iframe — the mechanism Safari requires to
    // permit audio on a muted embed.
    sendCommand('seekTo', [props.startTime ?? 0, true]);
    sendCommand('unMute');
    audioUnlocked.value = true;
    emit('audioUnlocked');
    scheduleStop();
}

const restartSpinning = ref(false);

function restartAudio() {
    sendCommand('seekTo', [props.startTime ?? 0, true]);
    sendCommand('unMute');
    sendCommand('playVideo');
    scheduleStop();
    // Retrigger the spin animation: remove then re-add the class via a tick
    restartSpinning.value = false;
    nextTick(() => { restartSpinning.value = true; });
}

function onRestartAnimationEnd() {
    restartSpinning.value = false;
}
</script>

<style scoped>
/* Animated sound bars */
.bars {
    display: flex;
    align-items: flex-end;
    gap: 6px;
    height: 48px;
}

.bars span {
    width: 8px;
    height: 24px;
    background: var(--screen-bar);
    animation: bounce 1.2s ease-in-out infinite;
}

.bars span:nth-child(3n + 2) { height: 40px; animation-delay: 0.15s; }
.bars span:nth-child(3n) { height: 32px; animation-delay: 0.3s; }
.bars span:nth-child(4n) { height: 48px; animation-delay: 0.1s; }
.bars span:nth-child(5n) { height: 20px; animation-delay: 0.25s; }

@keyframes bounce {
    0%, 100% { transform: scaleY(0.4); }
    50% { transform: scaleY(1); }
}

/* One-shot anticlockwise spin for the restart icon */
.spin-once {
    animation: spin-ccw 0.5s ease-in-out;
}

@keyframes spin-ccw {
    from { transform: rotate(0deg); }
    to { transform: rotate(-360deg); }
}
</style>
