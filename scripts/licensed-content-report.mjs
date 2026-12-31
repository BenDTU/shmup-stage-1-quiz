// Lists the quiz videos that the YouTube Data API flags as licensedContent (claimed by a YouTube
// content partner). This is only a rough hint that a video may carry ads: the API can't say whether
// one will be served, and unflagged videos can still show them.
//
// Usage: YOUTUBE_API_KEY=... yarn report:licensed
import process from 'node:process';
import { runnerImport } from 'vite';

const apiKey = process.env.YOUTUBE_API_KEY;
if (!apiKey) {
    process.stderr.write('Set YOUTUBE_API_KEY to a YouTube Data API v3 key.' + '\n');
    process.exit(1);
}

const { module: { games } } = await runnerImport('./src/data/games.ts', { configFile: false });

// videoId -> every "game: song" that uses it, so shared videos are looked up and listed once.
const uses = new Map();
for (const game of games) {
    for (const song of [game.songSource].flat()) {
        for (const version of song.arrangements ?? [song]) {
            if (!version.videoId) continue;
            const source = version.source ? ` (${version.source})` : '';
            const labels = uses.get(version.videoId) ?? [];
            labels.push(`${game.name}: ${song.songName}${source}`);
            uses.set(version.videoId, labels);
        }
    }
}

const ids = [...uses.keys()];
const licensed = new Map();
// videos.list accepts at most 50 IDs per request.
for (let i = 0; i < ids.length; i += 50) {
    const params = new URLSearchParams({ part: 'contentDetails', id: ids.slice(i, i + 50).join(',') });
    const response = await fetch(`https://www.googleapis.com/youtube/v3/videos?${params}`, {
        headers: { 'X-Goog-Api-Key': apiKey },
    });
    if (!response.ok) {
        process.stderr.write(`YouTube Data API request failed (HTTP ${response.status}): ${(await response.text()).slice(0, 300)}` + '\n');
        process.exit(1);
    }
    const { items = [] } = await response.json();
    for (const item of items) licensed.set(item.id, item.contentDetails?.licensedContent === true);
}

const flagged = ids.filter((id) => licensed.get(id));
const missing = ids.filter((id) => !licensed.has(id));

function list(videoIds) {
    return videoIds.map((id) => `- ${uses.get(id).join('; ')} - https://www.youtube.com/watch?v=${id}`);
}

process.stdout.write([
    '# Licensed content report',
    '',
    `${flagged.length} of ${ids.length} videos are flagged as licensed content.`,
    '',
    ...list(flagged),
    ...(missing.length ? ['', `## Not returned by the API (${missing.length})`, '', ...list(missing)] : []),
].join('\n') + '\n');
