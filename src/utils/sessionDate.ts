import { formatUtcDate } from './date';

// Captured once when the module first loads — fixed for the lifetime of this page session, so a
// tab left open past midnight keeps offering the quiz it loaded with until it is reloaded.
export const SESSION_DATE: string = new Date().toISOString().slice(0, 10);

export const SESSION_DATE_FORMATTED: string = formatUtcDate(SESSION_DATE);
