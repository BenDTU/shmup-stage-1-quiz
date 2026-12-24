import type { QuizMode } from '../types';

export const MODE_TEXT: Record<QuizMode, string> = {
    novice: 'text-novice',
    intermediate: 'text-intermediate',
    advanced: 'text-advanced',
};

export const MODE_LABEL: Record<QuizMode, string> = {
    novice: 'Novice',
    intermediate: 'Intermediate',
    advanced: 'Advanced',
};
