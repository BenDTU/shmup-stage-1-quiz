<template>
    <nav class="navbar navbar-expand-md sticky-top border-bottom bg-body">
        <div class="container">
            <RouterLink
                class="navbar-brand"
                to="/"
                @click="offcanvas?.hide()"
            >
                <i
                    class="bi bi-controller"
                    aria-hidden="true"
                />
                <span class="visually-hidden">Home</span>
            </RouterLink>

            <button
                ref="togglerRef"
                class="navbar-toggler border-0"
                type="button"
                :aria-expanded="isMenuOpen"
                aria-controls="navOffcanvas"
                aria-label="Toggle navigation"
                @click="offcanvas?.toggle(togglerRef!)"
            >
                <span class="navbar-toggler-icon" />
            </button>

            <!-- Below the md breakpoint this is a slide-in panel; from md up it's the plain inline navbar. -->
            <div
                id="navOffcanvas"
                ref="panelRef"
                class="offcanvas-md offcanvas-start flex-grow-1"
                tabindex="-1"
                aria-labelledby="navOffcanvasLabel"
            >
                <div class="offcanvas-header">
                    <h5
                        id="navOffcanvasLabel"
                        class="offcanvas-title"
                    >
                        <i
                            class="bi bi-controller me-1"
                            aria-hidden="true"
                            role="presentation"
                        />Shmup Stage 1 Quiz
                    </h5>
                    <button
                        type="button"
                        class="btn-close text-reset"
                        aria-label="Close"
                        data-bs-dismiss="offcanvas"
                        data-bs-target="#navOffcanvas"
                    />
                </div>
                <div class="offcanvas-body d-flex flex-column flex-md-row align-items-md-center">
                    <ul class="navbar-nav me-auto mb-2 mb-md-0">
                        <li class="nav-item">
                            <RouterLink
                                class="nav-link icon-link"
                                :class="{ active: isPlayActive }"
                                to="/"
                                @click="offcanvas?.hide()"
                            >
                                <i
                                    class="bi bi-play-fill lh-1 d-md-none"
                                    aria-hidden="true"
                                />Play
                            </RouterLink>
                        </li>
                        <li class="nav-item">
                            <RouterLink
                                class="nav-link icon-link"
                                active-class="active"
                                to="/song-list"
                                @click="offcanvas?.hide()"
                            >
                                <i
                                    class="bi bi-music-note-list lh-1 d-md-none"
                                    aria-hidden="true"
                                />Song List
                            </RouterLink>
                        </li>
                    </ul>
                    <ul class="navbar-nav mt-auto mt-md-0 align-items-md-center">
                        <li class="nav-item">
                            <a
                                href="https://github.com/BenDTU/shmup-stage-1-quiz"
                                target="_blank"
                                rel="noopener noreferrer"
                                class="nav-link icon-link"
                                aria-label="GitHub repository"
                            >
                                <i
                                    class="bi bi-github lh-1"
                                    aria-hidden="true"
                                />
                                <span class="d-md-none">GitHub</span>
                            </a>
                        </li>
                        <li
                            class="d-flex align-items-center"
                            role="presentation"
                            aria-hidden="true"
                        >
                            <hr
                                class="navbar-divider w-100 d-md-none my-2"
                                aria-hidden="true"
                            >
                            <div
                                class="navbar-divider vr d-none d-md-inline-block mx-2"
                                aria-hidden="true"
                            />
                        </li>
                        <li class="nav-item">
                            <button
                                type="button"
                                class="nav-link icon-link"
                                :aria-label="isDark ? 'Switch to light mode' : 'Switch to dark mode'"
                                :title="isDark ? 'Switch to light mode' : 'Switch to dark mode'"
                                @click="toggleDark"
                            >
                                <i
                                    :class="['lh-1', isDark ? 'bi bi-sun' : 'bi bi-moon']"
                                    aria-hidden="true"
                                />
                                <span class="d-md-none">{{ isDark ? 'Light mode' : 'Dark mode' }}</span>
                            </button>
                        </li>
                    </ul>
                </div>
            </div>
        </div>
    </nav>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount } from 'vue';
import { RouterLink, useRoute } from 'vue-router';
import Offcanvas from 'bootstrap/js/src/offcanvas.js';
import { useDarkMode } from '../composables/useDarkMode';

const { isDark, toggleDark } = useDarkMode();
const route = useRoute();
const isPlayActive = computed(() => !route.path.startsWith('/song-list'));

// Bootstrap's own offcanvas does the work (backdrop, focus trap, Escape, scroll lock, closing when
// the window grows past the md breakpoint); this only mirrors its open state for aria-expanded.
const togglerRef = ref<HTMLButtonElement | null>(null);
const panelRef = ref<HTMLElement | null>(null);
const isMenuOpen = ref(false);
let offcanvas: Offcanvas | undefined;

function onShow() {
    isMenuOpen.value = true;
}

function onHidden() {
    isMenuOpen.value = false;
    togglerRef.value?.focus();
}

onMounted(() => {
    const panel = panelRef.value!;
    offcanvas = Offcanvas.getOrCreateInstance(panel);
    panel.addEventListener('show.bs.offcanvas', onShow);
    panel.addEventListener('hidden.bs.offcanvas', onHidden);
});

onBeforeUnmount(() => {
    panelRef.value?.removeEventListener('show.bs.offcanvas', onShow);
    panelRef.value?.removeEventListener('hidden.bs.offcanvas', onHidden);
    offcanvas?.dispose();
});
</script>
