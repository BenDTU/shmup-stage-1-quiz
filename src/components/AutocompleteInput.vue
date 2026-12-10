<template>
    <div class="position-relative">
        <input
            ref="inputRef"
            type="text"
            class="form-control"
            placeholder="Type to search for a game…"
            :value="inputText"
            :disabled="disabled"
            role="combobox"
            autocomplete="off"
            autocorrect="off"
            spellcheck="false"
            aria-haspopup="listbox"
            :aria-controls="showList ? listboxId : undefined"
            aria-autocomplete="list"
            :aria-expanded="showList"
            :aria-activedescendant="activeOptionId"
            @input="onInput"
            @focus="isOpen = true"
            @blur="onBlur"
            @keydown="onKeydown"
        >
        <ul
            v-if="showList"
            :id="listboxId"
            role="listbox"
            tabindex="-1"
            class="list-group position-absolute w-100 autocomplete-dropdown shadow"
        >
            <li
                v-for="(item, index) in items"
                :id="optionId(item.id)"
                :key="item.id"
                role="option"
                class="list-group-item list-group-item-action"
                :class="{
                    disabled: item.unavailable,
                    highlighted: !item.unavailable && index === highlightedIndex,
                }"
                :aria-selected="!item.unavailable && index === highlightedIndex"
                :aria-disabled="item.unavailable ? true : undefined"
                @mouseenter="highlight(index)"
                @mousedown.prevent="select(item)"
            >
                {{ item.displayName }}
                <span
                    v-if="item.unavailable"
                    class="ms-2 badge text-bg-secondary"
                >
                    {{ item.unavailable }}
                </span>
            </li>
        </ul>
    </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick, useId, onBeforeUnmount } from 'vue';
import { games, aliasesOf } from '../data/games';

const props = defineProps<{
    /**
     * The selected game id, or null. The typed text is owned by this component and the selection
     * is derived from it, so this is only ever reported (via v-model), not pushed back into the box.
     */
    modelValue: number | null
    /** Games already asked this quiz: listed, but not selectable. */
    disabledGameIds: Set<number>
    /** Games from a series that has used up its allowance: listed, but not selectable. */
    seriesLimitedGameIds?: Set<number>
    disabled?: boolean
}>();

const emit = defineEmits<{
    'update:modelValue': [value: number | null]
    submit: []
}>();

interface SearchableGame {
    id: number
    name: string
    aliases: string[]
}

// Built once: the game list doesn't change while the page is open.
const searchable: SearchableGame[] = games.map((game) => ({ id: game.id, name: game.name, aliases: aliasesOf(game) }));

// An alias is searchable and selectable both on its own and in the "Name (Alias)" form that picking it fills in.
const aliasLabel = (game: SearchableGame, alias: string) => `${game.name} (${alias})`;

interface Item {
    id: number
    displayName: string
    /** Why the game can't be picked (shown as a badge), if it can't. */
    unavailable: string | null
}

function unavailableReason(id: number): string | null {
    if (props.disabledGameIds.has(id)) return 'Already played';
    if (props.seriesLimitedGameIds?.has(id)) return 'Series limit reached';
    return null;
}

const instanceId = useId();
const listboxId = `autocomplete-listbox-${instanceId}`;
const optionId = (gameId: number) => `autocomplete-option-${instanceId}-${gameId}`;

const inputRef = ref<HTMLInputElement | null>(null);
const inputText = ref(games.find((g) => g.id === props.modelValue)?.name ?? '');
const isOpen = ref(false);
const highlightedIndex = ref(-1);

defineExpose({
    focus: () => inputRef.value?.focus(),
});

const items = computed<Item[]>(() => {
    const query = inputText.value.toLowerCase().trim();
    const result: Item[] = [];
    for (const game of searchable) {
        let displayName = game.name;
        if (query && !game.name.toLowerCase().includes(query)) {
            const alias = game.aliases.find((a) => a.toLowerCase().includes(query) || aliasLabel(game, a).toLowerCase().includes(query));
            if (alias === undefined) continue;
            displayName = aliasLabel(game, alias);
        }
        result.push({ id: game.id, displayName, unavailable: unavailableReason(game.id) });
    }
    return result;
});

