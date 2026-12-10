export type QuizMode = 'novice' | 'intermediate' | 'advanced';

export enum Series {
    _194X = '194X',
    Aleste = 'Aleste',
    AlphaMission = 'Alpha Mission',
    CastleOfShikigami = 'Castle of Shikigami',
    Cotton = 'Cotton',
    DanmakuUnlimited = 'Danmaku Unlimited',
    Darius = 'Darius',
    Deathsmiles = 'Deathsmiles',
    Dodonpachi = 'Dodonpachi',
    DragonSpirit = 'Dragon Spirit',
    Dreamer = 'Dreamer',
    Espgaluda = 'Espgaluda',
    FantasyZone = 'Fantasy Zone',
    FlyingShark = 'Flying Shark',
    Gradius = 'Gradius',
    Gunbird = 'Gunbird',
    Ibara = 'Ibara',
    Macross = 'Macross',
    Mahou = 'Mahou',
    Nanostray = 'Nanostray',
    OutZone = 'Out Zone',
    Psyvariar = 'Psyvariar',
    RType = 'R-Type',
    Radirgy = 'Radirgy',
    Raiden = 'Raiden',
    SengokuAce = 'Sengoku Ace',
    SonicWings = 'Sonic Wings',
    SpaceInvaders = 'Space Invaders',
    StarForce = 'Star Force',
    Strikers1945 = 'Strikers 1945',
    TerraCresta = 'Terra Cresta',
    ThunderCross = 'Thunder Cross',
    ThunderDragon = 'Thunder Dragon',
    ThunderForce = 'Thunder Force',
    Touhou = 'Touhou Project',
    Truxton = 'Truxton',
    Twinbee = 'Twinbee',
    TwinkleStarSprites = 'Twinkle Star Sprites',
    Vasara = 'Vasara',
    Zeal = 'Zeal',
    ZeroGunner = 'Zero Gunner',
}

/** The answer recorded for a question the player skipped (otherwise the id of the game they guessed). */
export const SKIPPED = -1;

export enum AnswerType {
    Correct = 'correct',
    Incorrect = 'incorrect',
    AlmostCorrect = 'almost-correct',
}

export interface SongArrangement {
    source: string
    videoId?: string // omit if no suitable video is currently available for this specific arrangement
    startTime?: number // seconds into the video where the stage 1 theme begins (defaults to 0)
    endTime?: number // seconds into the video where playback should stop (video will be paused)
}

export interface PlayableSongArrangement extends SongArrangement {
    videoId: string
}

// videoId is optional: a game whose stage 1 theme (or one particular arrangement of it) has no
// suitable YouTube video yet is still listed (greyed out on the song list) but is left out of
// built quizzes until one is added.
export type SongEntry =
  | { songName: string; videoId?: string; startTime?: number; endTime?: number }
  | { songName: string; arrangements: [SongArrangement, ...SongArrangement[]] };

// Same shape as SongEntry, but with videoId guaranteed present (at the top level, and on every
// arrangement) — what a game needs to be eligible for the quiz.
export type PlayableSongEntry =
  | { songName: string; videoId: string; startTime?: number; endTime?: number }
  | { songName: string; arrangements: [PlayableSongArrangement, ...PlayableSongArrangement[]] };

interface GameEntryBase {
    name: string
    sortName?: string // optional override used for alphabetical sorting (e.g. 'Gradius 2' for 'Gradius II')
    alias?: string | string[] // optional alternative name(s) for the game used in autocomplete search
    series?: Series
    forceFirst?: boolean // if true, this game will always be the first question in the quiz
}

export type GameEntry = GameEntryBase & {
    songSource: SongEntry | [SongEntry, ...SongEntry[]]
};

export type GameEntryWithId = GameEntryBase & {
    id: number
    songSource: PlayableSongEntry | [PlayableSongEntry, ...PlayableSongEntry[]]
};

export type GameListEntry = { id: number; name: string; alias?: string | string[]; series?: Series };

export interface AdvancedFeedbackDetails {
    songName: string
    gameName: string
    source?: string
    guessedName?: string
}

export type Game = {
    name: string
    alias?: string | string[] // optional alternative name(s) carried through from the game entry
    songName: string
    videoId: string
    startTime: number
    endTime?: number
    id: number
    series?: Series
    source?: string // for songs with arrangements, indicates the specific arrangement used
};
