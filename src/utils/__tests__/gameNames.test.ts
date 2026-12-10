import { describe, it, expect } from 'vitest';
import { games, findGame, aliasesOf } from '../../data/games';
import { answerLabel, gameName } from '../gameNames';
import { SKIPPED } from '../../types';

describe('game lookup', () => {
    it('findGame finds every game by id, and nothing else', () => {
        for (const game of games) expect(findGame(game.id)).toBe(game);
        expect(findGame(SKIPPED)).toBeUndefined();
        expect(findGame(games.length + 1)).toBeUndefined();
    });

    it('aliasesOf normalises none, one or several aliases to an array', () => {
        expect(aliasesOf({})).toEqual([]);
        expect(aliasesOf({ alias: 'One' })).toEqual(['One']);
        expect(aliasesOf({ alias: ['One', 'Two'] })).toEqual(['One', 'Two']);
        expect(aliasesOf({ alias: '' })).toEqual([]);
    });
});

describe('names', () => {
    const first = games[0]!;

    it('gameName gives the name of a game', () => {
        expect(gameName(first.id)).toBe(first.name);
    });

    it('answerLabel reads back a guess, a skip, or a missing answer', () => {
        expect(answerLabel(first.id)).toBe(first.name);
        expect(answerLabel(SKIPPED)).toBe('Song Skipped');
        expect(answerLabel(999_999)).toBe('(no answer)');
    });
});
