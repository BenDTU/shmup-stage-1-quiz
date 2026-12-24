<template>
    <div
        class="answer-feedback"
        :style="{ '--feedback-color': isCorrect ? 'var(--ok)' : 'var(--bad)' }"
    >
        <component
            :is="isCorrect ? CircleCheck : CircleX"
            class="mt-0.5 size-5 shrink-0"
            :class="isCorrect ? 'text-ok' : 'text-bad'"
            aria-hidden="true"
        />
        <span>
            <strong>{{ label }}</strong>
            <template v-if="details">
                The song was <em>{{ details.songName }} from {{ details.gameName }}</em><template v-if="details.source"> ({{ details.source }} version)</template>.
                <template v-if="!isCorrect && details.guessedName">
                    You guessed: <em>{{ details.guessedName }}</em>.
                </template>
            </template>
        </span>
    </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { CircleCheck, CircleX } from '@lucide/vue';
import type { AdvancedFeedbackDetails } from '../types';
import { AnswerType } from '../types';

const props = defineProps<{
    answerType: AnswerType
    details?: AdvancedFeedbackDetails
}>();

const label = computed(() => {
    if (isCorrect.value) return 'Correct!';
    return isAlmostCorrect.value ? 'Almost!' : 'Incorrect.';
});

const isCorrect = computed(() => props.answerType === AnswerType.Correct);
const isAlmostCorrect = computed(() => props.answerType === AnswerType.AlmostCorrect);
</script>
