<template>
    <div class="flex flex-wrap items-center justify-center gap-2">
        <!-- Constrained by height only so the gif keeps its natural aspect ratio. -->
        <img
            v-for="n in REPEAT"
            :key="n"
            :src="CIRNO_GIF_URL"
            alt="Cirno"
            class="h-30 w-auto"
            loading="lazy"
            decoding="async"
        >
    </div>
</template>

<script setup lang="ts">
// Cirno Day (Sep 9) flourish shown on the results page below "Happy Cirno Day!".
// Wired up via the `resultsExtra` field on the event in `src/data/specialEvents.ts`.
const CIRNO_GIF_URL = 'https://media.tenor.com/h6r2C_HGamMAAAAi/cirno-touhou.gif';
const REPEAT = 3;
</script>
