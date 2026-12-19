import { describe, it, expect, vi, afterEach } from 'vitest';
import { readString, writeString, removeItem, readJson, writeJson } from '../safeStorage';

function stubStorage(overrides: Partial<Record<'getItem' | 'setItem' | 'removeItem', (...args: string[]) => unknown>>) {
    const data = new Map<string, string>();
    vi.stubGlobal('localStorage', {
        getItem: (k: string) => data.get(k) ?? null,
        setItem: (k: string, v: string) => { data.set(k, v); },
        removeItem: (k: string) => { data.delete(k); },
        ...overrides,
    });
}

const isNumberArray = (v: unknown): v is number[] => Array.isArray(v) && v.every((n) => typeof n === 'number');

afterEach(() => vi.unstubAllGlobals());

describe('safeStorage', () => {
    it('round-trips strings and JSON', () => {
        stubStorage({});
        writeString('a', 'hello');
        expect(readString('a')).toBe('hello');
        writeJson('b', [1, 2, 3]);
        expect(readJson('b', isNumberArray)).toEqual([1, 2, 3]);
        removeItem('a');
        expect(readString('a')).toBeNull();
    });

    it('treats missing, malformed and wrongly-shaped JSON as nothing stored', () => {
        stubStorage({});
        expect(readJson('missing', isNumberArray)).toBeNull();
        writeString('bad', '{not json');
        expect(readJson('bad', isNumberArray)).toBeNull();
        writeString('shape', JSON.stringify({ not: 'an array' }));
        expect(readJson('shape', isNumberArray)).toBeNull();
    });

    it('never throws when storage is unavailable or full', () => {
        const boom = () => { throw new DOMException('denied', 'SecurityError'); };
        stubStorage({ getItem: boom, setItem: boom, removeItem: boom });
        expect(readString('a')).toBeNull();
        expect(readJson('a', isNumberArray)).toBeNull();
        expect(() => writeString('a', 'x')).not.toThrow();
        expect(() => writeJson('a', [1])).not.toThrow();
        expect(() => removeItem('a')).not.toThrow();
    });
});
