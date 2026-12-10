import {
    Series,
    type GameEntry,
    type GameEntryWithId,
    type SongEntry,
    type SongArrangement,
    type PlayableSongEntry,
    type PlayableSongArrangement,
} from '../types';

export { Series } from '../types';
export type { SongEntry, SongArrangement, PlayableSongEntry, PlayableSongArrangement, GameEntry, GameListEntry, Game } from '../types';

// Update videoId and startTime values with the correct YouTube video IDs and
// timestamps for each game's stage 1 theme.
// Keep this array sorted alphabetically by name (enforced by ESLint local/sorted-games rule).
// Use the optional sortName property to override the sort key if the alphabetical order of the
// name alone would be misleading (e.g. sortName: 'Gradius 2' for 'Gradius II').
// IDs are auto-assigned from the array position of the games export (below) — just add entries with songSource.
// startTime (seconds) is optional; omit it to start from the beginning of the video.
// videoId is optional, both on a song entry and on an individual arrangement: if no suitable
// YouTube video exists (yet, or any more) omit videoId (and startTime/endTime). It still shows up
// (greyed out) on the song list, but is left out of built quizzes until a videoId is added.
export const gameEntries: GameEntry[] = [
    {
        name: '70s-style Robot Anime Geppy-X',
        songSource: { songName: 'Geppy-X, takeoff!!', videoId: 'BnyaCeRjSs4' },
    },
    {
        name: '1942',
        sortName: '194X 1',
        series: Series._194X,
        songSource: {
            songName: 'Stage BGM',
            arrangements: [
                { source: 'Arcade', videoId: 'M3yi_zFe6Ic' },
                { source: 'NES', videoId: 'dDwivbWwnt8' },
            ],
        },
    },
    {
        name: '1943: The Battle of Midway',
        sortName: '194X 2',
        series: Series._194X,
        songSource: {
            songName: 'Air Battle A',
            arrangements: [
                { source: 'Arcade', videoId: 'L8Xlqpw27wE' },
                { source: 'NES', videoId: 'MviUoCEbuO4' },
            ],
        },
    },
    {
        name: '1943 Kai: Midway Kaisen',
        sortName: '194X 2.5',
        series: Series._194X,
        songSource: {
            songName: 'Air Battle A',
            arrangements: [
                { source: 'Arcade', videoId: 'NMraQpOe6gI' },
                { source: 'PC Engine', videoId: 'x2MU_2KlTX0' },
            ],
        },
    },
    {
        name: '1941: Counter Attack',
        sortName: '194X 3',
        series: Series._194X,
        songSource: {
            songName: 'Stage 1',
            arrangements: [
                { source: 'Arcade', videoId: 'ql-CxJSw0Qg' },
                { source: 'PC Engine', videoId: 'dslqYml4T_c' },
            ],
        },
    },
    {
        name: '19XX: The War Against Destiny',
        sortName: '194X 4',
        series: Series._194X,
        songSource: { songName: 'A bit of blue sky between the clouds', videoId: 'fggwm2Rdmds' },
    },
    {
        name: '1944: The Loop Master',
        sortName: '194X 5',
        series: Series._194X,
        songSource: { songName: 'The Deep Blue', videoId: 'BWltBoObR7s' },
    },
    {
        name: '1942: Joint Strike',
        sortName: '194X 6',
        series: Series._194X,
        songSource: { songName: 'Retro Blitz', videoId: 'o-SVBG4IYSY' },
    },
    {
        name: 'Abadox: The Deadly Inner War',
        songSource: { songName: 'Internal Combat', videoId: 'tXxLHnwg7ec' },
    },
    {
        name: 'Acrobat Mission',
        songSource: {
            songName: 'Mission 1',
            arrangements: [
                // FIXME: same videoId as the Air Buster Arcade arrangement below (and neither sets a
                // startTime), so one of them is probably a copy-paste error. Needs investigating.
                { source: 'Arcade', videoId: '9NpFVWZQYXk' },
                { source: 'SNES', videoId: 'Z7xuMFm732M' },
            ],
        },
    },
    {
        name: 'Air Buster',
        alias: 'Aero Blasters',
        songSource: {
            songName: 'Seaside Front',
            arrangements: [
                // FIXME: same videoId as the Acrobat Mission Arcade arrangement above — see note there.
                { source: 'Arcade', videoId: '9NpFVWZQYXk' },
                { source: 'Mega Drive', videoId: '8ipAllxpgMs' },
                { source: 'PC Engine', videoId: 'a31IUDPILV0' },
            ],
        },
    },
    {
        name: 'Air Duel',
        songSource: { songName: 'Stage 1', videoId: '8WsKeA4v01U' },
    },
    {
        name: 'Air Assault',
        alias: 'Fire Barrel',
        sortName: 'Air Duel 2',
        songSource: { songName: 'Stage 1', videoId: 'SF4fQlJ58V8' },
    },
    {
        name: 'Air Gallet',
        songSource: { songName: 'Stage 1', videoId: 'YbM2D2_QJMY' },
    },
    {
        name: 'Air Zonk',
        songSource: { songName: 'Aqua Base stage', videoId: '9IJcqceH3CM' },
    },
    {
        name: 'Aka to Blue',
        songSource: { songName: 'RED7029', videoId: 'Za0F2ZwbjbM' },
    },
    {
        name: 'Akai Katana',
        alias: [
            'Akai Katana Shin',
            'Zetsu Akai Katana',
        ],
        songSource: {
            songName: 'Nirvana Gate',
            arrangements: [
                { source: 'Original', videoId: 'A5fFOsU1cD8' },
                { source: 'Arrange', videoId: 'HYL9Ydm_e7A' },
                { source: "Arrange '22", videoId: 'VrkaDdKbB64' },
            ],
        },
    },
    {
        name: 'ALLTYNEX Second',
        songSource: { songName: 'Encounter', videoId: 'HHINwzQWqgM' },
    },
    {
        name: 'Alpha Mission',
        series: Series.AlphaMission,
        songSource: {
            songName: "SYD's Theme",
            arrangements: [
                { source: 'Arcade', videoId: '2nRERYlmKDE' },
                { source: 'NES', videoId: 'ObVdeqcyFek' },
            ],
        },
    },
    {
        name: 'Alpha Mission II',
        series: Series.AlphaMission,
        songSource: { songName: 'The Space Flight', videoId: 'KAZ5n-C9JlM' },
    },
    {
        name: 'Argus',
        songSource: {
            songName: 'BGM 1',
            arrangements: [
                { source: 'Arcade', videoId: 'QDFHsys3Jlg' },
                { source: 'NES', videoId: 'pdMWjPRrhWQ' },
            ],
        },
    },
    {
        name: 'Armed Police Batrider',
        songSource: { songName: 'Easy to Go', videoId: '5f-5kmdPmLk' },
    },
    {
        name: 'Assault Shell',
        songSource: { songName: 'Assault Launch', videoId: 'ypFovFbi0dw' },
    },
    {
        name: 'Axelay',
        songSource: { songName: 'Unkai', videoId: 'pTQ_jezNUxE' },
    },
    {
        name: 'Batsugun',
        songSource: { songName: 'Heart Beat', videoId: 'cHXIKk-5o_0' },
    },
    {
        name: 'Battle Bakraid',
        songSource: { songName: 'Sky Gunner', videoId: 'gb39c-VlJkA' },
    },
    {
        name: 'Battle Garegga',
        songSource: {
            songName: 'Fly to the Leaden Sky',
            arrangements: [
                { source: 'Original', videoId: 'Szr0TSXcWok' },
                { source: 'Arrange', videoId: '9iDOL0lAYsg' },
            ],
        },
    },
    {
        name: 'Bells & Whistles',
        alias: 'Detana!! Twinbee',
        series: Series.Twinbee,
        songSource: {
            songName: "The Wind's Gift",
            arrangements: [
                { source: 'Arcade', videoId: 'UdAGJGfSTDg' },
                { source: 'PC Engine', videoId: 'CyNDWlb8QJ8', startTime: 48, endTime: 208 },
                { source: 'Sharp X68000', videoId: 'f1V-bjJpbLE' },
            ],
        },
    },
    {
        name: 'Bio-Hazard Battle',
        songSource: { songName: 'Stage 1 & 8', videoId: 'oInjf0-talM' },
    },
    {
        name: 'BioMetal (JP)',
        songSource: { songName: 'Dark Clouds', videoId: 'DMhmwXbPcYg' },
    },
    {
        name: 'BioMetal (US)',
        songSource: { songName: 'Twilight Zone', videoId: '6N3Bfm057xM' },
    },
    {
        name: 'Blast Wind',
        songSource: { songName: 'Ultimate Destroyer', videoId: '7agjTfQrqpk' },
    },
    {
        name: 'Blazeon',
        songSource: {
            songName: 'Optimistic Departure',
            arrangements: [
                { source: 'Arcade', videoId: 'SaLxZSK4FyA' },
                { source: 'SNES', videoId: 'qHKLGLmfuew' },
            ],
        },
    },
    {
        name: 'Blazing Lazers',
        alias: 'Gunhed',
        songSource: { songName: 'Thunder Blaze', videoId: 'im7qZmxOSUI' },
    },
    {
        name: 'Blazing Star',
        songSource: { songName: 'Apocalypse ~ Stage 1A', videoId: 'WIeUpFJ4LY4' },
    },
    {
        name: 'Blue Revolver',
        songSource: {
            songName: 'Qygenomics',
            arrangements: [
                { source: 'Original', videoId: 'dTbpYrrSRPY' },
                { source: 'Double Action', videoId: 'SBuLibossds' },
            ],
        },
    },
    {
        name: 'Brave Blade',
        songSource: { songName: 'The Initial Battle', videoId: 's8ejVCXrdZw' },
    },
    {
        name: 'Broken Thunder',
        series: Series.ThunderForce,
        songSource: { songName: 'Fire LEO-05P Syrinx', videoId: '2uiYSbe0npc' },
    },
    {
        name: 'Bullet Soul',
        alias: 'Bullet Soul: Infinite Burst',
        songSource: { songName: 'Relentless Force', videoId: 'ahK-7dPcI6w' },
    },
    {
        name: 'Carrier Air Wing',
        alias: 'U.S. Navy',
        songSource: { songName: 'Mission 1', videoId: 'xBNq6tCJVcE' },
    },
    {
        name: 'Castle of Shikigami',
        alias: ['Mobile Light Force 2'],
        series: Series.CastleOfShikigami,
        songSource: { songName: 'July 23rd - 00:12', videoId: '5IjDEcQpCpw' },
    },
    {
        name: 'Castle of Shikigami 2',
        alias: ['Castle Shikigami 2', 'Castle Shikigami II: War of the Worlds'],
        series: Series.CastleOfShikigami,
        songSource: { songName: 'Flying', videoId: 'XTHF0LHUOo8' },
    },
    {
        name: 'Castle of Shikigami 3',
        alias: ['Castle of Shikigami III'],
        series: Series.CastleOfShikigami,
        songSource: { songName: 'In the Heavens', videoId: 'dKjPet2iESs' },
    },
    {
        name: 'Cho Ren Sha 68K',
        songSource: { songName: 'Planet the E.A.R.T.H', videoId: 'aT3z4k1BlDg' },
    },
    {
        name: 'Chopper 1',
        songSource: { songName: 'Dream of Chopper', videoId: '2GodBWtgS3o' },
    },
    {
        name: 'Cosmo Dreamer',
        series: Series.Dreamer,
        songSource: { songName: 'InstaVista', videoId: 'A-SqHyJa-jU' },
    },
    {
        name: 'Cosmo Gang: The Video',
        songSource: {
            songName: 'Alignment (Planet)',
            arrangements: [
                { source: 'Arcade', videoId: 'Z9ZFeHa-pns' },
                { source: 'Super Nintendo', videoId: '2ZALXraGc_A', startTime: 4, endTime: 17 },
            ],
        },
    },
    {
        name: 'Cotton: Fantastic Night Dreams',
        alias: 'Cotton Reboot!',
        sortName: 'Cotton 1',
        series: Series.Cotton,
        songSource: {
            songName: 'Stage 1',
            arrangements: [
                { source: 'Arcade', videoId: '2lYaiHRuFxA', startTime: 7, endTime: 193 },
                { source: 'PC Engine', videoId: 'AzV4izkjzfA' },
                { source: 'Softbank', videoId: 'pE-K6FqfK6A' },
                { source: 'Reboot', videoId: 'uFDFFWKvBWE' },
                // Neo Geo pocket arrangement not on Youtube
            ] },
    },
    {
        name: 'Cotton 100%',
        sortName: 'Cotton 1.5',
        series: Series.Cotton,
        songSource: { songName: 'Temple in the Wood', videoId: 'cMuoCgjdP9s' },
    },
    {
        name: 'Cotton 2: Magical Night Dreams',
        alias: 'Cotton Boomerang: Magical Night Dreams',
        series: Series.Cotton,
        songSource: { songName: 'Wataboushi Hill', videoId: 'JB4dmAwRZs8' },
    },
    {
        name: 'Cotton Fantasy: Superlative Night Dreams',
        series: Series.Cotton,
        songSource: { songName: 'Castle Garden', videoId: '8kDo9g846ug' },
    },
    {
        name: 'Cotton Reboot! High Tension!',
        series: Series.Cotton,
        songSource: { songName: 'Into the Adventure!', videoId: '6RcWxVWiWLo' },
    },
    {
        name: 'Cotton Rock With You: Oriental Night Dreams',
        series: Series.Cotton,
        songSource: { songName: 'Castle Town_Ri', videoId: '476_qB1-Rfw' },
    },
    {
        name: 'Crimzon Clover',
        songSource: [
            { songName: 'Cybernated City', videoId: 'GHQ1hlVD-5w' },
            { songName: 'UL-stage1', videoId: 'yYF3x1hACIU' },
        ],
    },
    {
        name: 'Crisis Wing',
        songSource: { songName: 'URF!', videoId: 'p3TEz5Job74', startTime: 26, endTime: 126 },
    },
    {
        name: 'Cybattler',
        songSource: { songName: 'Interception', videoId: 'pZEdfyCUSmQ' },
    },
    {
        name: 'Cygni: All Guns Blazing',
        songSource: { songName: 'Battle Over the White Sands', videoId: 'a-9kcVAaXXQ' },
    },
    {
        name: 'Cyvern: The Dragon Weapons',
        songSource: { songName: 'Stage 1', videoId: 'RcwYz6ZLgy0' },
    },
    {
        name: 'Daioh',
        songSource: { songName: 'Stage 1', videoId: 'vqi1eM9MNPw', startTime: 62, endTime: 213 },
    },
    {
        name: 'Daioh Gale',
        alias: ['Dezaemon', 'Dezaemon Plus'],
        songSource: {
            songName: 'Stage 1',
            arrangements: [
                { source: 'Dezaemon', videoId: 'hrgR5Fl2h5Y' },
                { source: 'Dezaemon Plus', videoId: 'cdqGUeAtQUM' },
            ],
        },
    },
    {
        name: 'Dangerous Seed',
        songSource: {
            songName: '1st Tube',
            arrangements: [
                { source: 'Arcade', videoId: 'C0Y5D8-zVsQ' },
                { source: 'Mega Drive', videoId: 'n5gyrc28i_c' },
            ],
        },
    },
    {
        name: 'Danmaku Unlimited 2',
        series: Series.DanmakuUnlimited,
        songSource: { songName: 'First Sortie', videoId: 'vHREMLcVciY' },
    },
    {
        name: 'Danmaku Unlimited 3',
        series: Series.DanmakuUnlimited,
        songSource: { songName: "Yesterday's Tomorrow", videoId: '0-mq-HozJkA' },
    },
    {
        name: 'Darius',
        series: Series.Darius,
        songSource: { songName: 'Captain Neo', videoId: 'YPM0APOpXmE' },
    },
    {
        name: 'Darius II',
        sortName: 'Darius 2',
        alias: [
            'Sagaia',
            'Super Darius II',
        ],
        series: Series.Darius,
        songSource: {
            songName: 'Olga Breeze',
            arrangements: [
                {
                    source: 'Arcade',
                    videoId: 'BpjXgNbpTqU',
                },
                {
                    source: 'Mega Drive',
                    videoId: 'X3E1UgUGf8A',
                },
                {
                    source: 'PC Engine',
                    videoId: 'sZeE-HciN9g',
                },
            ],
        },
    },
    {
        name: 'Darius Force',
        alias: 'Super Nova',
        series: Series.Darius,
        songSource: { songName: 'A King', videoId: 'mtEtEeEfo0Y' },
    },
    {
        name: 'Darius Gaiden',
        series: Series.Darius,
        songSource: { songName: 'Visionnerz ~Hallucinated People~', videoId: 'kG30WhHCnN4' },
    },
    {
        name: 'Darius Twin',
        series: Series.Darius,
        songSource: { songName: 'A Flasing Dual Hawk', videoId: '0wvJb9bgdCk' },
    },
    {
        name: 'Dariusburst',
        alias: [
            'Dariusburst: Another Chronicle',
            'Dariusburst: Another Chronicle EX',
            'Dariusburst: Second Prologue',
            'Dariusburst: Chronicle Saviours',
            'Dariusburst: Another Chronicle EX+',
            'Dariusburst: CS Core + Taito/Sega Pack',
        ],
        series: Series.Darius,
        songSource: [
            { songName: 'Good-bye My Earth', videoId: 'Hi1sF3AKPHk' },
            { songName: 'Freedom', videoId: 'eKSsVzGkcqs' },
            { songName: 'Mortification of the Flesh', videoId: 'Vke1mMHGjJA' },
            { songName: 'Suite Photoconductivity ~First Tune Iron Fossil~', videoId: 'h52k2Et3AXk' },
        ],
    },
    {
        name: 'Deathsmiles',
        series: Series.Deathsmiles,
        songSource: [
            { songName: 'Burning Halloween Town', videoId: 'NMwYXwclFN4' },
            { songName: 'Fury Of The Gravekeepers', videoId: 'zGcGQUryyPc' },
            { songName: 'Disturbance At The Lakeshore', videoId: 'LUtn9Kqkakc' },
        ],
    },
    {
        name: 'Deathsmiles II',
        series: Series.Deathsmiles,
        alias: 'Deathsmiles IIX',
        songSource: { songName: 'On Christmas Eve...', videoId: 'gfigWRSQI84' },
    },
    {
        name: 'Deltazeal',
        alias: 'G-Stream G2020',
        series: Series.Zeal,
        songSource: { songName: 'Stage 1 & 4', videoId: '6xG4t2wE0rM' },
    },
    {
        name: 'Devil Engine',
        songSource: { songName: 'Iron Attack', videoId: 'S6ERj-_lPls' },
    },
    {
        name: 'Dimahoo',
        alias: 'Great Mahou Daisakusen',
        series: Series.Mahou,
        songSource: { songName: 'Scramble!', videoId: 'uAvNXEP_P6o' },
    },
    {
        name: 'DonPachi',
        sortName: 'Dodonpachi 0',
        series: Series.Dodonpachi,
        songSource: { songName: 'Silent Outpost Base', videoId: 'qiAb1O5ix2g' },
    },
    {
        name: 'DoDonPachi',
        sortName: 'Dodonpachi 1',
        series: Series.Dodonpachi,
        songSource: { songName: '1 & 4 Scene BGM', videoId: 'nDMjMv6COIU' },
    },
    {
        name: 'DoDonPachi II: Bee Storm',
        sortName: 'Dodonpachi 1.5',
        series: Series.Dodonpachi,
        songSource: { songName: 'Awakening ・ Nightmare', videoId: '_L7_poH5PQg', startTime: 113, endTime: 184 },
    },
    {
        name: 'DoDonPachi Blissful Death',
        alias: 'DoDonPachi DaiOuJou',
        sortName: 'Dodonpachi 2',
        series: Series.Dodonpachi,
        songSource: {
            songName: 'East Asia',
            arrangements: [
                {
                    source: 'White Label',
                    videoId: 'muuApOJSP9E',
                },
                {
                    source: 'Black Label',
                    videoId: '4nzbL7kvhBk',
                },
                {
                    source: 'Perfect Remix',
                    videoId: '7vDIgz-VeBQ',
                },
            ],
        },
    },
    {
        name: 'DoDonPachi Resurrection',
        alias: 'DoDonPachi DaiFukkatsu',
        sortName: 'Dodonpachi 3',
        series: Series.Dodonpachi,
        songSource: [
            { songName: 'The Year 2008, Tokyo', videoId: 'ZCaPtpNyjf4' },
            { songName: 'Vertex', videoId: 'IeyVsRCfGHg' },
            { songName: 'Fly Above the Sky', videoId: 'yvMH45_o6dA' },
        ],
    },
    {
        name: 'DoDonPachi SaiDaiOuJou',
        sortName: 'Dodonpachi 4',
        series: Series.Dodonpachi,
        songSource: { songName: 'Ran', videoId: 'GFlCCYlXcE8' },
    },
    {
        name: 'Dodonpachi Maximum',
        series: Series.Dodonpachi,
        songSource: { songName: 'East Asia', videoId: '87k8_kfwwLY' },
    },
    {
        name: 'Dogyuun',
        songSource: { songName: 'Dogyuun Magic', videoId: 'B5fpCSNNKsM' },
    },
    {
        name: 'Dragon Blaze',
        songSource: [
            { songName: 'Swamplands stage', videoId: '00JwDgLdAMw', startTime: 43, endTime: 145 },
            { songName: 'Underwater stage', videoId: '00JwDgLdAMw', startTime: 223, endTime: 318 },
            { songName: 'Desert stage', videoId: '00JwDgLdAMw', startTime: 319, endTime: 397 },
            // TODO: endTime was 304, which is before startTime (so the track never stopped). Removed
            // for now (plays to the end of the video) — set the real end of the jungle stage.
            { songName: 'Jungle stage', videoId: '00JwDgLdAMw', startTime: 398 },
        ],
    },
    {
        name: 'Dragon Spirit',
        alias: 'Dragon Spirit: The New Legend',
        series: Series.DragonSpirit,
        songSource: {
            songName: 'Area 1',
            arrangements: [
                { source: 'Arcade', videoId: 'yIQ4aQ_ifsg' },
                { source: 'NES', videoId: 'mfWLhTlHBGU' },
            ],
        },
    },
    {
        name: 'Dragon Saber',
        sortName: 'Dragon Spirit 2',
        series: Series.DragonSpirit,
        songSource: { songName: 'Submerged City', videoId: 'YmSOfpOkmDE' },
    },
    {
        name: 'Drainus',
        songSource: { songName: 'Determination', videoId: 'YVjVRraddOE' },
    },
    {
        name: 'Earth Defense Force',
        alias: 'Super Earth Defense Force',
        songSource: {
            songName: 'First Encounter',
            arrangements: [
                { source: 'Arcade', videoId: 'GU4z00gXU_E' },
                { source: 'Super Nintendo', videoId: '2LLrf6Vk-Dk' },
            ],
        },
    },
    {
        name: 'Einhander',
        songSource: { songName: 'Capital, Street', videoId: 'g0fmLsocKdg', startTime: 55 },
    },
    {
        name: 'Eschatos',
        songSource: { songName: 'Silver Lining', videoId: 'kqv4NiiVwI4' },
    },
    {
        name: 'ESP Ra.De.',
        songSource: [
            {
                songName: 'Desperate School',
                arrangements: [
                    {
                        source: 'Original',
                        videoId: 'f46LchO1f9U',
                    }, {
                        source: 'Drive Waves 2019',
                        videoId: 'u6Y8mZEGUc4',
                    },
                ],
            },
            {
                songName: 'Nightmare',
                arrangements: [
                    {
                        source: 'Original',
                        videoId: 'YgSyX1ujF8U',
                    },
                    {
                        source: 'Drive Waves 2019',
                        videoId: 'N_xI6oApT50',
                    },
                ],
            },
            {
                songName: 'Act in Judge',
                arrangements: [
                    {
                        source: 'Original',
                        videoId: 'treWH7SONvU',
                    },
                    {
                        source: 'Drive Waves 2019',
                        videoId: 'H5Eis9kfMIU',
                    },
                ],
            },
        ],
    },
    {
        name: 'Espgaluda',
        series: Series.Espgaluda,
        songSource: {
            songName: 'Bloody Separation ~ Bloody Arrival',
            arrangements: [
                { source: 'Original', videoId: '5A6oJRZSFBg' },
                { source: 'Perfect Remix', videoId: 'ePAEJvHb_2Q' },
            ],
        },
    },
    {
        name: 'Espgaluda II',
        series: Series.Espgaluda,
        songSource: {
            songName: 'Mutiny ~ Fate is with the Girl',
            arrangements: [
                { source: 'White Label', videoId: '1gALhcCbn4A' },
                { source: 'Black Label', videoId: 'MUdtYy9UGAM' },
            ] },
    },
    {
        name: 'Ether Vapor',
        songSource: { songName: 'High Wind', videoId: '9r-Uk_oMvrg' },
    },
    {
        name: 'Ex-Calibre',
        songSource: { songName: "Cruisin'", videoId: 'ddJJ_geDcYU' },
    },
    {
        name: 'Exceed 3rd - Jade Penetrate',
        alias: 'Exceed 3rd - Jade Penetrate - Black Package',
        songSource: {
            songName: 'Wind Wings', videoId: 'gUZVglcDQXE',
        },
    },
    {
        name: 'Explosive Breaker',
        songSource: { songName: 'Stage 1, 3-2', videoId: '69wGmxanW20' },
    },
    {
        name: 'Exzeal',
        series: Series.Zeal,
        songSource: { songName: 'Typhoon #12' },
    },
    {
        name: 'Fantasy Zone',
        series: Series.FantasyZone,
        songSource: {
            songName: 'Opa Opa!',
            arrangements: [
                { source: 'Arcade', videoId: 'iyljD9_TY90' },
                { source: 'Master System', videoId: 'KcJuHpHmf_0' },
                { source: 'NES', videoId: 'qAeS1eXaCNQ' },
            ],
        },
    },
    {
        name: 'Fantasy Zone II: The Tears of Opa-Opa',
        sortName: 'Fantasy Zone 2',
        series: Series.FantasyZone,
        songSource: {
            songName: 'Round 1 (Cholacoray)',
            arrangements: [
                { source: 'Arcade', videoId: '_QIpZt0lMKY' },
                { source: 'Master System', videoId: 'qTCv1HuZqxQ' },
                { source: 'NES', videoId: 'A8tt3jxuNiQ' },
            ],
        },
    },
    {
        name: 'Fantasy Zone Gear',
        series: Series.FantasyZone,
        songSource: { songName: 'Wood stage', videoId: 'evHiKhEU54U' },
    },
    {
        name: 'Fever SOS',
        alias: 'Dangun Feveron',
        songSource: { songName: 'Dancing Bomber', videoId: 'FOXIDqkCXaY' },
    },
    {
        name: 'Fighter & Attacker',
        alias: 'F/A',
        songSource: { songName: 'Desert Storm', videoId: 'H23ZWktzasc' },
    },
    {
        name: 'Fighting Hawk',
        songSource: { songName: 'Start ~ Round A', videoId: 'tQcS5rh9a-Q', startTime: 21, endTime: 157 },
    },
    {
        name: 'Final Star Force',
        series: Series.StarForce,
        songSource: { songName: 'Main BGM', videoId: 'MEcSvhcH76E', startTime: 120, endTime: 248 },
    },
    {
        name: 'Fire Shark',
        alias: 'Same! Same! Same!',
        series: Series.FlyingShark,
        songSource: {
            songName: 'Fire Shark',
            arrangements: [
                { source: 'Arcade', videoId: 'EBIn673qfHM' },
                { source: 'Mega Drive', videoId: 'QDSzs97Mhzw' },
            ],
        },
    },
    {
        name: 'FixEight',
        series: Series.OutZone,
        songSource: { songName: 'Fixer', videoId: 'pyefFS8SwiA', startTime: 10, endTime: 119 },
    },
    {
        name: 'Flame Zapper Kotsujin',
        songSource: { songName: 'Sky is Well Supplied', videoId: '0Ys8TfcBIws' },
    },
    {
        name: 'Flying Shark',
        series: Series.FlyingShark,
        alias: 'Sky Shark',
        songSource: {
            songName: 'Asia',
            arrangements: [
                { source: 'Arcade', videoId: 'pA-RGIQMAlY' },
                { source: 'Atari ST', videoId: 'F2xGseAZMeo' },
                { source: 'Sharp X68000', videoId: 'FkxXKMwjJTQ' },
            ],
        },
    },
    {
        name: 'Flying Shark (NES)',
        series: Series.FlyingShark,
        alias: 'Sky Shark',
        songSource: { songName: 'Stage 1', videoId: 'yxsKzGZ8WHg' },
    },
    {
        name: 'Formation Armed F',
        songSource: {
            songName: 'Start ~ Insect',
            arrangements: [
                { source: 'Arcade', videoId: 'Ko5h51ggdR8', startTime: 2, endTime: 97 },
                { source: 'PC Engine', videoId: 'CK0E2Pnb69E', startTime: 0, endTime: 120 },
            ] },
    },
    {
        name: 'G-Darius',
        series: Series.Darius,
        songSource: { songName: 'G-Zero', videoId: 'yratOaX9qhY' },
    },
    {
        name: 'Gaiares',
        songSource: { songName: 'Mission 1', videoId: '7BxFfHGcQ88' },
    },
    {
        name: 'Galactix',
        songSource: { songName: 'Combat 1', videoId: 'v9h0y4i3GbQ', startTime: 144, endTime: 288 },
    },
    {
        name: 'Gekirindan',
        songSource: { songName: 'Pure Spirit', videoId: 'OijiF6r1Xfc' },
    },
    {
        name: 'Gemini Wing',
        songSource: {
            songName: 'Stage 1',
            arrangements: [
                { source: 'Arcade', videoId: 'Ee7LgU1M5EU' },
                { source: 'Amiga', videoId: '8w2-fj4Esf0' },
                { source: 'Commodore 64', videoId: 'Jzw3CierkvI', startTime: 68, endTime: 262 },
                { source: 'Sharp X68000', videoId: 'qxkoRHRjRyg', endTime: 165 },
            ],
        },
    },
    {
        name: 'Ghost Pilots',
        songSource: { songName: 'Stage 1-1, 4, 13', videoId: 'abdL-S1dL_s' },
    },
    {
        name: 'Giga Wing',
        songSource: [
            { songName: 'Nighttime Battle', videoId: 'pnGYJToUTFk' },
            { songName: 'On Lava Base', videoId: '9OmTsaHdDiI' },
        ],
    },
    {
        name: 'Ginga Force',
        songSource: { songName: 'Aeronaut', videoId: 'Go5MfC8S02o' },
    },
    {
        name: 'Gleylancer',
        songSource: { songName: 'Stage 1', videoId: 'REeqewfO5Lg' },
    },
    {
        name: 'Gradius',
        alias: 'Nemesis',
        series: Series.Gradius,
        songSource: { songName: 'Challenger 1985',
            arrangements: [
                { source: 'Arcade', videoId: '6AwIIexPmLw' },
                { source: 'NES', videoId: 'FGqnctiqTGQ' },
                { source: 'PC Engine', videoId: 'zAEIApqtnTg' },
            ],
        },
    },
    {
        name: 'Gradius II',
        alias: 'Vulcan Venture',
        sortName: 'Gradius 2',
        series: Series.Gradius,
        songSource: { songName: 'Burning Heat', arrangements: [
            { source: 'Arcade', videoId: 'gDxLUmvFm34' },
            { source: 'NES', videoId: 'oXhHwtJxHno' },
            { source: 'Sharp X68000', videoId: 'kyc1UuYwiO8' },
        ] },
    },
    {
        name: 'Gradius III',
        sortName: 'Gradius 3',
        series: Series.Gradius,
        songSource: { songName: 'Sand Storm',
            arrangements: [
                { source: 'Arcade', videoId: 'WXcYUbS56Ho' },
                { source: 'Super Nintendo', videoId: 'd_w43Ew_-jI' },
            ],
        },
    },
    {
        name: 'Gradius IV',
        sortName: 'Gradius 4',
        series: Series.Gradius,
        songSource: { songName: 'Apollon', videoId: 'kGc9HIKnqB8' },
    },
    {
        name: 'Gradius V',
        sortName: 'Gradius 5',
        series: Series.Gradius,
        songSource: { songName: 'Universe', videoId: 'KCDS-T2E_Lg' },
    },
    {
        name: 'Gradius Gaiden',
        series: Series.Gradius,
        songSource: { songName: 'Sky 1 & 2', videoId: '4zZXuvaq5sA' },
    },
    {
        name: 'Gradius Galaxies',
        alias: ['Gradius Advance', 'Gradius Generation'],
        series: Series.Gradius,
        songSource: { songName: 'Air Battle #1', videoId: 'mQhWqrwpMQ8' },
    },
    {
        name: 'Gradius: The Interstellar Assault',
        series: Series.Gradius,
        songSource: { songName: 'The Chase, A Ruins, Toadstool', videoId: '05L6GWxUugg', startTime: 103, endTime: 326 },
    },
    {
        name: 'Graze Counter',
        songSource: {
            songName: 'Graze Counter',
            arrangements:[
                { source: 'Original', videoId: 'c_N77ksMaNU' },
                { source: 'GM', videoId: 'Fu3RFcnsEic' },
            ],
        },
    },
    {
        name: 'Grind Stormer',
        alias: 'V・V',
        songSource: {
            songName: 'Wonderful Dreamer',
            arrangements: [
                { source: 'Arcade', videoId: 'Qe4Fy2oYehw' },
                { source: 'Mega Drive', videoId: '3Cg7Tgp-d7k' },
            ],
        },
    },
    {
        name: 'Gun Frontier',
        songSource: { songName: 'Gale in the Desert', videoId: 'JjsSvAsxTxY' },
    },
    {
        name: 'Gun-Nac',
        songSource: { songName: 'Area 1', videoId: 'LSrJYxcYRPs' },
    },
    {
        name: 'Gunbird',
        alias: 'Mobile Light Force',
        series: Series.Gunbird,
        songSource: [
            {
                songName: "Backstar's Fortress",
                arrangements: [
                    { source: 'Arcade', videoId: 'hkY01Kia99w' },
                    { source: 'Console', videoId: 'PckgVYSPARg' },
                    { source: 'Special Edition', videoId: 'aKKux5rXaNk' },
                ],
            },
            {
                songName: 'Pointed Square',
                arrangements: [
                    { source: 'Arcade', videoId: 'aF1k24OJxls' },
                    { source: 'Console', videoId: 'L_tBZ7QGIIM' },
                    { source: 'Special Edition', videoId: '0Vf5Ja4Wb0Y' },
                ],
            },
            {
                songName: 'Trick Tramp Train',
                arrangements: [
                    { source: 'Arcade', videoId: 'VJaghpy5MY8' },
                    { source: 'Console', videoId: 'Mn6ksDyqM88' },
                    { source: 'Special Edition', videoId: 'Q2gDybAhq7Q' },
                ],
            },
            {
                songName: 'Shot in the Underground',
                arrangements: [
                    { source: 'Arcade', videoId: 'N2tIuHbnFPs' },
                    { source: 'Console', videoId: '9oHbJjnWTlc' },
                    { source: 'Special Edition', videoId: 'kszfcopzkF0' },
                ],
            },
        ],
    },
    {
        name: 'Gunbird 2',
        series: Series.Gunbird,
        songSource: [
            { songName: 'Just Fly, The Dreamers', videoId: 'yel5KUMiwb8', startTime: 214, endTime: 396 },
            { songName: 'Type of Essence', videoId: 'yel5KUMiwb8', startTime: 451, endTime: 572 },
            { songName: 'Why Do You Wanna Fly?', videoId: 'yel5KUMiwb8', startTime: 573, endTime: 756 },
            { songName: 'Gunbird', videoId: 'yel5KUMiwb8', startTime: 757, endTime: 937 },
        ],
    },
    {
        name: 'Gundemonium Recollection',
        songSource: {
            songName: 'Tuxedo Knight',
            arrangements: [
                { source: 'Original', videoId: 'L4-NMZWwtWc' },
                { source: 'Arranged', videoId: '_BuVrmR3sNY' },
            ],
        },
    },
    {
        name: 'Gunnail',
        songSource: { songName: 'Stage 1', videoId: 'hpzlZb-z7Kc', startTime: 97, endTime: 524 },
    },
    {
        name: 'Gunvein',
        songSource: { songName: 'Highway Chaos', videoId: 'vpYeipFZ0kQ' },
    },
    {
        name: 'Guwange',
        songSource: { songName: 'Falling Cherry Blossoms', videoId: 'EWYuTxCV11U' },
    },
    {
        name: 'Gyruss',
        songSource: { songName: 'Main Theme',
            arrangements: [
                { source: 'Arcade', videoId: 'PBzqbQSHhU0' },
                { source: 'NES', videoId: 'quPLRVaEOns' },
            ],
        },
    },
    {
        name: "Halley's Comet",
        songSource: { songName: 'Ed1986', videoId: 'QliWHAxJ8V4', startTime: 2, endTime: 146 },
    },
    {
        name: 'Hellfire',
        songSource: {
            songName: 'Ready to Go ~ Captain Lancer',
            arrangements: [
                { source: 'Arcade', videoId: '1VUMGMKTnKs' },
                { source: 'Mega Drive', videoId: 'Ko2qiEWKhJg' },
                { source: 'PC Engine', videoId: 'rF5kNgmBZ6k' },
            ],
        },
    },
    {
        name: 'Hellsinker',
        songSource: { songName: 'Segment 1 BEHIND', videoId: 'M7vl9LzMAa8' },
    },
    {
        name: 'Hitogata Happa',
        songSource: {
            songName: 'Dedicated to the Honorable R.C.',
            arrangements: [
                { source: 'Original', videoId: 'jGu9Ixz1Wk4' },
                { source: 'Arranged', videoId: 'Pide6YHdOrE' },
            ],
        },
    },
    {
        name: 'Homura',
        songSource: { songName: 'Stage 1', videoId: 'rJeDQGm1jD8' },
    },
    {
        name: 'Hotdog Storm',
        songSource: { songName: 'Stage 1', videoId: 'lHGdbyX82TE' },
    },
    {
        name: 'Hydorah',
        alias: 'Super Hydorah',
        songSource: { songName: 'Outer Wall', videoId: 'RRDj6Yo_9k8', startTime: 98, endTime: 178 },
    },
    {
        name: 'Ibara',
        series: Series.Ibara,
        songSource: [
            {
                songName: 'Bonds of Steel',
                videoId: 'XgSMvKTaMXU',
            },
            {
                songName: 'Show Time',
                videoId: 'T65Zmc6iWCc',
            },
        ],
    },
    {
        name: 'Ikaruga',
        songSource: { songName: 'Ideal', videoId: 'fAn6XxsDDTI' },
    },
    {
        name: 'Image Fight',
        songSource: { songName: 'Introduction', videoId: 'IiT-60Y3J70' },
    },
    {
        name: 'Image Fight II: Operation Deep Striker',
        songSource: { songName: 'Front Line', videoId: '9cN-9MU5-4s' },
    },
    {
        name: 'In the Hunt',
        songSource: [
            {
                songName: 'The South Pole',
                arrangements: [
                    { source: 'Arcade', videoId: '9F8SiVzU1QI' },
                    { source: 'Saturn', videoId: 'Si944QJcWHg' },
                ],
            },
            { songName: 'Stage 1 (Console arrangement)', videoId: '7fI0-TLbPkY' },
        ],
    },
    {
        name: 'Ironclad',
        alias: "Choutetsu Brikin'ger",
        songSource: { songName: "Theme of Super Iron Brikin'ger", videoId: 'an9E8DuCAg8' },
    },
    {
        name: 'Jamestown',
        songSource: { songName: 'War Upon the East Frontier', videoId: 'zhgBx6vSApM' },
    },
    {
        name: "Jets'n'Guns",
        songSource: { songName: 'FanVaCoolt', videoId: 'OTx_pJNGcz0' },
    },
    {
        name: 'Judgement Silversword',
        songSource: { songName: 'BGM 01', videoId: '-VIXuLTGoYo', startTime: 0, endTime: 123 },
    },
    {
        name: 'Kamui',
        songSource: { songName: 'Final Hour', videoId: 'Ij44absscCw' },
    },
    {
        name: 'Karous',
        songSource: { songName: '1000 clouds', videoId: 'v8RbFJ2wnn8' },
    },
    {
        name: 'Ketsui',
        songSource: { songName: 'Interception - Noisy Town', videoId: 'z472pIce5CY' },
    },
    {
        name: 'Kiloblaster',
        songSource: { songName: 'Butterfly', videoId: '8QRjCB-0Pp8' },
    },
    {
        name: 'Kingdom Grandprix',
        alias: 'Shippu Mahou Daisakusen',
        series: Series.Mahou,
        songSource: { songName: 'Lead Departure', videoId: 'UqaoXFJQmIY' },
    },
    {
        name: 'Koutetsu Yousai Strahl',
        songSource: { songName: 'Stage 1A', videoId: '8uXun40kevw', startTime: 54, endTime: 151  },
    },
    {
        name: 'Last Resort',
        songSource: { songName: 'Jack to the Metro', videoId: 'HAGArKEC_M8' },
    },
    {
        name: 'Lightning Fighters',
        alias: 'Trigon',
        songSource: { songName: 'Faraway', videoId: 'jQJQ_rrN5hA' },
    },
    {
        name: 'Like Dreamer',
        series: Series.Dreamer,
        songSource: { songName: 'Cat Mischief' },
    },
    {
        name: 'Lords of Thunder',
        songSource: [
            {
                songName: 'Dezant',
                arrangements: [
                    {
                        source: 'PC Engine',
                        videoId: 'pu_pNnEymLY',
                    },
                    {
                        source: 'Sega CD',
                        videoId: 'fKymzvR4hE0',
                    },
                ],
            },
            {
                songName: 'Auzal',
                arrangements: [
                    {
                        source: 'PC Engine',
                        videoId: 'iyvdraPERr8',
                    },
                    {
                        source: 'Sega CD',
                        videoId: '6FYYwj6iyAA',
                    },
                ],
            },
            {
                songName: 'Lamarada',
                arrangements: [
                    {
                        source: 'PC Engine',
                        videoId: '76zevuMEbkg',
                    },
                    {
                        source: 'Sega CD',
                        videoId: 'fnbcvp9E4n0',
                    },
                ],
            },
            {
                songName: 'Bosque',
                arrangements: [
                    {
                        source: 'PC Engine',
                        videoId: 'ubBdRb1f5A8',
                    },
                    {
                        source: 'Sega CD',
                        videoId: 'dknJeoMiNfY',
                    },
                ],
            },
            {
                songName: 'Helado',
                arrangements: [
                    {
                        source: 'PC Engine',
                        videoId: '78anoPGi4Hk',
                    },
                    {
                        source: 'Sega CD',
                        videoId: 'ONJlKmFHUMY',
                    },
                ],
            },
            {
                songName: 'Cielom',
                arrangements: [
                    {
                        source: 'PC Engine',
                        videoId: 'sya6mhmygyM',
                    },
                    {
                        source: 'Sega CD',
                        videoId: '4C0zHb4fGAA',
                    },
                ],
            },
        ],
    },
    {
        name: 'Macross Plus',
        series: Series.Macross,
        songSource: { songName: 'Area 1', videoId: 'STu256NLnFs', startTime: 125, endTime: 248 },
    },
    {
        name: 'Macross: Scrambled Valkyrie',
        series: Series.Macross,
        songSource: { songName: 'Space', videoId: 'FZQhG8E6sQ8' },
    },
    {
        name: 'Mad Shark',
        songSource: { songName: 'Round 1, Round 2, Round 5', videoId: '4eTABytlJZY', startTime: 9, endTime: 140 },
    },
    {
        name: 'Major Stryker',
        songSource: { songName: 'Super Nova', videoId: 'mwqvNNu1ql0' },
    },
    {
        name: 'Mars Matrix',
        songSource: { songName: 'Armed Satellite Phobos', videoId: 'thei1zxfJWA' },
    },
    {
        name: 'Master of Weapon',
        songSource: {
            songName: 'Desertion ~ Briefing',
            arrangements: [
                // Can't find the arcade version on Youtube
                { source: 'Mega Drive', videoId: 'NlSADKiZhBY' },
            ],
        },
    },
    {
        name: 'Mazinger Z',
        songSource: { songName: 'Theme of Z (Part 2)', videoId: 'uHktcVQgXys' },
    },
    {
        name: 'Mecha Ritz: Steel Rondo',
        songSource: { songName: 'Alone', videoId: 'UqKmOiETJeI' },
    },
    {
        name: 'Mega Zone',
        songSource: { songName: 'Main BGM', videoId: 'Eww_CkmhF1M' },
    },
    {
        name: 'Megablast',
        songSource: { songName: 'Round 1', videoId: 'WwyPXjQ7cFY' },
    },
    {
        name: 'Metal Black',
        songSource: { songName: 'Take off ~ Born to be free', videoId: 'GBS6KfJRyIg' },
    },
    {
        name: 'Metal Hawk',
        songSource: { songName: 'Game BGM 1', videoId: 'rX-6X3NIYX4' },
    },
    {
        name: 'Metal Torrent',
        songSource: [
            {
                songName: 'Accipiter Theme',
                videoId: 'sXVc2n6OOnY',
            },
            {
                songName: 'Bateleur Theme',
                videoId: '1mEhU4tA8t8',
            },
        ],
    },
    {
        name: 'Metamor Jupiter',
        songSource: { songName: 'Stage 1', videoId: 'npoIjq_2b9M' },
    },
    {
        name: "Miss Kobayashi's Dragon Maid Burst Forth!! Choro-gon☆Breath",
        songSource: { songName: 'Fin Fantasy', videoId: '80A7SNQFokU' },
    },
    {
        name: 'Mr Heli',
        alias: 'Battle Chopper',
        songSource: {
            songName: 'Theme',
            arrangements: [
                { source: 'Arcade', videoId: 'GqITupo_KG4' },
                { source: 'Amstrad CPC', videoId: 'z6GkfOo5RZ8' },
                { source: 'Commodore 64', videoId: 'uHq3iH25VnY', startTime: 169, endTime: 299 },
                { source: 'PC Engine', videoId: 'jauE6kBJbBY', startTime: 39, endTime: 157 },
            ],
        },
    },
    {
        name: 'Muchi Muchi Pork!',
        songSource: { songName: 'Doki Doki in the Sky', videoId: 'iTb0FEaqsv4' },
    },
    {
        name: 'M.U.S.H.A.: Metallic Uniframe Super Hybrid Armor',
        alias: 'Musha Aleste: Full Metal Fighter Ellinor',
        sortName: 'MUSHA',
        series: Series.Aleste,
        songSource: { songName: 'Fullmetal Fighter', videoId: '0MIqgHu3tsg' },
    },
    {
        name: 'Mushihimesama',
        songSource: {
            songName: 'To Shinju Forest',
            arrangements: [
                {
                    source: '1.0',
                    videoId: 'F9D-NmXX_h4',
                },
                {
                    source: '1.5',
                    videoId: '-NQDwvJqu6w',
                },
                {
                    source: 'Arrange',
                    videoId: 'y9n4Z_baho0',
                },
            ],
        },
    },
    {
        name: 'Mushihimesama Futari',
        songSource: { songName: 'Setting Off Together', videoId: '2qoyJbieTOc' },
    },
    {
        name: 'Mystic Riders',
        songSource: { songName: 'Midnight Town', videoId: 'GjcgS4o0HFg' },
    },
    {
        name: 'Nanostray',
        series: Series.Nanostray,
        songSource: [
            { songName: 'Mitsurin Jungle', videoId: '6Dgv4FfGB0g' },
            { songName: 'Mokuzu Depths', videoId: 'hqkweo5_UtA' },
            { songName: 'Sunahara Desert', videoId: 'l66Oxr49iLQ' },
        ],
    },
    {
        name: 'Nanostray 2',
        series: Series.Nanostray,
        songSource: { songName: 'Tappeki Dock', videoId: 'x3qpC_4mO_U' },
    },
    {
        name: 'Natsuki Chronicles',
        songSource: { songName: 'Hopeful Morning Glow', videoId: 'HuzP7m6Us28' },
    },
    {
        name: 'NebulasRay',
        songSource: { songName: 'Exeo', videoId: 'PyHmUSQaNYM' },
    },
    {
        name: 'Nemesis (Game Boy)',
        series: Series.Gradius,
        songSource: { songName: 'Free Flyer ~ Challenger 1985', videoId: 'bWhkgWtaPTM' },
    },
    {
        name: 'Nyahax 93',
        songSource: { songName: 'Carnival!', videoId: 'vMylOG43a20' },
    },
    {
        name: 'Omega Fighter',
        songSource: { songName: 'Mission 1', videoId: '2rqNnp0ivmo', startTime: 1, endTime: 47 },
    },
    {
        name: 'Ordyne',
        songSource: {
            songName: 'Round 1',
            arrangements: [
                { source: 'Arcade', videoId: 'kczZUk7WMGs' },
                { source: 'PC Engine', videoId: 'nhTf4qLRvWM' },
            ],
        },
    },
    {
        name: 'Out Zone',
        series: Series.OutZone,
        songSource: { songName: 'To The Earth', videoId: 'zfefU4y8P00' },
    },
    {
        name: 'Parodius',
        alias: [
            'Parodius Da!',
            'Parodius! From Myth to Laughter',
            'Parodius: Non-Sense Fantasy',
        ],
        songSource: {
            songName: 'Island of Pirates',
            arrangements: [
                {
                    source: 'Arcade',
                    videoId: 'IvCOyEYL6oI',
                },
                {
                    source: 'Game Boy',
                    videoId: 'Rk4AT-mZMgA',
                },
                {
                    source: 'PC Engine',
                    videoId: '-JzS-0aab2c',
                },
                {
                    source: 'NES',
                    videoId: 'StFAI1Sto7Y',
                    startTime: 219,
                    endTime: 314,
                },
                {
                    source: 'Sharp X68000',
                    videoId: 'Q2QWtH8HPi0',
                },
                {
                    source: 'Super Nintendo',
                    videoId: 'r8u0HF_wRuE',
                },
            ],
        },
    },
    {
        name: 'PD Ultraman Invader',
        songSource: { songName: 'Ultraman', videoId: 'UD8ILryBKPY' },
    },
    {
        name: 'Phalanx (Sharp X68000)',
        songSource: { songName: 'Assault', videoId: 'kwTLlUo9G14' },
    },
    {
        name: 'Phalanx (SNES/GBA)',
        songSource: {
            songName: 'Assault',
            arrangements: [
                { source: 'SNES', videoId: 'QmQIEjLHVIQ' },
                { source: 'GBA', videoId: 'u4vtCzjp4gg' },
            ],
        },
    },
    {
        name: 'Pink Sweets: Ibara Sorekara',
        series: Series.Ibara,
        songSource: { songName: 'Mama! Ora va!', videoId: '48L8QKOFehc' },
    },
    {
        name: 'Platypus',
        songSource: { songName: 'Stage 1', videoId: 'UJ-9PA9bXY0' },
    },
    {
        name: 'Platypus II',
        songSource: { songName: 'Stage 1', videoId: '4gV49IcGS30' },
    },
    {
        name: 'Plus Alpha',
        songSource: { songName: 'Wind Dancer', videoId: 'SdHAikpTE2w', startTime: 120, endTime: 207 },
    },
    {
        name: "Pop'n Twinbee",
        series: Series.Twinbee,
        songSource: { songName: 'Village Sky', videoId: 'AGt-RJr-khA' },
    },
    {
        name: 'Power Strike II (Game Gear)',
        alias: 'GG Aleste II',
        series: Series.Aleste,
        songSource: { songName: 'Space Plant', videoId: '6z9vTdPLuO8' },
    },
    {
        name: 'Power Strike II (Master System)',
        series: Series.Aleste,
        songSource: { songName: 'Stage 1', videoId: 'O_hSv9paWmM', startTime: 202, endTime: 307 },
    },
    {
        name: 'Prehistoric Isle in 1930',
        sortName: 'Prehistoric Isle',
        songSource: { songName: 'Flying the Dinosaur', videoId: 'H7CYh7Y3E6w' },
    },
    {
        name: 'Prehistoric Isle 2',
        songSource: { songName: 'Stage 1', videoId: 'xbZlw0nzDNo' },
    },
    {
        name: 'Progear',
        songSource: { songName: 'To the Blue Sky', videoId: 'h-lt6fiIqvM' },
    },
    {
        name: 'ProtoCorgi',
        songSource: { songName: 'Leviathan 1', videoId: 'UzpRYgSCwds' },
    },
    {
        name: 'Psyvariar 2',
        series: Series.Psyvariar,
        songSource: { songName: 'Weakboson - Gorge City', videoId: 'wZrKXcoHkKw' },
    },
    {
        name: 'Pulstar',
        songSource: { songName: 'Front Line on the Earth', videoId: 'IexMUkiPg-M' },
    },
    {
        name: 'Q-Side',
        songSource: { songName: 'Q-Side', videoId: 'THAVdbVqh8U' },
    },
    {
        name: 'QP Shooting - Dangerous!!',
        songSource: { songName: 'Lucky Star', videoId: 'xOcPTLBEWGY' },
    },
    {
        name: 'R-Type',
        series: Series.RType,
        songSource: {
            songName: 'Battle Theme',
            arrangements: [
                {
                    source: 'Arcade',
                    videoId: 'tXrxov_0oj0',
                },
                {
                    source: 'Amiga',
                    videoId: '42xjbdXze8E',
                },
                {
                    source: 'Atari ST',
                    videoId: 'B-xGUTHedU0',
                    startTime: 50,
                    endTime: 101,
                },
                {
                    source: 'Commodore 64',
                    videoId: 'VOcgGc6CLss',
                },
                {
                    source: 'Game Boy',
                    videoId: 'co0nkC6tKrI',
                },
                {
                    source: 'Master System',
                    videoId: 'Bz4yJTi4OvA',
                },
                {
                    source: 'MSX2',
                    videoId: 'QKTRx-Ub7EQ',
                    startTime: 60,
                    endTime: 168,
                },
                {
                    source: 'PC Engine',
                    videoId: 'ZWTTEcsY_Ow',
                },
                {
                    source: 'PC Engine Complete CD',
                    videoId: 'Gq6aS_iKy5w',
                },
                {
                    source: 'Sharp X68000',
                    videoId: 'E1_INrNo8WA',
                },
                {
                    source: 'Dimensions',
                    videoId: 'bZey0kKpwHk',
                },
            ],
        },
    },
    {
        name: 'R-Type II',
        sortName: 'R-Type 2',
        series: Series.RType,
        songSource: {
            songName: 'Counter Attack',
            arrangements: [
                {
                    source: 'Arcade',
                    videoId: 'idU8lvOP9qA',
                },
                {
                    source: 'Amiga',
                    videoId: 'r1E2SN1hmRI',
                },
                {
                    source: 'Atari ST',
                    videoId: 'zJr19m40eDk',
                },
                {
                    source: 'Game Boy',
                    videoId: 'hIC-xECNR2c',
                },
                {
                    source: 'Dimensions',
                    videoId: 'KtzwUQgMuZ8',
                },
            ],
        },
    },
    {
        name: 'R-Type III: The Third Lightning',
        sortName: 'R-Type 3: The Third Lightning',
        series: Series.RType,
        songSource: {
            songName: 'Outer Space',
            arrangements: [
                {
                    source: 'Original',
                    videoId: 'EsLgLrM2CbY',
                },
                {
                    source: 'Dimensions',
                    videoId: 'bK7gkCTRdaw',
                },
            ],
        },
    },
    {
        name: 'R-Type Delta',
        series: Series.RType,
        songSource: {
            songName: 'Crazy Machine',
            arrangements: [
                {
                    source: 'Original',
                    videoId: 'BMecwpal5GE',
                },
                {
                    source: 'Arrange',
                    videoId: 'Q24KLvAyNso',
                    startTime: 4,
                },
            ],
        },
    },
    {
        name: 'R-Type Final',
        series: Series.RType,
        songSource: { songName: 'Metropolis Quietus: Anxiety', videoId: 'n-IoVZMzlAk' },
    },
    {
        name: 'R-Type Final 2',
        series: Series.RType,
        songSource: { songName: 'Investigation- Abandoned Space City', videoId: '2Gt2FHkpR4Q' },
    },
    {
        name: 'R-Type Leo',
        series: Series.RType,
        songSource: { songName: 'Paradise Planet', videoId: 'yu7_I3CnDP8' },
    },
    {
        name: 'Radiant Silvergun',
        songSource: { songName: 'Return', videoId: 'BJnkpw2dyAs' },
    },
    {
        name: 'Radirgy',
        series: Series.Radirgy,
        songSource: { songName: 'ukiha shopping mall', videoId: '_1QLg8TR4Oo' },
    },
    {
        name: 'Radirgy 2',
        series: Series.Radirgy,
        songSource: [
            { songName: 'Portable Tragedy', videoId: 'Gi7GSlmdpXE' },
            { songName: 'Happy Fake', videoId: 'sqInLaqiQdY' },
        ],
    },
    {
        name: 'Radirgy Swag',
        series: Series.Radirgy,
        songSource: { songName: 'condition green', videoId: '729zyZ59OyU' },
    },
    {
        name: 'Raiden',
        alias: 'Raiden Trad',
        series: Series.Raiden,
        songSource: {
            songName: 'Gallantry',
            arrangements: [
                {
                    source: 'Original',
                    videoId: 'vaGenJ5GXxE',
                },
                {
                    source: 'Mega Drive',
                    videoId: 'vtOHNnZKlCI',
                },
                {
                    source: 'Super Nintendo',
                    videoId: 'zSqXP-ITmv8',
                },
                {
                    source: 'The Raiden Project',
                    videoId: 'W6DvMtQGTpY',
                },
            ],
        },
    },
    {
        name: 'Raiden II',
        sortName: 'Raiden 2',
        series: Series.Raiden,
        songSource: {
            songName: 'Repeated Tragedy',
            arrangements: [
                {
                    source: 'Original',
                    videoId: 'zDS4EMmETsE',
                },
                {
                    source: 'The Raiden Project',
                    videoId: 'dT_6ixCATBw',
                },
            ],
        },
    },
    {
        name: 'Raiden DX',
        sortName: 'Raiden 2.5',
        series: Series.Raiden,
        songSource: [
            { songName: 'Gallantry', videoId: 'h3EgBk9fiNI' },
            { songName: 'Conflict', videoId: '1tO2YwEG14Y' },
        ],
    },
    {
        name: 'Raiden III',
        sortName: 'Raiden 3',
        series: Series.Raiden,
        songSource: {
            songName: 'Lightning Strikes',
            arrangements: [
                {
                    source: 'Original',
                    videoId: 'eZ3GNGBZ3Z4',
                },
                {
                    source: 'Raiden III x MIKADO MANIAX',
                    videoId: 'uk0J0hEHJmU',
                },
            ],
        },
    },
    {
        name: 'Raiden IV',
        sortName: 'Raiden 4',
        series: Series.Raiden,
        songSource: {
            songName: 'A stormy front',
            arrangements: [
                {
                    source: 'Original',
                    videoId: 'Yp1GUIUWyK8',
                },
                {
                    source: 'Raiden IV x MiKADO Remix',
                    videoId: 'lI3Yl2Hygww',
                },
            ],
        },
    },
    {
        name: 'Raiden V',
        sortName: 'Raiden 5',
        series: Series.Raiden,
        songSource: { songName: 'Unknown Pollution', videoId: 'PX3vEQ-KQvs' },
    },
    {
        name: 'Raiden Fighters',
        series: Series.Raiden,
        songSource: [
            { songName: 'Souring Nature', videoId: '1r4xBHYos5A' },
            { songName: 'Task Force', videoId: '7pEYtbtAKpw' },
        ],
    },
    {
        name: 'Raiden Fighters 2: Operation Hell Dive',
        series: Series.Raiden,
        songSource: [
            { songName: 'Scramble Attack', videoId: 'epWWOylKxrc' },
            { songName: 'Tight Rope', videoId: '13nezOfe6Oc' },
        ],
    },
    {
        name: 'Raiden Fighters Jet',
        series: Series.Raiden,
        songSource: { songName: 'Simulation Level 01 (Launch Base)', videoId: 'C4DFwgSpO00' },
    },
    {
        name: 'Rainchaser',
        songSource: { songName: 'Rapid Approach', videoId: 'EXL2ur8D7iM', startTime: 323, endTime: 568 },
    },
    {
        name: 'RayForce',
        sortName: 'Rayforce 1',
        alias: ['Layer Section', 'Galactic Attack', 'Gunlock'],
        songSource: { songName: 'Penetration', videoId: '234tjx8yO1I' },
    },
    {
        name: 'RayStorm',
        sortName: 'Rayforce 2',
        alias: 'Layer Section II',
        songSource: {
            songName: 'Geometric City',
            arrangements: [
                { source: 'Original', videoId: 'kP5huZQRAY4' },
                { source: 'Neu Tanz Mix', videoId: 'H8Z9u7Sl4pY' },
            ],
        },
    },
    {
        name: 'RayCrisis',
        sortName: 'Rayforce 3',
        alias: 'RayCrisis: Series Termination',
        songSource: { songName: 'Lavande Bleu', videoId: 'bCBXUBBZVDU' },
    },
    {
        name: 'RefleX',
        songSource: { songName: 'An Unavoidable Choice', videoId: 'HmAJEvPLmVs' },
    },
    {
        name: 'REZON',
        songSource: { songName: 'Stage 1 & 4', videoId: 'NVd5YiNB_fI' },
    },
    {
        name: 'Rolling Gunner',
        songSource: { songName: 'The Last Shining Star', videoId: 'iklxp3EUUi4' },
    },
    {
        name: 'Sagaia (Game Boy)',
        series: Series.Darius,
        songSource: { songName: 'Cosmic Air Way', videoId: 'ekMGtD9cDhQ' },
    },
    {
        name: 'Saint Dragon',
        songSource: {
            songName: 'Metal Planet',
            arrangements: [
                {
                    source: 'Arcade',
                    videoId: '3no4tup4cvU',
                },
                {
                    source: 'Amiga',
                    videoId: '0GpVA06mWS8',
                    endTime: 311,
                },
                {
                    source: 'Amstrad CPC',
                    videoId: '2cm1TycoaWI',
                },
                {
                    source: 'Commodore 64',
                    videoId: '_K5EcSVFY60',
                },
                {
                    source: 'PC Engine',
                    videoId: 'DCUd145hvlw',
                    endTime: 251,
                },
            ],
        },
    },
    {
        name: 'Salamander',
        alias: 'Life Force',
        series: Series.Gradius,
        songSource: {
            songName: 'Power of Anger',
            arrangements: [
                { source: 'Arcade', videoId: '0ZR-KEJp-hw' },
                { source: 'MSX', videoId: '1Vb8SghGSvk' },
                { source: 'NES', videoId: 'IbolSXO8qxo' },
                { source: 'PC Engine', videoId: 'X6kqIEFjl44' },
            ],
        },
    },
    {
        name: 'Salamander 2',
        series: Series.Gradius,
        songSource: { songName: 'Silvery Wings Again', videoId: 'vc2tW1aXxNE' },
    },
    {
        name: 'Salamander III',
        series: Series.Gradius,
        songSource: { songName: 'Courage of Pride', videoId: '6VRkKpoJADc' },
    },
    {
        name: 'Samurai Aces',
        alias: 'Sengoku Ace',
        series: Series.SengokuAce,
        songSource: [
            { songName: 'Lake stage', videoId: 'niwt7Y0kbc8', startTime: 43, endTime: 132 },
            { songName: 'Mountain stage', videoId: 'niwt7Y0kbc8', startTime: 141, endTime: 194 },
            { songName: 'Fields stage', videoId: 'niwt7Y0kbc8', startTime: 194, endTime: 204 },
            { songName: 'Town stage', videoId: 'niwt7Y0kbc8', startTime: 204, endTime: 235 },
        ],
    },
    {
        name: 'Samurai Aces III – Sengoku Cannon',
        series: Series.SengokuAce,
        songSource: { songName: 'Stage 1', videoId: '5OADukw2FAA', startTime: 283, endTime: 401 },
    },
    {
        name: 'Scramble Formation',
        alias: 'Tokio',
        songSource: { songName: 'Start ~ Dot Shooter', videoId: 'Pa6_lccEnXg' },
    },
    {
        name: 'Seicross (Arcade)',
        songSource: { songName: 'Stage 1', videoId: 'wzkFaYkpvrM' },
    },
    {
        name: 'Seicross (NES)',
        songSource: { songName: 'Stage 1', videoId: 'tG74kRMpMH0' },
    },
    {
        name: 'Shienryu',
        alias: ['Gekioh Shooting King', 'Steel Dragon'],
        songSource: {
            songName: 'Stage 1',
            arrangements: [
                {
                    source: 'Original',
                    videoId: '4tk9RUiRplw',
                },
                {
                    source: 'Playstation',
                    videoId: 'ycQgBx7gfFQ',
                },
            ],
        },
    },
    {
        name: 'Silver Surfer',
        songSource: { songName: 'Stage BGM 1', videoId: 'BGNSHNf-nlU' },
    },
    {
        name: 'Sine Mora',
        alias: 'Sine Mora EX',
        songSource: [
            { songName: 'Moneta Point A', videoId: '2GNmu1x3sp0' },
            { songName: 'Near Moneta Point', videoId: 'lywhgiIlYYk' },
        ],
    },
    {
        name: 'Sinistron',
        alias: 'Violet Soldier',
        songSource: { songName: 'Stage 1', videoId: 'MBFv2bBU-yI', startTime: 10, endTime: 121 },
    },
    {
        name: 'Sky Robo',
        series: Series.TerraCresta,
        alias: 'Tatake! Big Fighter',
        songSource: { songName: 'Stage 1', videoId: 'TX9afsgviIM', startTime: 11, endTime: 125 },
    },
    {
        name: 'Slap Fight',
        alias: 'Alcon',
        songSource: {
            songName: 'Except Success',
            arrangements: [
                {
                    source: 'Arcade',
                    videoId: 'H-HASsEeIU0',
                    startTime: 11,
                    endTime: 111,
                },
                {
                    source: 'Mega Drive',
                    videoId: '9Jql7FoX-2E',
                    startTime: 9,
                    endTime: 118,
                },
            ],
        },
    },
    {
        name: 'Sol Cresta',
        series: Series.TerraCresta,
        songSource: { songName: 'Neptune Storm', videoId: 'cHpkRnODwyM' },
    },
    {
        name: 'Sol Divide',
        songSource: [
            { songName: 'Knight of Darkness', videoId: '-2yayHs2-JA', startTime: 75, endTime: 158 },
            { songName: 'Winged Fighter', videoId: '-2yayHs2-JA', startTime: 201, endTime: 277 },
            { songName: 'Evil Monk of Ancient Times', videoId: '-2yayHs2-JA', startTime: 323, endTime: 397 },
        ],
    },
    {
        name: 'Solar Striker',
        songSource: { songName: 'Stage 1', videoId: 'qmljujpHusY' },
    },
    {
        name: 'Soldier Blade',
        songSource: { songName: 'Operation 1', videoId: 'pEyJV4nVBTU' },
    },
    {
        name: 'Sonic Wings', // Sonic Wings 1-3 released in English as Aero Fighters, but series has since gone to using the Sonic Wings brand universally - will use this across the board for consistency.
        alias: ['Aero Fighters'],
        series: Series.SonicWings,
        songSource: [
            { songName: 'New York, USA stage', videoId: 'O8TqZpvmcaw' },
            { songName: 'Tokyo, Japan stage', videoId: 'S8ckubBlgkc' },
            { songName: 'The Alps, Sweden stage', videoId: 'onjC2AbOaf8' },
            { songName: 'Dover, England stage', videoId: 'CzH-9UCtfCw' },
        ],
    },
    {
        name: 'Sonic Wings (Super Nintendo)',
        alias: ['Aero Fighters'],
        series: Series.SonicWings,
        songSource: [
            { songName: 'New York, USA stage', videoId: 'DoNQbck9w4U' },
            { songName: 'Tokyo, Japan stage', videoId: 'EeIRCfIkmYQ' },
            { songName: 'The Alps, Sweden stage', videoId: 'xT_DYRoxgo8' },
            { songName: 'Dover, England stage', videoId: 'XdYZsgvmlRQ' },
        ],
    },
    {
        name: 'Sonic Wings 2',
        alias: ['Aero Fighters 2'],
        series: Series.SonicWings,
        songSource: { songName: 'Japan stage', videoId: 'pOD8u68tauY' },
    },
    {
        name: 'Sonic Wings 3',
        alias: ['Aero Fighters 3'],
        series: Series.SonicWings,
        songSource: { songName: 'Dirty City', videoId: 'iaa-1mR60No' },
    },
    {
        name: 'Sonic Wings Special',
        sortName: 'Sonic Wings 4',
        alias: ['Sonic Wings Limited', 'Aero Fighters Special'],
        series: Series.SonicWings,
        songSource: { songName: 'Japan stage', videoId: 'sXCTZsRJ6y8' },
    },
    {
        name: 'Sonic Wings Reunion',
        sortName: 'Sonic Wings 5',
        alias: ['Aero Fighters Reunion'],
        series: Series.SonicWings,
        songSource: { songName: 'Abu Dhabi, UAE stage' },
    },
    {
        name: 'Sorcer Striker',
        alias: 'Mahou Daisakusen',
        series: Series.Mahou,
        songSource: {
            songName: 'Sorcer Striker',
            arrangements: [
                {
                    source: 'Arcade',
                    videoId: 'PsSehe9jCDs',
                },
                {
                    source: 'FM Towns',
                    videoId: 'aI5z5trc_Ko',
                },
                {
                    source: 'Sharp X68000',
                    videoId: 'oFsCy2s2HpI',
                    startTime: 158,
                    endTime: 277,
                },
            ],
        },
    },
    {
        name: "Space Invaders '91",
        series: Series.SpaceInvaders,
        songSource: { songName: 'Round 1 & 9', videoId: 'hicMw4XOMSQ' },
    },
    {
        name: 'Space Invaders (1999)',
        series: Series.SpaceInvaders,
        songSource: { songName: 'Pluto', videoId: 'ufKFko1q5XM' },
    },
    {
        name: 'Space Invaders (Game Boy Advance)',
        series: Series.SpaceInvaders,
        songSource: { songName: 'Track 1', videoId: 'XUXYxZjt2VI' },
    },
    {
        name: 'Space Invaders (Game Boy Color)',
        series: Series.SpaceInvaders,
        songSource: { songName: 'Mercury', videoId: 'DPQlZDOJPSw' },
    },
    {
        name: 'Space Invaders Extreme',
        series: Series.SpaceInvaders,
        songSource: {
            songName: 'invAde yOu',
            arrangements: [
                {
                    source: 'DS',
                    videoId: 'qpZdqEgRNYA',
                },
                {
                    source: 'Steam',
                    videoId: 'hY93BSMTU4A',
                },
            ],
        },
    },
    {
        name: 'Space Invaders Extreme 2',
        series: Series.SpaceInvaders,
        songSource: { songName: 'Invader Disco', videoId: 'hAOBf-JY1kU' },
    },
    {
        name: 'Space Invaders Extreme HD',
        series: Series.SpaceInvaders,
        songSource: { songName: 'Digging My Scene', videoId: 'HVI6UPyqPuk' },
    },
    {
        name: 'Space Invaders Infinity Gene',
        series: Series.SpaceInvaders,
        songSource: { songName: 'Selection (Genetic)', videoId: 'N3EJltfL7ok' },
    },
    {
        name: 'Space Invaders Revolution',
        series: Series.SpaceInvaders,
        songSource: { songName: 'Italy ~ Leaning Tower of Pisa', videoId: 'wLfjcM7xBlQ' },
    },
    {
        name: 'Space Invaders: Fukkatsu no Hi',
        series: Series.SpaceInvaders,
        songSource: { songName: 'Main BGM 1', videoId: 'boeQyKFK7Bk' },
    },
    {
        name: 'Space Megaforce',
        alias: 'Super Aleste',
        series: Series.Aleste,
        songSource: { songName: 'Stage 1', videoId: 'C--eV-L3gfE' },
    },
    {
        name: 'Space Moth',
        alias: [
            'Space Moth DX',
            'Space Moth Lunar Edition',
        ],
        songSource: { songName: 'Broken Butterfly', videoId: 'JH460d3LzY4', startTime: 0, endTime: 100 },
    },
    {
        name: 'Star Force',
        alias: 'Mega Force',
        series: Series.StarForce,
        songSource: {
            songName: 'Star Force',
            arrangements :[
                { source: 'Arcade', videoId: 'Jj8OYuL-2rg' },
                { source: 'NES JP', videoId: 'PKtPKAJo6p0' },
                { source: 'NES US', videoId: 'LhVZICQm5i8' },
            ],
        },
    },
    {
        name: 'STELLAVANITY - Prelude to the Destined Calamity -',
        songSource: { songName: 'Junk Doll Dances in the Moonlight', videoId: 'DcTL146ANTI' },
    },
    {
        name: 'Stinger',
        series: Series.Twinbee,
        songSource: { songName: 'Start ~ Main BGM', videoId: 'SC1gxfeKlM4' },
    },
    {
        name: 'Strike Gunner S.T.G.',
        // Song has no official name, is used in different stages in Arcade / Super Nintendo
        songSource: [
            { songName: 'Stages 1, 4 & Ending', arrangements: [{ source: 'Arcade', videoId: 'Zi0fezKPdH0' }] },
            { songName: 'Stages 1, 3 & 5', arrangements: [{ source: 'Super Nintendo', videoId: 'g3L79GW6T7s' }] },
        ],
    },
    {
        name: 'Strikers 1945',
        series: Series.Strikers1945,
        songSource: [
            { songName: 'Rising Sun', videoId: 'TDPkOiNPqQA' },
            { songName: 'Shadow of Reich', videoId: 'pCVV3uTgqrE' },
            { songName: 'Flying Wing', videoId: 'lnHOTuI5jHU' },
            { songName: 'White Hell', videoId: 'VoPpcldi1Qc' },
        ],
    },
    {
        name: 'Strikers 1945 II',
        series: Series.Strikers1945,
        songSource: [
            { songName: "Devil's Tower", videoId: 'siwfJgcFYKI' },
            { songName: 'Far from Cloud City', videoId: 'qOuf82IRzH0' },
            { songName: 'Battle of Extreme North', videoId: 'jQRQlpPJwE0' },
            { songName: 'Infinity Orbit', videoId: 'BhPYYhzPcSE' },
        ],
    },
    {
        name: 'Strikers 1945 III',
        series: Series.Strikers1945,
        songSource: [
            { songName: 'Interval of a Huge Gorge', videoId: 'I1qn96QAQXA' },
            { songName: 'Sea of Battle', videoId: 'tvw-jInWc_o' },
            { songName: 'Turn Red', videoId: '-xGu9BfDTnE' },
            { songName: 'Rest of a Bomb', videoId: 'A8dyebZ-Thk' },
        ],
    },
    {
        name: 'Strikers 1945 Plus',
        series: Series.Strikers1945,
        songSource: [
            { songName: 'Sky Stage', videoId: 'Hwm6PLQ3X6s' },
            { songName: 'Sea Stage', videoId: 'skJr2TO7u3E' },
            { songName: 'Colliery Stage', videoId: '1valAlFDLRI' },
            { songName: 'Street Stage', videoId: 'NcSIHrnG5lA' },
        ],
    },
    {
        name: "Summer Carnival '92 Recca",
        songSource: { songName: 'Jetter', videoId: 'tYg-HtcobKY' },
    },
    {
        name: 'Super R-Type',
        series: Series.RType,
        songSource: { songName: 'Super Sortie', videoId: 'YuGRrVMLkxk' },
    },
    {
        name: 'Super Spacefortress Macross',
        series: Series.Macross,
        songSource: { songName: 'Stage 1 & 4', videoId: 'FyVBI2GA_mg', startTime: 220, endTime: 322 },
    },
    {
        name: 'Super Spacefortress Macross II',
        series: Series.Macross,
        songSource: { songName: 'Scooper', videoId: 'wnlpgkfsor0' }, // NOTE: Medium and Expert course themes don't seem to be on Youtube
    },
    {
        name: 'Super Star Force',
        series: Series.StarForce,
        songSource: { songName: 'Take Off', videoId: 'FuVqt4ssdUI' },
    },
    {
        name: 'Super SWIV', // Super SWIV is SNES title, Firepower 2000 is US SNES title, Mega SWIV is Genesis / Mega Drive title
        alias: ['Firepower 2000', 'Mega SWIV'],
        songSource: [
            { songName: 'Stage 1', arrangements: [{ source: 'Super Nintendo', videoId: 't5IEOuoVOYo' }] },
            { songName: 'Stage 1 & 6', arrangements: [{ source: 'Mega Drive', videoId: 'fSoAOxs5ZCk' }] },
        ],
    },
    {
        name: 'Task Force Harrier',
        alias: 'Task Force Harrier EX',
        songSource: {
            songName: 'Night Mountain District',
            arrangements: [
                { source: 'Arcade', videoId: '_weKTSNiQN8', startTime: 2, endTime: 222 },
                { source: 'Mega Drive', videoId: 'OfyvsPWS_yI' },
            ],
        },
    },
    {
        name: 'Tempest 2000',
        alias: [ 'Tempest 3000', 'Tempest 4000' ],
        songSource: { songName: "Mind's Eye", videoId: 'ZdjlSWipbWM' },
    },
    {
        name: 'Tengai',
        alias: ['Sengoku Blade', 'Sengoku Ace Episode II'],
        series: Series.SengokuAce,
        songSource: [
            { songName: 'Dance of the Sky', videoId: 'TLdSuLnUGmw' },
            { songName: 'Silence Breaker', videoId: 'Lck806a7DkQ' },
            { songName: 'Somberness', videoId: 'HXJ9x-DTSJo' },
            { songName: 'A High Ceder', videoId: 'B4-xPSqb4f0' },
        ],
    },
    {
        name: 'Terra Diver',
        alias: 'Soukyugurentai',
        songSource: { songName: 'Above Ota City', videoId: '5X4BCG65cm8' },
    },
    {
        name: 'Thunder Cross',
        series: Series.ThunderCross,
        songSource: { songName: 'First Attack', videoId: 'l1ANFKTBcas' },
    },
    {
        name: 'Thunder Cross II',
        series: Series.ThunderCross,
        songSource: { songName: 'Air Battle', videoId: '5XNyi-7265A' },
    },
    {
        name: 'Thunder Dragon',
        series: Series.ThunderDragon,
        songSource: { songName: 'Wild Thunder', videoId: 'W6GrFBQUVKE', startTime: 72, endTime: 538 },
    },
    {
        name: 'Thunder Dragon II',
        series: Series.ThunderDragon,
        songSource: { songName: 'Fly to Live I', videoId: 'Gtz9ZfaG2m8' },
    },
    {
        name: 'Thunder Force III',
        alias: 'Thunder Force AC',
        series: Series.ThunderForce,
        songSource: [
            { songName: 'Back to the Fire', videoId: '7xEa6gf_RGk' },
            { songName: 'Venus Fire', videoId: 'g8Xcaes8ALM' },
            { songName: 'The Grubby Dark Blue', videoId: 'judFwTuOGU4' },
            { songName: 'Truth', videoId: 'KwEBp9_Znr0' },
            { songName: 'Final Take a Chance', videoId: 'CcNiXoLdTLU' },
        ],
    },
    {
        name: 'Thunder Force IV',
        series: Series.ThunderForce,
        songSource: [
            { songName: 'Fighting Back', videoId: 'IJE-iAE1Mt8' },
            { songName: 'Space Walk', videoId: 'XKvKOx4uIPg' },
            { songName: 'The Sky Line', videoId: 'KEnYrJynuSc' },
            { songName: 'Sand Hell', videoId: 'KOzgUtumOo0' },
        ],
    },
    {
        name: 'Thunder Force V',
        series: Series.ThunderForce,
        songSource: [
            { songName: 'Legendary Wings', videoId: 'YR1xrjSvOZw' },
            { songName: 'Beast Jungle', videoId: '0Sl0A8Sm5aI' },
            { songName: 'Rising Blue Lightning', videoId: '8GVoLKNuGuI' },
        ],
    },
    {
        name: 'Thunder Force VI',
        series: Series.ThunderForce,
        songSource: [
            { songName: 'Ruined Green', videoId: 'Vep8fRGwGKE' },
            { songName: 'Bio Flame', videoId: 'oAEs_LNWNzc' },
            { songName: 'Ever Blue', videoId: 'omLCF6mfoNg' },
        ],
    },
    {
        name: 'Tiger-Heli',
        songSource: {
            songName: 'First Mission ~ Look Out',
            arrangements: [
                {
                    source: 'Arcade',
                    videoId: 'mTdJBHL-iIE',
                    startTime: 1,
                    endTime: 64,
                },
                {
                    source: 'NES',
                    videoId: 'qU_mllB2Vr8',
                    startTime: 0,
                    endTime: 188,
                },
            ] },
    },
    {
        name: 'Touhou 1: Highly Responsive to Prayers',
        series: Series.Touhou,
        songSource: { songName: 'Eternal Shrine Maiden', videoId: 'pixjDAEADYY' },
    },
    {
        name: 'Touhou 2: Story of Eastern Wonderland',
        series: Series.Touhou,
        songSource: { songName: 'Hakurei ~ Eastern Wind', videoId: '-1qf-DCu9ZM' },
    },
    {
        name: 'Touhou 3: Phantasmagoria of Dim. Dream',
        series: Series.Touhou,
        songSource: [
            { songName: 'Eastern Mystical Love Consultation', videoId: 'mUJm5TLnE80' },
            { songName: 'Reincarnation', videoId: 'l3jJnQRtAUk' },
            { songName: 'Dim. Dream', videoId: 'U_RQnQ7aQU4' },
            { songName: 'Tabula rasa ~ The Empty Girl', videoId: 'VJ1EAnTUQq0' },
            { songName: 'Manaical Princess', videoId: 'iRjWLLI0K7U' },
            { songName: 'Vanishing Dream ~ Lost Dream', videoId: 'Q8wO4plpXvA' },
            { songName: 'Visionary Game ~ Dream War', videoId: 'FLOqCMC1bfc' },
        ],
    },
    {
        name: 'Touhou 4: Lotus Land Story',
        series: Series.Touhou,
        songSource: [
            { songName: 'Witching Dream', videoId: 'EK8BsPAyXRE' },
            { songName: "Selene's Light", videoId: '0Dp-5Q6POXU' },
        ],
    },
    {
        name: 'Touhou 5: Mystic Square',
        series: Series.Touhou,
        songSource: { songName: 'Dream Express', videoId: 'Ylzq72GG_cM' },
    },
    {
        name: 'Touhou 6: Embodiment of Scarlet Devil',
        series: Series.Touhou,
        songSource: {
            songName: 'A Soul as Red as a Ground Cherry',
            arrangements: [
                { videoId: '2-zBXJKw5IQ', source: 'Original' },
                { videoId: 'QSH1lc4e_Is', source: 'New Classic' },
            ] },
    },
    {
        name: 'Touhou 7: Perfect Cherry Blossom',
        series: Series.Touhou,
        songSource: { songName: 'Paradise ~ Deep Mountain', videoId: 'vkX5OpV_cRs' },
    },
    {
        name: 'Touhou 8: Imperishable Night',
        series: Series.Touhou,
        songSource: { songName: 'Illusionary Night ~ Ghostly Eyes', videoId: 'jinJ4ObsrNc' },
    },
    {
        name: 'Touhou 9: Phantasmagoria of Flower View',
        series: Series.Touhou,
        songSource: [
            { songName: 'Adventure of the Lovestruck Tomboy', videoId: 'QYYHxR4Ry4E' },
            { songName: 'Ghostly Band ~ Phantom Ensemble', videoId: 'GW4v7sU5JAs' },
            { songName: 'Deaf to All but the Song ~ Flower Mix', videoId: 'wBqeCV6H5zo' },
        ],
    },
    {
        name: 'Touhou 9.5: Shoot the Bullet',
        series: Series.Touhou,
        songSource: { songName: 'Wind Circulation ~ Wind Tour', videoId: 'UbmTCwrdtkM' },
    },
    {
        name: 'Touhou 10: Mountain of Faith',
        series: Series.Touhou,
        songSource: {
            songName: 'A God That Misses People ~ Romantic Fall',
            videoId: '-NJWjmBT1qo',
        },
    },
    {
        name: 'Touhou 11: Subterranean Animism',
        series: Series.Touhou,
        songSource: { songName: 'The Dark Blowhole', videoId: 'MFCAB3KfBcI' },
    },
    {
        name: 'Touhou 12: Undefined Fantastic Object',
        series: Series.Touhou,
        songSource: { songName: 'At the End of Spring', videoId: 'nn2BUBM-hQ4' },
    },
    {
        name: 'Touhou 12.5: Double Spoiler',
        series: Series.Touhou,
        songSource: { songName: 'The Mystery in Your Town', videoId: 'Sl5szUesJEk' },
    },
    {
        name: 'Touhou 12.8: Great Fairy Wars',
        series: Series.Touhou,
        songSource: { songName: 'The Refrain of the Lovely Great War', videoId: 'IrCcyn7qzdA' },
    },
    {
        name: 'Touhou 13: Ten Desires',
        series: Series.Touhou,
        songSource: { songName: 'Night Sakura of Dead Spirits', videoId: 'S_s2InH_pFk' },
    },
    {
        name: 'Touhou 14: Double Dealing Character',
        series: Series.Touhou,
        songSource: { songName: 'Mist Lake', videoId: 'mo1glRtlyTg' },
    },
    {
        name: 'Touhou 14.3: Impossible Spell Card',
        series: Series.Touhou,
        songSource: { songName: 'Cheat Against the Impossible Danmaku', videoId: 'CDwMR67w2HA' },
    },
    {
        name: 'Touhou 15: Legacy of Lunatic Kingdom',
        series: Series.Touhou,
        songSource: { songName: 'Unforgettable, the Nostalgic Greenery', videoId: 'ucuIXF4YwNY' },
    },
    {
        name: 'Touhou 16: Hidden Star in Four Seasons',
        series: Series.Touhou,
        songSource: { songName: 'A Star of Hope Rises in the Blue Sky', videoId: 'PVva0VzDAR8' },
    },
    {
        name: 'Touhou 16.5: Violet Detector',
        series: Series.Touhou,
        songSource: { songName: 'Lucid Dreamer', videoId: '2xI9Gm_CGbI' },
    },
    {
        name: 'Touhou 17: Wily Beast and Weakest Creature',
        series: Series.Touhou,
        songSource: { songName: 'The Lamentations Known Only by Jizo', videoId: 'uJ6VscWKMzA' },
    },
    {
        name: 'Touhou 18: Unconnected Marketeers',
        series: Series.Touhou,
        songSource: { songName: 'A Shower of Strange Occurrences', videoId: 'W3HOWV3aY_s' },
    },
    {
        name: 'Touhou 18.5: 100th Black Market',
        series: Series.Touhou,
        songSource: { songName: 'An Exciting and Familiar Gensokyo', videoId: 'JsUmqNi0Hhk' },
    },
    {
        name: 'Touhou 19: Unfinished Dream of All Living Ghost',
        series: Series.Touhou,
        songSource: { songName: 'The World is Made in an Adorable Way', videoId: 'RpvCTe2FN1E' },
    },
    {
        name: 'Touhou 20: Fossilized Wonders',
        series: Series.Touhou,
        songSource: { songName: 'Beloved Dwelling of Dust', videoId: 'SSZT4pV3RFA' },
    },
    {
        name: 'Trizeal',
        series: Series.Zeal,
        songSource: { songName: 'Cloudy Today, Again!', videoId: '1BiLJgH3hCM', startTime: 41, endTime: 162 },
    },
    {
        name: 'Trouble Witches Episode 1 ~Daughters of Amalgam~',
        alias: [
            'Trouble Witches AC',
            'Trouble Witches NEO!',
        ],
        songSource: { songName: 'Catch up with and overtake that express train!', videoId: 'SP42NFfj-FA' },
    },
    {
        name: 'Truxton',
        series: Series.Truxton,
        alias: 'Tatsujin',
        songSource: {
            songName: 'Brave Man, Far Away',
            arrangements: [
                {
                    source: 'Arcade',
                    videoId: 'HjuWpzKt5QQ',
                },
                {
                    source: 'Mega Drive',
                    videoId: 'PwuBChnj7UI',
                    endTime: 129,
                },
                {
                    source: 'PC Engine',
                    videoId: 'BpT6wqbxeeM',
                },
            ],
        },
    },
    {
        name: 'Truxton II',
        alias: 'Tatsujin Oh',
        songSource: { songName: 'Live in Future', videoId: 'xgxFHJZrAfc' },
    },
    {
        name: 'Truxton Extreme',
        sortName: 'Truxton III',
        songSource: { songName: 'Brave Man, Far Away', videoId: 't2_9wKIo5h4' },
    },
    {
        name: 'Turbo Force',
        songSource: { songName: 'Stage 1 & 6', videoId: 'QB4vsrMuWNM' },
    },
    {
        name: 'Twin Cobra',
        songSource: {
            songName: 'Challenge ~ Break a Leg',
            arrangements: [
                {
                    source: 'Arcade',
                    videoId: '5hwAES50kkQ',
                },
                {
                    source: 'NES',
                    videoId: 'n3UCfoz2JTY',
                    startTime: 0,
                    endTime: 133,
                },
                {
                    source: 'Mega Drive',
                    videoId: '2jlexX27808',
                    startTime: 0,
                    endTime: 119,
                },
            ],
        },
    },
    {
        name: 'Twin Hawk',
        songSource: {
            songName: 'Ray of Hope ~ Wake Up, to The Sky',
            arrangements: [
                {
                    source: 'Arcade',
                    videoId: 'nG-9_Az9Ffo',
                    startTime: 2,
                    endTime: 206,
                },
                {
                    source: 'Mega Drive',
                    videoId: '7cE3lfpzYR0',
                    startTime: 46,
                    endTime: 276,
                },
                {
                    source: 'PC Engine',
                    videoId: '082LACEM6AM',
                    startTime: 0,
                    endTime: 223,
                },
            ],
        },
    },
    {
        name: 'Twinbee',
        series: Series.Twinbee,
        songSource: {
            songName: 'Start ~ Main BGM Lv 0',
            arrangements: [
                { source: 'Arcade', videoId: 'j3sr__rdFmA' },
                { source: 'NES', videoId: 'HfHiIrZHHro' },
            ],
        },
    },
    {
        name: 'Twinbee 3: Poko Poko Daimaou',
        series: Series.Twinbee,
        songSource: { songName: 'Start ~ Tiny Boy', videoId: 'JnMhHf37xeY', startTime: 42, endTime: 353 },
    },
    {
        name: 'Twinbee Yahho!',
        series: Series.Twinbee,
        songSource: { songName: 'Twin Flight', videoId: '4hG606bVSZU' },
    },
    {
        name: 'Twinkle Star Sprites',
        series: Series.TwinkleStarSprites,
        songSource: { songName: 'Applicot Ground', videoId: '-UpVxnCIfFc' },
    },
    {
        name: 'Twinkle Star Sprites: La Petite Princesse',
        series: Series.TwinkleStarSprites,
        songSource: { songName: 'Applicot Ground', videoId: 'feCSnMH9kHE' },
    },
    {
        name: 'Tyrian',
        songSource: { songName: 'Tyrian, the level', videoId: 'wNnTGbbDJfo' },
    },
    {
        name: 'U.N. Defense Force: Earth Joker',
        songSource: { songName: 'Round 1', videoId: 'h70kkYY4SC4' },
    },
    {
        name: 'U.N. Squadron',
        alias: 'Area 88',
        songSource: {
            songName: 'Oil Field',
            arrangements: [
                {
                    source: 'Arcade',
                    videoId: 'DZnMcxaTI5Q',
                },
                {
                    source: 'Super Nintendo',
                    videoId: 'zSFm_EaLRmQ',
                },
            ],
        },
    },
    {
        name: 'Under Defeat',
        songSource: {
            songName: "Don't Look Back", // Original song is listed in soundtrack as 'Can't Come Back' but HD soundtrack refers to it as 'Don't Look Back', will use most recent translation
            arrangements: [
                { source: 'Original', videoId: 'ynspAkuNVSg' },
                { source: 'HD', videoId: '4T6uakczxfU' },
            ],
        },
    },
    {
        name: 'Varth: Operation Thunderstorm',
        songSource: { songName: 'Stage 1, 16', videoId: 'x1H0Otv5R_E' },
    },
    {
        name: 'Vasara',
        series: Series.Vasara,
        songSource: { songName: 'Here is Mr. Sanada Yukimura', videoId: 'G6DMPvVzMPg' },
    },
    {
        name: 'Vasara 2',
        series: Series.Vasara,
        songSource: { songName: 'Like the Wind', videoId: '_Di0WbKOkHg' },
    },
    {
        name: 'Viewpoint',
        songSource: {
            songName: 'Not All There',
            arrangements: [
                { source: 'Neo Geo', videoId: 'NUrSBCSGTiY' },
                { source: 'Mega Drive', videoId: 'hW4oYFeUV-U' },
                { source: 'Sharp X68000', videoId: 'nUzbmPTsmo4' },
            ],
        },
    },
    {
        name: 'Viewpoint (PS1)',
        songSource: {
            songName: 'This Will Be Mine',
            videoId: 'yV_kMe3I0og',
        },
    },
    {
        name: 'Vimana',
        songSource: {
            songName: 'Opening ~ Space High',
            videoId: 'yMhVyFzxBCU',
            startTime: 2,
            endTime: 120,
        },
    },
    {
        name: 'Viper Phase 1',
        songSource: { songName: 'Go Straight Ahead', videoId: 'GUILDdRfmxw' },
    },
    {
        name: 'Vulgus',
        songSource: { songName: 'Main BGM', videoId: 'Y6gEyApB4b4' },
    },
    {
        name: 'Wolflame',
        songSource: { songName: 'Stage 1, 4', videoId: 'PStagEoZemM' },
    },
    {
        name: 'X Multiply',
        songSource: { songName: 'Into the Human Body', videoId: 'MwwduquIWIo' },
    },
    {
        name: 'Xevious',
        songSource: { songName: 'In-game Music', videoId: 'pOtncMoOB0I' },
    },
    {
        name: 'Xevious 3D/G',
        songSource: {
            songName: 'Area 1',
            arrangements: [
                { source: 'Original', videoId: 'UUNG-NbCbHU' },
                { source: 'Arrange', videoId: 'enZ-rEt7U_A' },
            ],
        },
    },
    {
        name: 'Xevious Arrangement',
        songSource: { songName: 'Area 1 & 4', videoId: 'tQMQJKFb4DU' },
    },
    {
        name: 'Xiizeal',
        alias: 'XII Stag',
        series: Series.Zeal,
        songSource: { songName: 'Stage 1', videoId: 'CbFsLpKZcUA' },
    },
    {
        name: 'Zanac',
        songSource: {
            songName: 'Area 1',
            arrangements: [
                { source: 'NES', videoId: '3rNeul9QZ7w' },
                { source: 'MSX', videoId: 'mTOFoidc_04' },
            ],
        },
    },
    {
        name: 'Zanac Neo',

        songSource: { songName: 'Instant Replicant', videoId: 'J6E1JpQmrMU' },
    },
    {
        name: 'Zed Blade',
        songSource: { songName: 'Shootaholic [Shockout MIX]', videoId: 'h35vxyOrmrA' },
    },
    {
        name: 'Zero Gunner',
        series: Series.ZeroGunner,
        songSource: { songName: 'The Omen of Destruction', videoId: 'G2I1fsIpJUk' },
    },
    {
        name: 'Zero Gunner 2',
        series: Series.ZeroGunner,
        songSource: [
            { songName: 'Submergence City 1', videoId: 'bOIVzez4boc' },
            { songName: 'Marine Base 1', videoId: 'OKp8lpLtQ9Y' },
            { songName: 'Alpine Armored Train 1', videoId: 'fXQvL6Yw1C4' },
            { songName: 'Sea of Cloud 1', videoId: 'dgeuBFgpIvc' },
        ],
    },
    {
        name: 'Zero Wing',
        songSource: {
            songName: 'Open Your Eyes',
            arrangements: [
                {
                    source: 'Arcade',
                    videoId: 'u9GfzfjAFNo',
                },
                {
                    source: 'Mega Drive',
                    videoId: 'heMdH4ne0JQ',
                },
                {
                    source: 'PC Engine',
                    videoId: 'jYqboWg4KOc',
                },
            ],
        },
    },
    {
        name: 'ZeroRanger',
        songSource: { songName: 'It May Be Greenish', videoId: 'U0MXZ_WXtsM' },
    },
    {
        name: 'Zip Zip Zing',
        songSource: { songName: 'Stage 1, 3, 5', videoId: 'RXFcfd1oh4g', startTime: 2, endTime: 51 },
    },
];

