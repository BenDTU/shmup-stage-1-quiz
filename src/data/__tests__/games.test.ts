import { describe, it, expect, beforeAll } from 'vitest';
import { games } from '../games';
import type { GameEntryWithId } from '../../types';
import { fetchVideoResources, findAvailabilityProblems } from './youtubeAvailability';
import type { YouTubeVideoResource } from './youtubeAvailability';

/**
 * Extracts all YouTube video IDs from a game entry.
 */
function getVideoIds(game: GameEntryWithId): string[] {
    const sources = Array.isArray(game.songSource) ? game.songSource : [game.songSource];
    return sources.flatMap((entry) =>
        'arrangements' in entry ? entry.arrangements.map((a) => a.videoId) : [entry.videoId],
    );
}

/**
 * Checks whether a YouTube video is publicly embeddable via the oEmbed API.
 * Returns false if the video is private, requires YouTube Premium, has
 * embedding disabled, or does not exist.
 */
async function isEmbeddable(videoId: string): Promise<boolean> {
    const url = `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${videoId}&format=json`;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10_000);
    try {
        const response = await fetch(url, { signal: controller.signal });
        return response.ok;
    } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') {
            return false;
        }
        throw error;
    } finally {
        clearTimeout(timeoutId);
    }
}

// Build a map from videoId -> list of game names that reference it, then
// de-duplicate so each videoId is only checked once regardless of how many
// games share it.
const videoIdToGames = new Map<string, string[]>();
for (const game of games) {
    for (const videoId of getVideoIds(game)) {
        const names = videoIdToGames.get(videoId) ?? [];
        names.push(game.name);
        videoIdToGames.set(videoId, names);
    }
}

const uniqueVideoIds: { videoId: string; gameNames: string }[] = Array.from(
    videoIdToGames.entries(),
).map(([videoId, names]) => ({ videoId, gameNames: names.join(', ') }));

describe('Game data integrity', () => {
    it('no game should have forceFirst set (debug-only property)', () => {
        const offenders = games.filter((g) => g.forceFirst).map((g) => g.name);
        expect(offenders, `Games with forceFirst set: ${offenders.join(', ')}`).toHaveLength(0);
    });
});

const youtubeApiKey = process.env.YOUTUBE_API_KEY;

describe('YouTube video IDs in games.ts', () => {
    if (youtubeApiKey) {
        // Strict check via the YouTube Data API: catches region blocks, age restrictions, rejected
        // uploads, etc. that oEmbed reports as fine but that show "Video unavailable" in the player.
        let resources: Map<string, YouTubeVideoResource>;

        beforeAll(async () => {
            resources = await fetchVideoResources(uniqueVideoIds.map((v) => v.videoId), youtubeApiKey);
        }, 60_000);

        it.each(uniqueVideoIds)(
            'video "$videoId" (used by: $gameNames) must be playable and embeddable',
            ({ videoId }) => {
                const problems = findAvailabilityProblems(resources.get(videoId));
                expect(problems, `Video ID "${videoId}" is not playable: ${problems.join('; ')}`).toEqual([]);
            },
        );
    } else {
        // Weak fallback: oEmbed only proves the video exists and is public/embeddable. It does NOT
        // catch region blocks or "Video unavailable" playback errors, so set YOUTUBE_API_KEY for the
        // real check (see .github/workflows/validate-game-data.yml).
        it.skip('strict playability check skipped: YOUTUBE_API_KEY is not set (only checking oEmbed)', () => {});

        it.each(uniqueVideoIds)(
            'video "$videoId" (used by: $gameNames) must be publicly embeddable',
            async ({ videoId }) => {
                const embeddable = await isEmbeddable(videoId);
                expect(embeddable, `Video ID "${videoId}" is not embeddable (private, premium-only, or embedding disabled)`).toBe(true);
            },
            15_000, // 15 second timeout per video to account for network latency
        );
    }
});
