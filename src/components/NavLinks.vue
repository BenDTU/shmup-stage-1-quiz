<template>
    <div class="flex flex-1 flex-col gap-1 md:flex-row md:items-center md:gap-6">
        <RouterLink
            to="/"
            :class="[linkClass, isPlayActive ? activeClass : 'text-muted']"
            :aria-current="route.path === '/' ? 'page' : undefined"
            @click="emit('navigate')"
        >
            <Play
                class="size-4 md:hidden"
                aria-hidden="true"
            />Play
        </RouterLink>
        <RouterLink
            to="/song-list"
            :class="[linkClass, isPlayActive ? 'text-muted' : activeClass]"
            @click="emit('navigate')"
        >
            <ListMusic
                class="size-4 md:hidden"
                aria-hidden="true"
            />Song List
        </RouterLink>

        <span class="mt-auto md:mt-0 md:flex-1" />

        <!-- TEMPORARY: compare the two candidate looks (see useDesign.ts). -->
        <button
            type="button"
            class="btn btn-outline text-sm"
            :title="`Switch to look ${design === 'attract' ? 'B (Pocket)' : 'A (Attract Mode)'}`"
            @click="toggleDesign"
        >
            Look {{ design === 'attract' ? 'A' : 'B' }} ⇄
        </button>
        <a
            href="https://github.com/BenDTU/shmup-stage-1-quiz"
            target="_blank"
            rel="noopener noreferrer"
            :class="[linkClass, 'text-muted']"
            aria-label="GitHub repository"
        >
            <GitHubIcon class="size-5" />
            <span class="md:hidden">GitHub</span>
        </a>
        <button
            type="button"
            :class="[linkClass, 'text-muted']"
            :aria-label="isDark ? 'Switch to light mode' : 'Switch to dark mode'"
            :title="isDark ? 'Switch to light mode' : 'Switch to dark mode'"
            @click="toggleDark"
        >
            <component
                :is="isDark ? Sun : Moon"
                class="size-5"
                aria-hidden="true"
            />
            <span class="md:hidden">{{ isDark ? 'Light mode' : 'Dark mode' }}</span>
        </button>
    </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { RouterLink, useRoute } from 'vue-router';
import { ListMusic, Moon, Play, Sun } from '@lucide/vue';
import GitHubIcon from './icons/GitHubIcon.vue';
import { useDarkMode } from '../composables/useDarkMode';
import { useDesign } from '../composables/useDesign';

const emit = defineEmits<{ navigate: [] }>();

const { isDark, toggleDark } = useDarkMode();
const { design, toggleDesign } = useDesign();
const route = useRoute();
const isPlayActive = computed(() => !route.path.startsWith('/song-list'));

const linkClass = 'inline-flex min-h-11 items-center gap-2 no-underline';
const activeClass = 'font-bold text-ink md:shadow-[inset_0_-3px_0_var(--challenge)]';
</script>
