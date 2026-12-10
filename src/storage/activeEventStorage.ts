import { SESSION_DATE } from '../utils/sessionDate';
import { getEventById } from '../data/specialEvents';
import { daysBetweenDates } from '../utils/date';
import { readJson, writeJson, removeItem } from './safeStorage';

export const ACTIVE_EVENT_KEY = 'shmup-quiz-active-event';

/** Identifies which special event occurrence a visitor has opted into replaying (see specialEvents.ts). */
export interface ActiveEventSelection {
    eventId: string
    /** The 'YYYY-MM-DD' of the specific occurrence being replayed. */
    occurrenceDate: string
}

function isActiveEventSelection(value: unknown): value is ActiveEventSelection {
    if (typeof value !== 'object' || value === null) return false;
    const selection = value as Record<string, unknown>;
    return typeof selection.eventId === 'string' && typeof selection.occurrenceDate === 'string';
}

// Auto-expires: a selection is only honored while today is still within that event's
// postEventDays window, so a stale toggle left over from a previous visit (or a previous
// year's occurrence) doesn't silently keep showing a replay long after it should have.
export function getActiveEventSelection(): ActiveEventSelection | null {
    const selection = readJson(ACTIVE_EVENT_KEY, isActiveEventSelection);
    if (!selection) return null;
    const event = getEventById(selection.eventId);
    const daysSince = daysBetweenDates(selection.occurrenceDate, SESSION_DATE);
    if (!event?.postEventDays || daysSince < 0 || daysSince > event.postEventDays) {
        removeItem(ACTIVE_EVENT_KEY);
        return null;
    }
    return selection;
}

export function setActiveEventSelection(selection: ActiveEventSelection): void {
    writeJson(ACTIVE_EVENT_KEY, selection);
}

export function clearActiveEventSelection(): void {
    removeItem(ACTIVE_EVENT_KEY);
}
