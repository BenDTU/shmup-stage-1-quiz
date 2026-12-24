import { readonly, ref, watchEffect } from 'vue';
import { readString, writeString } from '../storage/safeStorage';

// TEMPORARY: lets the two candidate looks be compared side by side. Once one is chosen, delete
// this file, the switch button in NavLinks.vue and the losing look's styles in main.css.
export type Design = 'attract' | 'pocket';

const STORAGE_KEY = 'shmup-quiz-design';

const isDesign = (value: string | null): value is Design => value === 'attract' || value === 'pocket';

// `?design=pocket` (or `attract`) picks a look and remembers it, so either can be linked to.
function getInitialDesign(): Design {
    const requested = new URLSearchParams(window.location.search).get('design');
    if (isDesign(requested)) {
        writeString(STORAGE_KEY, requested);
        return requested;
    }
    const stored = readString(STORAGE_KEY);
    return isDesign(stored) ? stored : 'attract';
}

const design = ref(getInitialDesign());

watchEffect(() => {
    document.documentElement.setAttribute('data-design', design.value);
});

export function useDesign() {
    function toggleDesign() {
        design.value = design.value === 'attract' ? 'pocket' : 'attract';
        writeString(STORAGE_KEY, design.value);
    }

    return { design: readonly(design), toggleDesign };
}
