import { describe, it, expect } from 'vitest';
import { daysBetweenDates, formatUtcDate } from '../date';

describe('daysBetweenDates', () => {
    it('counts whole days, signed', () => {
        expect(daysBetweenDates('2026-09-09', '2026-09-09')).toBe(0);
        expect(daysBetweenDates('2026-09-09', '2026-09-10')).toBe(1);
        expect(daysBetweenDates('2026-09-10', '2026-09-09')).toBe(-1);
        expect(daysBetweenDates('2026-09-09', '2026-09-16')).toBe(7);
    });

    it('handles month and year boundaries and leap days', () => {
        expect(daysBetweenDates('2026-12-31', '2027-01-01')).toBe(1);
        expect(daysBetweenDates('2026-01-31', '2026-03-01')).toBe(29);
        expect(daysBetweenDates('2028-02-28', '2028-03-01')).toBe(2); // 2028 is a leap year
        expect(daysBetweenDates('2026-02-28', '2026-03-01')).toBe(1);
        expect(daysBetweenDates('2026-01-01', '2027-01-01')).toBe(365);
    });
});

describe('formatUtcDate', () => {
    it('formats a date string as a UTC calendar date', () => {
        expect(formatUtcDate('2026-09-09')).toBe('9 September 2026');
        expect(formatUtcDate('2027-01-01')).toBe('1 January 2027');
    });
});
