import { describe, it, expect } from 'vitest';
import { getActiveSpecialEvent, getEventById, getMissedEventWindow, getUpcomingEventCountdown } from '../specialEvents';

// Cirno Day recurs on 09-09, counts down for 7 days beforehand (countdownDays) and can be
// replayed for 7 days afterwards (postEventDays).

describe('getActiveSpecialEvent', () => {
    it('is the event on its day, in any year, and nothing on other days', () => {
        expect(getActiveSpecialEvent('2026-09-09')?.id).toBe('cirno-day');
        expect(getActiveSpecialEvent('2031-09-09')?.id).toBe('cirno-day');
        expect(getActiveSpecialEvent('2026-09-08')).toBeUndefined();
        expect(getActiveSpecialEvent('2026-09-10')).toBeUndefined();
        expect(getActiveSpecialEvent('2026-03-01')).toBeUndefined();
    });

    it('can be looked up by id', () => {
        expect(getEventById('cirno-day')?.name).toBe('Cirno Day');
        expect(getEventById('nope')).toBeUndefined();
    });
});

describe('getUpcomingEventCountdown', () => {
    it('starts 7 days out and counts down to the day before', () => {
        expect(getUpcomingEventCountdown('2026-09-01')).toBeUndefined();
        expect(getUpcomingEventCountdown('2026-09-02')).toMatchObject({ name: 'Cirno Day', daysUntil: 7 });
        expect(getUpcomingEventCountdown('2026-09-08')).toMatchObject({ daysUntil: 1 });
    });

    it('is not shown on the day itself, or after it until next year’s window', () => {
        expect(getUpcomingEventCountdown('2026-09-09')).toBeUndefined();
        expect(getUpcomingEventCountdown('2026-09-10')).toBeUndefined();
        expect(getUpcomingEventCountdown('2026-12-31')).toBeUndefined();
        expect(getUpcomingEventCountdown('2027-09-05')).toMatchObject({ daysUntil: 4 });
    });

    it('carries the event colour', () => {
        expect(getUpcomingEventCountdown('2026-09-05')?.themeColor).toBe('info');
    });
});

describe('getMissedEventWindow', () => {
    it('opens the day after the event and stays open for 7 days', () => {
        expect(getMissedEventWindow('2026-09-09')).toBeUndefined();
        expect(getMissedEventWindow('2026-09-10')).toMatchObject({ occurrenceDate: '2026-09-09' });
        expect(getMissedEventWindow('2026-09-16')).toMatchObject({ occurrenceDate: '2026-09-09' });
        expect(getMissedEventWindow('2026-09-17')).toBeUndefined();
    });

    it('identifies the event, and is closed well before and after', () => {
        expect(getMissedEventWindow('2026-09-12')?.event.id).toBe('cirno-day');
        expect(getMissedEventWindow('2026-09-01')).toBeUndefined();
        expect(getMissedEventWindow('2027-01-01')).toBeUndefined();
    });

    it('reports the most recent occurrence, whatever the year', () => {
        expect(getMissedEventWindow('2027-09-12')).toMatchObject({ occurrenceDate: '2027-09-09' });
    });
});
