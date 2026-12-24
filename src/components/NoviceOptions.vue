<template>
    <div class="grid gap-3 md:grid-cols-2">
        <button
            v-for="(optionId, index) in options"
            :key="optionId"
            type="button"
            class="option"
            :class="{ 'pointer-events-none': isAnswered }"
            :data-state="optionState(optionId)"
            :aria-disabled="isAnswered ? 'true' : undefined"
            @click="handleSelect($event, optionId)"
        >
            <span
                class="font-display text-xl"
                aria-hidden="true"
            >{{ String.fromCharCode(65 + index) }}</span>
            <span class="flex flex-1 flex-col">
                <span class="font-bold">{{ gameName(optionId) }}</span>
                <span
                    v-if="isAnswered && optionId === correctId && songName"
                    class="text-sm text-muted"
                >
                    {{ songName }}<template v-if="source">
                        ({{ source }} version)
                    </template>
                </span>
            </span>
            <!-- A mark as well as a color, so right and wrong don't rely on color alone. -->
            <template v-if="optionState(optionId) === 'correct'">
                <Check
                    class="size-5 shrink-0 text-ok"
                    aria-hidden="true"
                />
                <span class="sr-only">Correct answer</span>
            </template>
            <template v-else-if="optionState(optionId) === 'wrong'">
                <X
                    class="size-5 shrink-0 text-bad"
                    aria-hidden="true"
                />
                <span class="sr-only">Your guess</span>
            </template>
        </button>
    </div>
</template>

<script setup lang="ts">
import { Check, X } from '@lucide/vue';
import { gameName } from '../utils/gameNames';

const props = defineProps<{
    options: number[]
    modelValue: number | null
    isAnswered: boolean
    correctId: number
    answeredId?: number
    songName?: string
    source?: string
}>();

const emit = defineEmits<{
    'update:modelValue': [id: number]
    'submit': [id: number, viaKeyboard: boolean]
}>();

function optionState(optionId: number): 'idle' | 'selected' | 'correct' | 'wrong' {
    if (!props.isAnswered) {
        return optionId === props.modelValue ? 'selected' : 'idle';
    }
    if (optionId === props.correctId) return 'correct';
    if (optionId === props.answeredId) return 'wrong';
    return 'idle';
}

function handleSelect(event: MouseEvent, optionId: number) {
    if (props.isAnswered) return;
    emit('update:modelValue', optionId);
    emit('submit', optionId, event.detail === 0);
}
</script>
