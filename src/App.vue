<template>
    <Analytics />
    <AppNavbar />
    <RouterView />
</template>

<script setup lang="ts">
import { watchEffect } from 'vue';
import { RouterView } from 'vue-router';
import { Analytics } from '@vercel/analytics/vue';
import AppNavbar from './components/AppNavbar.vue';
import { useActiveEvent } from './composables/useActiveEvent';

const { activeThemeEvent } = useActiveEvent();

// Reactive so toggling an event replay on/off (see HomeView) re-themes the whole app
// immediately, without a page reload.
watchEffect(() => {
    const accent = activeThemeEvent.value?.themeColor;
    if (accent) document.documentElement.setAttribute('data-accent', accent);
    else document.documentElement.removeAttribute('data-accent');
});
</script>
