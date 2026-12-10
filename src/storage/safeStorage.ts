// localStorage can throw (blocked in some private-browsing modes, quota exceeded) and can hold
// anything (older versions' formats, hand-edited values), so every read or write in the app goes
// through here: failures degrade to "nothing stored" instead of breaking the page mid-quiz.

export function readString(key: string): string | null {
    try {
        return localStorage.getItem(key);
    } catch {
        return null;
    }
}

export function writeString(key: string, value: string): void {
    try {
        localStorage.setItem(key, value);
    } catch {
        // Not persisting is better than failing the action that triggered the save.
    }
}

export function removeItem(key: string): void {
    try {
        localStorage.removeItem(key);
    } catch {
        // See writeString.
    }
}

/** Reads and parses JSON, returning null unless it is present, parses, and passes `isValid`. */
export function readJson<T>(key: string, isValid: (value: unknown) => value is T): T | null {
    const raw = readString(key);
    if (raw === null) return null;
    try {
        const parsed: unknown = JSON.parse(raw);
        return isValid(parsed) ? parsed : null;
    } catch {
        return null;
    }
}

export function writeJson(key: string, value: unknown): void {
    writeString(key, JSON.stringify(value));
}
