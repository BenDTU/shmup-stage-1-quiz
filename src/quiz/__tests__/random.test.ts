import { describe, it, expect } from 'vitest';
import { mulberry32, getSeedForDate, shuffle } from '../random';

// These pin the actual output of the generators: everyone playing a given day's daily quiz relies
// on getting the same sequence, so any change here changes every daily quiz.
describe('seeded random', () => {
    it('mulberry32 produces a fixed sequence for a seed', () => {
        const random = mulberry32(12345);
        expect([random(), random(), random()]).toEqual([
            0.9797282677609473, 0.3067522644996643, 0.484205421525985,
        ]);
    });

    it('mulberry32 stays within [0, 1)', () => {
        const random = mulberry32(1);
        for (let i = 0; i < 1000; i++) {
            const n = random();
            expect(n).toBeGreaterThanOrEqual(0);
            expect(n).toBeLessThan(1);
        }
    });

    it('getSeedForDate is stable and differs between adjacent days', () => {
        expect(getSeedForDate('2026-09-09')).toBe(getSeedForDate('2026-09-09'));
        expect(getSeedForDate('2026-09-09')).not.toBe(getSeedForDate('2026-09-10'));
    });

    it('shuffle keeps the same items and is reproducible for a seed', () => {
        const items = Array.from({ length: 30 }, (_, i) => i);
        const a = shuffle([...items], mulberry32(7));
        const b = shuffle([...items], mulberry32(7));
        expect(a).toEqual(b);
        expect([...a].sort((x, y) => x - y)).toEqual(items);
        expect(a).not.toEqual(items);
    });
});
