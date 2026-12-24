<template>
    <main class="mx-auto flex w-full max-w-[60rem] flex-col gap-6 px-4 py-10 md:px-6">
        <header class="flex flex-wrap items-end justify-between gap-3">
            <h1 class="text-4xl uppercase md:text-5xl">
                Song List
            </h1>
            <p class="text-muted">
                There are currently <strong class="text-ink">{{ totalSongs }}</strong> songs from <strong class="text-ink">{{ totalShmups }}</strong> shmups loaded in!
            </p>
        </header>
        <div class="panel overflow-x-auto">
            <table class="w-full border-collapse text-left">
                <thead class="font-display text-muted uppercase">
                    <tr>
                        <th
                            scope="col"
                            class="px-4 py-3 font-normal"
                        >
                            Game
                        </th>
                        <th
                            scope="col"
                            class="px-4 py-3 font-normal"
                        >
                            Song
                        </th>
                        <th
                            scope="col"
                            class="px-4 py-3 font-normal max-sm:hidden"
                        >
                            Link
                        </th>
                    </tr>
                </thead>
                <tbody>
                    <template
                        v-for="group in gameGroups"
                        :key="group.gameName"
                    >
                        <tr
                            v-for="(song, songIndex) in group.songs"
                            :key="`${group.gameName}|${songIndex}|${song.songName}`"
                            :class="{ 'row-hovered': hoveredGame === group.gameName }"
                            @mouseenter="hoveredGame = group.gameName"
                            @mouseleave="hoveredGame = null"
                        >
                            <td
                                v-if="songIndex === 0"
                                :rowspan="group.songs.length"
                                class="border-t border-line/50 px-4 py-3 align-middle"
                            >
                                <div class="font-bold">
                                    {{ group.gameName }}
                                </div>
                                <div
                                    v-for="(alias, aliasIndex) in group.aliases"
                                    :key="aliasIndex"
                                    class="text-sm text-muted"
                                >
                                    {{ alias }}
                                </div>
                            </td>
                            <td class="border-t border-line/50 px-4 py-3">
                                {{ song.songName }}
                                <div class="mt-2 sm:hidden">
                                    <SongLinks
                                        v-if="hasVideo(song.entry)"
                                        :entry="song.entry"
                                    />
                                    <span
                                        v-else
                                        class="inline-flex items-center gap-1.5 text-sm text-muted"
                                    ><YouTubeIcon class="size-4" /> Unavailable</span>
                                </div>
                            </td>
                            <td class="border-t border-line/50 px-4 py-3 max-sm:hidden">
                                <SongLinks
                                    v-if="hasVideo(song.entry)"
                                    :entry="song.entry"
                                />
                                <span
                                    v-else
                                    class="inline-flex items-center gap-1.5 text-sm text-muted"
                                ><YouTubeIcon class="size-4" /> Unavailable</span>
                            </td>
                        </tr>
                    </template>
                </tbody>
            </table>
        </div>
        <RouterLink
            to="/"
            class="btn btn-outline self-center"
        >
            <ArrowLeft
                class="size-4"
                aria-hidden="true"
            />
            Back to Home
        </RouterLink>
    </main>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { ArrowLeft } from '@lucide/vue';
import { gameEntries, aliasesOf, totalSongs, totalShmups } from '../data/games';
import type { SongEntry } from '../types';
import SongLinks from '../components/SongLinks.vue';
import YouTubeIcon from '../components/icons/YouTubeIcon.vue';

interface GameGroup {
    gameName: string
    sortKey: string
    aliases: string[]
    songs: Array<{ songName: string; entry: SongEntry }>
}

// Whether at least one video is available for this song (top-level, or on any one arrangement) —
// used to decide between showing links (SongLinks handles any still-missing arrangements) and the
// plain "Unavailable" label for a song with no video at all.
function hasVideo(entry: SongEntry): boolean {
    return 'arrangements' in entry ? entry.arrangements.some((a) => !!a.videoId) : !!entry.videoId;
}

const gameGroups: GameGroup[] = gameEntries
    .map((game) => {
        const sources = Array.isArray(game.songSource) ? game.songSource : [game.songSource];
        return {
            gameName: game.name,
            sortKey: (game.sortName ?? game.name).toLowerCase(),
            aliases: aliasesOf(game),
            songs: sources.map((entry) => ({ songName: entry.songName, entry })),
        };
    })
    .sort((a, b) => a.sortKey.localeCompare(b.sortKey, undefined, { sensitivity: 'base', numeric: true }));

const hoveredGame = ref<string | null>(null);
</script>

<style scoped>
tr.row-hovered > td {
    background-color: color-mix(in srgb, var(--ink) 8%, transparent);
}
</style>