/*
    Delta is a compilation, need to look into how to handle this more
    {
        name: 'Psyvariar Delta',
        series: Series.Psyvariar,
        songSource: { songName: 'Earth', videoId: '9Sa2ymKCQUI' },
    },
*/

function isPlayableArrangement(arrangement: SongArrangement): arrangement is PlayableSongArrangement {
    return !!arrangement.videoId;
}

// Drops a song source entirely if it has no video (single-video form), or narrows it down to
// only its playable arrangements (arranged form) — dropping it too if none remain.
function toPlayableSongEntry(source: SongEntry): PlayableSongEntry | undefined {
    if ('arrangements' in source) {
        const arrangements = source.arrangements.filter(isPlayableArrangement);
        return arrangements.length > 0
            ? { songName: source.songName, arrangements: arrangements as [PlayableSongArrangement, ...PlayableSongArrangement[]] }
            : undefined;
    }
    return source.videoId
        ? { songName: source.songName, videoId: source.videoId, startTime: source.startTime, endTime: source.endTime }
        : undefined;
}

// A game is only eligible for the quiz once it has at least one playable song source left (see
// the note above gameEntries); entries left with none are skipped here but still appear, in full,
// on the song list.
function toPlayableGameEntry(entry: GameEntry): Omit<GameEntryWithId, 'id'> | undefined {
    const sources = Array.isArray(entry.songSource) ? entry.songSource : [entry.songSource];
    const playableSources = sources.map(toPlayableSongEntry).filter((s): s is PlayableSongEntry => s !== undefined);
    if (playableSources.length === 0) return undefined;
    const songSource = Array.isArray(entry.songSource)
        ? (playableSources as [PlayableSongEntry, ...PlayableSongEntry[]])
        : playableSources[0]!;
    return { ...entry, songSource };
}

export const games: GameEntryWithId[] = gameEntries
    .map(toPlayableGameEntry)
    .filter((entry): entry is Omit<GameEntryWithId, 'id'> => entry !== undefined)
    .map((entry, index) => ({ ...entry, id: index + 1 }));

const gamesById: ReadonlyMap<number, GameEntryWithId> = new Map(games.map((game) => [game.id, game]));

export function findGame(id: number): GameEntryWithId | undefined {
    return gamesById.get(id);
}

/** A game's alternative names as an array (the data allows either a single string or several). */
export function aliasesOf(game: { alias?: string | string[] }): string[] {
    if (!game.alias) return [];
    return Array.isArray(game.alias) ? game.alias : [game.alias];
}

export const totalShmups: number = games.length;

export const totalSongs: number = games.reduce((count, game) => {
    const sources = Array.isArray(game.songSource) ? game.songSource : [game.songSource];
    return count + sources.reduce((c, source) => c + ('arrangements' in source ? source.arrangements.length : 1), 0);
}, 0);
