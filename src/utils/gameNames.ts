import { SKIPPED } from '../types';
import { findGame } from '../data/games';

/** The name of the game with this id. */
export function gameName(id: number): string {
    return findGame(id)?.name ?? '(unknown game)';
}

/** How a recorded answer reads back to the player: the guessed game's name, or that the song was skipped. */
export function answerLabel(answer: number): string {
    if (answer === SKIPPED) return 'Song Skipped';
    return findGame(answer)?.name ?? '(no answer)';
}
