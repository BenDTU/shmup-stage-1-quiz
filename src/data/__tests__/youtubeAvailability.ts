/**
 * Helpers for checking that the YouTube videos referenced in games.ts actually *play*.
 *
 * The oEmbed endpoint only answers "does this video exist and is it public?" — it still answers
 * 200 for videos that are region-blocked, age-restricted, or otherwise show "Video unavailable"
 * in the player. The YouTube Data API v3 exposes the fields needed to catch those cases
 * (`status.embeddable`, `contentDetails.regionRestriction`, ...), so that is what we use.
 */

/**
 * Regions a video must be viewable in. Region restrictions only matter if they would block
 * players in a place the quiz is realistically played from, so we check a sample of common ones
 * rather than all ~250 ISO country codes.
 */
export const REQUIRED_REGIONS = ['US', 'GB', 'CA', 'AU', 'DE', 'FR', 'JP'] as const;

/** The subset of a Data API `videos` resource (`part=status,contentDetails`) that we inspect. */
export interface YouTubeVideoResource {
    id: string
    status?: {
        uploadStatus?: string
        privacyStatus?: string
        embeddable?: boolean
        rejectionReason?: string
    }
    contentDetails?: {
        regionRestriction?: { allowed?: string[]; blocked?: string[] }
        contentRating?: { ytRating?: string }
    }
}

/**
 * Returns a human-readable list of reasons the video would not play for everyone (empty if the
 * video is fine). `undefined` means the Data API did not return the video at all, which happens
 * when it has been deleted or is private.
 */
export function findAvailabilityProblems(video: YouTubeVideoResource | undefined): string[] {
    if (!video) return ['not returned by the YouTube API (deleted, private, or the ID is wrong)'];

    const problems: string[] = [];
    const { status, contentDetails } = video;

    if (status?.uploadStatus !== 'processed') {
        const reason = status?.rejectionReason ? ` (${status.rejectionReason})` : '';
        problems.push(`upload status is "${status?.uploadStatus ?? 'unknown'}"${reason}, expected "processed"`);
    }
    if (status?.privacyStatus !== 'public' && status?.privacyStatus !== 'unlisted') {
        problems.push(`privacy status is "${status?.privacyStatus ?? 'unknown'}"`);
    }
    if (status?.embeddable !== true) {
        problems.push('embedding is disabled');
    }
    if (contentDetails?.contentRating?.ytRating === 'ytAgeRestricted') {
        problems.push('age-restricted (cannot be embedded for signed-out viewers)');
    }

    const restriction = contentDetails?.regionRestriction;
    if (restriction?.blocked) {
        const hit = REQUIRED_REGIONS.filter((region) => restriction.blocked!.includes(region));
        if (hit.length > 0) problems.push(`blocked in: ${hit.join(', ')}`);
    }
    if (restriction?.allowed) {
        const missing = REQUIRED_REGIONS.filter((region) => !restriction.allowed!.includes(region));
        if (missing.length > 0) problems.push(`only allowed in a whitelist that excludes: ${missing.join(', ')}`);
    }

    return problems;
}

// The Data API accepts at most 50 comma-separated IDs per `videos.list` request (1 quota unit each).
const BATCH_SIZE = 50;

/**
 * Looks up every given video ID via the Data API and returns the resources keyed by ID. IDs the
 * API does not return (deleted / private) are simply absent from the map.
 */
export async function fetchVideoResources(
    videoIds: string[],
    apiKey: string,
): Promise<Map<string, YouTubeVideoResource>> {
    const resources = new Map<string, YouTubeVideoResource>();
    for (let i = 0; i < videoIds.length; i += BATCH_SIZE) {
        const batch = videoIds.slice(i, i + BATCH_SIZE);
        const params = new URLSearchParams({
            part: 'status,contentDetails',
            id: batch.join(','),
            maxResults: String(BATCH_SIZE),
            key: apiKey,
        });
        const response = await fetch(`https://www.googleapis.com/youtube/v3/videos?${params}`);
        if (!response.ok) {
            // Don't echo the request URL: it contains the API key.
            const body = (await response.text()).slice(0, 300);
            throw new Error(`YouTube Data API request failed (HTTP ${response.status}): ${body}`);
        }
        const json = (await response.json()) as { items?: YouTubeVideoResource[] };
        for (const item of json.items ?? []) resources.set(item.id, item);
    }
    return resources;
}