const showList = computed(() => isOpen.value && items.value.length > 0);
const activeOptionId = computed(() => {
    const item = items.value[highlightedIndex.value];
    return showList.value && item ? optionId(item.id) : undefined;
});

// The game the text exactly names (its name, or "Name (Alias)"), if it can be picked.
const selectedId = computed<number | null>(() => {
    const text = inputText.value.toLowerCase().trim();
    const game = searchable.find((g) => g.name.toLowerCase() === text || g.aliases.some((a) => aliasLabel(g, a).toLowerCase() === text));
    return game && !unavailableReason(game.id) ? game.id : null;
});

// Sync, so a submit in the same tick as a keystroke already sees the selection.
watch(selectedId, (id) => emit('update:modelValue', id), { immediate: true, flush: 'sync' });

function close() {
    isOpen.value = false;
    highlightedIndex.value = -1;
}

function select(item: Item) {
    if (item.unavailable) return;
    inputText.value = item.displayName;
    close();
}

function scrollHighlightedIntoView() {
    const item = items.value[highlightedIndex.value];
    if (item) document.getElementById(optionId(item.id))?.scrollIntoView({ block: 'nearest' });
}

function highlight(index: number) {
    if (!items.value[index]?.unavailable) highlightedIndex.value = index;
}

// Moves the highlight to the next selectable option in the given direction, if there is one.
function moveHighlight(step: 1 | -1) {
    let index = highlightedIndex.value + step;
    while (items.value[index]?.unavailable) index += step;
    if (items.value[index]) {
        highlightedIndex.value = index;
        nextTick(scrollHighlightedIntoView);
    }
}

function onInput(event: Event) {
    inputText.value = (event.target as HTMLInputElement).value;
    isOpen.value = true;
    highlightedIndex.value = items.value.findIndex((item) => !item.unavailable);
    nextTick(scrollHighlightedIntoView);
}

// Delayed so that a click on an option (which blurs the input first) still lands.
let blurTimer: ReturnType<typeof setTimeout> | undefined;
function onBlur() {
    blurTimer = setTimeout(close, 150);
}
onBeforeUnmount(() => clearTimeout(blurTimer));

function onKeydown(event: KeyboardEvent) {
    if (!isOpen.value) {
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            isOpen.value = true;
        } else if (event.key === 'Enter') {
            event.preventDefault();
            emit('submit');
        }
        return;
    }

    switch (event.key) {
        case 'ArrowDown':
            event.preventDefault();
            moveHighlight(1);
            break;
        case 'ArrowUp':
            event.preventDefault();
            moveHighlight(-1);
            break;
        case 'Enter': {
            event.preventDefault();
            const highlighted = items.value[highlightedIndex.value];
            const selectable = items.value.filter((item) => !item.unavailable);
            if (highlighted) {
                select(highlighted);
            } else if (selectable.length === 1) {
                select(selectable[0]!);
            } else {
                emit('submit');
            }
            break;
        }
        case 'Escape':
        case 'Tab':
            close();
            break;
    }
}
</script>

<style scoped lang="scss">
.autocomplete-dropdown {
  top: 100%;
  z-index: 1000;
  max-height: 280px;
  overflow-y: auto;
  background-color: var(--bs-body-bg);
  border: var(--bs-list-group-border-width) solid var(--bs-list-group-border-color);

  .list-group-item {
    border-inline: none;
  }

  .list-group-item:first-child {
    border-top: none;
  }

  .list-group-item:last-child {
    border-bottom: none;
  }
}

.list-group-item.highlighted {
  color: var(--bs-list-group-action-hover-color);
  background-color: var(--bs-list-group-action-hover-bg);
}

.list-group-item.disabled {
  pointer-events: none;
  opacity: 0.5;
}
</style>
