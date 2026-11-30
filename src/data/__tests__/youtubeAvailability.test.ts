import { describe, it, expect } from 'vitest';
import { findAvailabilityProblems, REQUIRED_REGIONS } from './youtubeAvailability';
import type { YouTubeVideoResource } from './youtubeAvailability';

// Offline unit tests for the availability rules (no network needed).

function video(overrides: Partial<YouTubeVideoResource> = {}): YouTubeVideoResource {
    return {
        id: 'abcdefghijk',
        status: { uploadStatus: 'processed', privacyStatus: 'public', embeddable: true },
        contentDetails: {},
        ...overrides,
    };
}

describe('findAvailabilityProblems', () => {
    it('accepts a normal public, embeddable video', () => {
        expect(findAvailabilityProblems(video())).toEqual([]);
    });

    it('accepts unlisted videos', () => {
        expect(findAvailabilityProblems(video({
            status: { uploadStatus: 'processed', privacyStatus: 'unlisted', embeddable: true },
        }))).toEqual([]);
    });

    it('flags a video the API did not return (deleted or private)', () => {
        expect(findAvailabilityProblems(undefined)).toHaveLength(1);
    });

    it('flags videos with embedding disabled', () => {
        const problems = findAvailabilityProblems(video({
            status: { uploadStatus: 'processed', privacyStatus: 'public', embeddable: false },
        }));
        expect(problems).toEqual(['embedding is disabled']);
    });

    it('flags private videos', () => {
        const problems = findAvailabilityProblems(video({
            status: { uploadStatus: 'processed', privacyStatus: 'private', embeddable: true },
        }));
        expect(problems).toEqual(['privacy status is "private"']);
    });

    it('flags videos that were rejected or are not processed', () => {
        const problems = findAvailabilityProblems(video({
            status: { uploadStatus: 'rejected', rejectionReason: 'copyright', privacyStatus: 'public', embeddable: true },
        }));
        expect(problems).toHaveLength(1);
        expect(problems[0]).toContain('rejected');
        expect(problems[0]).toContain('copyright');
    });

    it('flags age-restricted videos', () => {
        const problems = findAvailabilityProblems(video({
            contentDetails: { contentRating: { ytRating: 'ytAgeRestricted' } },
        }));
        expect(problems).toHaveLength(1);
        expect(problems[0]).toContain('age-restricted');
    });

    it('flags a video blocked in a required region', () => {
        const problems = findAvailabilityProblems(video({
            contentDetails: { regionRestriction: { blocked: ['JP', 'BR'] } },
        }));
        expect(problems).toEqual(['blocked in: JP']);
    });

    it('ignores blocks in regions we do not check', () => {
        expect(findAvailabilityProblems(video({
            contentDetails: { regionRestriction: { blocked: ['BR', 'IN'] } },
        }))).toEqual([]);
    });

    it('flags a whitelist that leaves out a required region', () => {
        const problems = findAvailabilityProblems(video({
            contentDetails: { regionRestriction: { allowed: ['US', 'GB'] } },
        }));
        expect(problems).toHaveLength(1);
        expect(problems[0]).toContain('JP');
        expect(problems[0]).not.toContain('US');
    });

    it('accepts a whitelist that covers every required region', () => {
        expect(findAvailabilityProblems(video({
            contentDetails: { regionRestriction: { allowed: [...REQUIRED_REGIONS, 'BR'] } },
        }))).toEqual([]);
    });

    it('reports every problem, not just the first', () => {
        const problems = findAvailabilityProblems(video({
            status: { uploadStatus: 'processed', privacyStatus: 'public', embeddable: false },
            contentDetails: { regionRestriction: { blocked: ['US'] } },
        }));
        expect(problems).toHaveLength(2);
    });
});
