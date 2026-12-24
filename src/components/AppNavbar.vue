<template>
    <header class="sticky top-0 z-30 border-b-(length:--border-w) border-line bg-bg">
        <nav class="mx-auto flex max-w-[72.5rem] items-center gap-6 px-4 py-2 md:px-6">
            <RouterLink
                to="/"
                class="inline-flex min-h-11 items-center gap-3 font-display text-ink no-underline"
            >
                <ShipIcon class="size-6 shrink-0" />
                <span class="uppercase">Shmup Stage 1 Quiz</span>
            </RouterLink>

            <NavLinks class="max-md:hidden" />

            <!-- Below the md breakpoint the links live in a slide-in panel. -->
            <DialogRoot v-model:open="isMenuOpen">
                <DialogTrigger
                    class="ml-auto inline-flex size-11 items-center justify-center md:hidden"
                    aria-label="Toggle navigation"
                >
                    <Menu aria-hidden="true" />
                </DialogTrigger>
                <DialogPortal>
                    <DialogOverlay class="fixed inset-0 z-40 bg-black/60" />
                    <DialogContent
                        class="fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col gap-4 overflow-y-auto border-r-(length:--border-w) border-line bg-bg p-4"
                        :aria-describedby="undefined"
                    >
                        <div class="flex items-center justify-between gap-2">
                            <DialogTitle class="font-display uppercase">
                                Shmup Stage 1 Quiz
                            </DialogTitle>
                            <DialogClose
                                class="inline-flex size-11 shrink-0 items-center justify-center"
                                aria-label="Close"
                            >
                                <X aria-hidden="true" />
                            </DialogClose>
                        </div>
                        <NavLinks @navigate="isMenuOpen = false" />
                    </DialogContent>
                </DialogPortal>
            </DialogRoot>
        </nav>
    </header>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue';
import { RouterLink } from 'vue-router';
import {
    DialogClose,
    DialogContent,
    DialogOverlay,
    DialogPortal,
    DialogRoot,
    DialogTitle,
    DialogTrigger,
} from 'reka-ui';
import { Menu, X } from '@lucide/vue';
import NavLinks from './NavLinks.vue';
import ShipIcon from './icons/ShipIcon.vue';

const isMenuOpen = ref(false);

// The panel only exists below the md breakpoint, so close it if the window grows past that.
let wideScreen: MediaQueryList | undefined;

function onWidthChange(event: MediaQueryListEvent) {
    if (event.matches) isMenuOpen.value = false;
}

onMounted(() => {
    wideScreen = window.matchMedia('(min-width: 48rem)');
    wideScreen.addEventListener('change', onWidthChange);
});

onBeforeUnmount(() => wideScreen?.removeEventListener('change', onWidthChange));
</script>
