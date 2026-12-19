export type RandomFn = () => number;

export function mulberry32(seed: number): RandomFn {
    let s = seed;
    return function () {
        s |= 0;
        s = (s + 0x6D2B79F5) | 0;
        let t = Math.imul(s ^ (s >>> 15), 1 | s);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

// Deterministic seed derived from a 'YYYY-MM-DD' date string, so everyone building the quiz
// for that date (whether it's today's daily quiz or a past event being replayed) gets the same one.
export function getSeedForDate(dateStr: string): number {
    let hash = 0;
    for (const char of dateStr) {
        hash = (Math.imul(31, hash) + char.charCodeAt(0)) | 0;
    }
    // Run one round of Mulberry32 mixing to avoid adjacent-seed correlation
    hash = (hash + 0x6D2B79F5) | 0;
    let t = Math.imul(hash ^ (hash >>> 15), 1 | hash);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return (t ^ (t >>> 14)) >>> 0;
}

/** Shuffles `arr` in place (Fisher–Yates) and returns it. */
export function shuffle<T>(arr: T[], random: RandomFn = Math.random): T[] {
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [arr[i], arr[j]] = [arr[j]!, arr[i]!];
    }
    return arr;
}
