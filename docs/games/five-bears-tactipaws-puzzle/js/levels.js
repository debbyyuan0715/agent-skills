/* Five Bears Tacti-Paws - 50 levels in 5 chapters of 10, plus bonus level 51 (chapter 6).
 * par is the BFS optimum and solution is one optimal line; after editing a board
 * run: node verify-levels.cjs && node tools/audit-levels.cjs
 * v1 is the id the level had in the 30-level release (used to migrate old saves).
 * Tiles: # wall  . floor  ~ water  = ice  1-5 switch  A-E gate  space = void */
(function (root) {
  'use strict';
  var LEVELS = [
    {
      id: 1, chapter: 1, name: 'First Steps', par: 4, v1: 1,
      rows: [
        ' ... ',
        '.....',
        '..#..',
        '.....',
        ' ... '
      ],
      crates: [],
      bears: [
        { id: 'pop', start: [1,3], goal: [3,1] }
      ],
      solution: [
        { bear: 'pop', dir: 'U', type: 'step' }, { bear: 'pop', dir: 'U', type: 'step' }, { bear: 'pop', dir: 'R', type: 'step' },
        { bear: 'pop', dir: 'R', type: 'step' }
      ]
    },
    {
      id: 2, chapter: 1, name: 'Doorway Crate', par: 4, v1: 2,
      rows: [
        '..#..',
        '..#..',
        '.....',
        '..#..',
        '..#..'
      ],
      crates: [[2,2]],
      bears: [
        { id: 'pop', start: [1,2], goal: [4,1] }
      ],
      solution: [
        { bear: 'pop', dir: 'R', type: 'step' }, { bear: 'pop', dir: 'R', type: 'step' }, { bear: 'pop', dir: 'U', type: 'step' },
        { bear: 'pop', dir: 'R', type: 'step' }
      ]
    },
    {
      id: 3, chapter: 1, name: 'Over the Stream', par: 5, v1: 3,
      rows: [
        '.~~..',
        '.~~..',
        '..~..',
        '.~~..',
        '.~~..'
      ],
      crates: [],
      bears: [
        { id: 'ink', start: [0,3], goal: [4,1] }
      ],
      solution: [
        { bear: 'ink', dir: 'U', type: 'step' }, { bear: 'ink', dir: 'R', type: 'step' }, { bear: 'ink', dir: 'R', type: 'leap' },
        { bear: 'ink', dir: 'U', type: 'step' }, { bear: 'ink', dir: 'R', type: 'step' }
      ]
    },
    {
      id: 4, chapter: 1, name: 'Long Slide', par: 5, v1: 4,
      rows: [
        ' ==.. ',
        '.===. ',
        '==#===',
        ' .#=..',
        ' .===.'
      ],
      crates: [],
      bears: [
        { id: 'mochi', start: [1,4], goal: [0,1] }
      ],
      solution: [
        { bear: 'mochi', dir: 'R', type: 'step' }, { bear: 'mochi', dir: 'U', type: 'step' }, { bear: 'mochi', dir: 'L', type: 'step' },
        { bear: 'mochi', dir: 'U', type: 'step' }, { bear: 'mochi', dir: 'L', type: 'step' }
      ]
    },
    {
      id: 5, chapter: 1, name: 'One Bubble', par: 5, v1: 5,
      rows: [
        '.....',
        '.....',
        '~~~~~',
        '.....',
        '.....'
      ],
      crates: [],
      bears: [
        { id: 'dot', start: [1,1], goal: [3,3] }
      ],
      solution: [
        { bear: 'dot', dir: 'R', type: 'step' }, { bear: 'dot', dir: 'R', type: 'step' }, { bear: 'dot', dir: 'D', type: 'bubble' },
        { bear: 'dot', dir: 'D', type: 'step' }, { bear: 'dot', dir: 'D', type: 'step' }
      ]
    },
    {
      id: 6, chapter: 1, name: 'Hold the Door', par: 6, v1: 6,
      rows: [
        '..#..',
        '1.#..',
        '..A..',
        '..#..',
        '..#..'
      ],
      crates: [],
      bears: [
        { id: 'bao', start: [1,0], goal: [0,0] },
        { id: 'pop', start: [1,3], goal: [3,2] }
      ],
      solution: [
        { bear: 'bao', dir: 'D', type: 'step' }, { bear: 'bao', dir: 'L', type: 'step' }, { bear: 'pop', dir: 'U', type: 'step' },
        { bear: 'pop', dir: 'R', type: 'step' }, { bear: 'pop', dir: 'R', type: 'step' }, { bear: 'bao', dir: 'U', type: 'step' }
      ]
    },
    {
      id: 7, chapter: 1, name: 'Two-Crate Shuffle', par: 6,
      rows: [
        '  .  ',
        '.... ',
        '...# ',
        ' ..  ',
        ' ..  '
      ],
      crates: [[1,2],[2,1]],
      bears: [
        { id: 'pop', start: [2,4], goal: [2,0] }
      ],
      solution: [
        { bear: 'pop', dir: 'U', type: 'step' }, { bear: 'pop', dir: 'U', type: 'step' }, { bear: 'pop', dir: 'L', type: 'step' },
        { bear: 'pop', dir: 'U', type: 'step' }, { bear: 'pop', dir: 'R', type: 'step' }, { bear: 'pop', dir: 'U', type: 'step' }
      ]
    },
    {
      id: 8, chapter: 1, name: 'Up and Over', par: 6,
      rows: [
        ' ..~.',
        ' .~~.',
        '..#~~',
        '.~~~.',
        '.~.~~'
      ],
      crates: [],
      bears: [
        { id: 'ink', start: [4,0], goal: [1,1] },
        { id: 'pop', start: [1,2], goal: [1,0] }
      ],
      solution: [
        { bear: 'ink', dir: 'L', type: 'leap' }, { bear: 'ink', dir: 'L', type: 'step' }, { bear: 'pop', dir: 'U', type: 'step' },
        { bear: 'ink', dir: 'D', type: 'leap' }, { bear: 'pop', dir: 'U', type: 'step' }, { bear: 'ink', dir: 'U', type: 'step' }
      ]
    },
    {
      id: 9, chapter: 1, name: 'Stepping Suds', par: 7,
      rows: [
        '~~~#.',
        '...~.',
        '#~~~#',
        '~~.~~',
        '~~...'
      ],
      crates: [],
      bears: [
        { id: 'dot', start: [2,3], goal: [4,0] }
      ],
      solution: [
        { bear: 'dot', dir: 'U', type: 'bubble' }, { bear: 'dot', dir: 'U', type: 'step' }, { bear: 'dot', dir: 'U', type: 'step' },
        { bear: 'dot', dir: 'R', type: 'bubble' }, { bear: 'dot', dir: 'R', type: 'step' }, { bear: 'dot', dir: 'R', type: 'step' },
        { bear: 'dot', dir: 'U', type: 'step' }
      ]
    },
    {
      id: 10, chapter: 1, name: 'Soft Landing', par: 7,
      rows: [
        '.=====',
        '==#.#=',
        '=.===.',
        '.=.#.=',
        ' =.==='
      ],
      crates: [],
      bears: [
        { id: 'mochi', start: [0,0], goal: [4,3] },
        { id: 'pop', start: [5,2], goal: [3,1] }
      ],
      solution: [
        { bear: 'mochi', dir: 'R', type: 'step' }, { bear: 'pop', dir: 'L', type: 'step' }, { bear: 'mochi', dir: 'D', type: 'step' },
        { bear: 'pop', dir: 'L', type: 'step' }, { bear: 'mochi', dir: 'L', type: 'step' }, { bear: 'mochi', dir: 'D', type: 'step' },
        { bear: 'pop', dir: 'U', type: 'step' }
      ]
    },
    {
      id: 11, chapter: 2, name: 'Head Hop', par: 6, v1: 7,
      rows: [
        '~.#   ',
        '~~~~~ ',
        '.~~.. ',
        '..~#..',
        ' .....'
      ],
      crates: [],
      bears: [
        { id: 'ink', start: [1,3], goal: [2,4] },
        { id: 'mochi', start: [4,4], goal: [1,4] }
      ],
      solution: [
        { bear: 'ink', dir: 'D', type: 'step' }, { bear: 'mochi', dir: 'L', type: 'step' }, { bear: 'mochi', dir: 'L', type: 'step' },
        { bear: 'ink', dir: 'R', type: 'leap' }, { bear: 'mochi', dir: 'L', type: 'step' }, { bear: 'ink', dir: 'L', type: 'step' }
      ]
    },
    {
      id: 12, chapter: 2, name: 'Damp Delivery', par: 7, v1: 8,
      rows: [
        '~~..~ ',
        '....~~',
        '#.~~~~',
        '~#.~~ ',
        '~~... '
      ],
      crates: [[2,3]],
      bears: [
        { id: 'dot', start: [1,2], goal: [2,1] },
        { id: 'pop', start: [2,4], goal: [1,1] }
      ],
      solution: [
        { bear: 'dot', dir: 'R', type: 'bubble' }, { bear: 'pop', dir: 'U', type: 'step' }, { bear: 'pop', dir: 'U', type: 'step' },
        { bear: 'pop', dir: 'U', type: 'step' }, { bear: 'dot', dir: 'R', type: 'step' }, { bear: 'pop', dir: 'L', type: 'step' },
        { bear: 'dot', dir: 'U', type: 'step' }
      ]
    },
    {
      id: 13, chapter: 2, name: 'Twice Bubbled', par: 7, v1: 9,
      rows: [
        '.~~~~~',
        '~~.~.~',
        '~..~~.',
        '~~..~~',
        '.~#~~ ',
        '..#.~ '
      ],
      crates: [],
      bears: [
        { id: 'dot', start: [1,2], goal: [2,2] },
        { id: 'ink', start: [0,4], goal: [5,2] }
      ],
      solution: [
        { bear: 'dot', dir: 'L', type: 'bubble' }, { bear: 'dot', dir: 'R', type: 'step' }, { bear: 'ink', dir: 'U', type: 'leap' },
        { bear: 'ink', dir: 'R', type: 'step' }, { bear: 'dot', dir: 'R', type: 'bubble' }, { bear: 'ink', dir: 'R', type: 'leap' },
        { bear: 'ink', dir: 'R', type: 'leap' }
      ]
    },
    {
      id: 14, chapter: 2, name: 'Gate by the Pond', par: 8, v1: 10,
      rows: [
        '~~~~.~',
        '~..~~~',
        '~~A~~#',
        '.~~..~',
        '~~.1#~',
        '~~~~~~'
      ],
      crates: [],
      bears: [
        { id: 'bao', start: [4,3], goal: [1,1] },
        { id: 'dot', start: [2,4], goal: [3,3] }
      ],
      solution: [
        { bear: 'bao', dir: 'L', type: 'step' }, { bear: 'dot', dir: 'U', type: 'bubble' }, { bear: 'bao', dir: 'L', type: 'step' },
        { bear: 'dot', dir: 'R', type: 'step' }, { bear: 'bao', dir: 'U', type: 'step' }, { bear: 'bao', dir: 'U', type: 'step' },
        { bear: 'bao', dir: 'L', type: 'step' }, { bear: 'dot', dir: 'U', type: 'step' }
      ]
    },
    {
      id: 15, chapter: 2, name: 'Skate Past the Crate', par: 8, v1: 11,
      rows: [
        '.~..  ',
        '=~#=  ',
        '=##.. ',
        '..... ',
        ' .##.~',
        ' ....~'
      ],
      crates: [[3,3]],
      bears: [
        { id: 'mochi', start: [4,5], goal: [3,0] },
        { id: 'pop', start: [4,4], goal: [2,3] }
      ],
      solution: [
        { bear: 'pop', dir: 'U', type: 'step' }, { bear: 'mochi', dir: 'U', type: 'step' }, { bear: 'pop', dir: 'L', type: 'step' },
        { bear: 'mochi', dir: 'U', type: 'step' }, { bear: 'mochi', dir: 'U', type: 'step' }, { bear: 'mochi', dir: 'L', type: 'step' },
        { bear: 'mochi', dir: 'U', type: 'step' }, { bear: 'pop', dir: 'L', type: 'step' }
      ]
    },
    {
      id: 16, chapter: 2, name: 'Pond Party', par: 9, v1: 12,
      rows: [
        '...~~.',
        '..#~~#',
        '..#~~.',
        '~.#.~~',
        '~.~~~~',
        '~~~   '
      ],
      crates: [],
      bears: [
        { id: 'dot', start: [1,0], goal: [2,0] },
        { id: 'ink', start: [5,0], goal: [1,2] },
        { id: 'bao', start: [1,1], goal: [1,4] }
      ],
      solution: [
        { bear: 'dot', dir: 'R', type: 'step' }, { bear: 'dot', dir: 'R', type: 'bubble' }, { bear: 'ink', dir: 'L', type: 'leap' },
        { bear: 'ink', dir: 'L', type: 'leap' }, { bear: 'bao', dir: 'D', type: 'step' }, { bear: 'ink', dir: 'D', type: 'step' },
        { bear: 'bao', dir: 'D', type: 'step' }, { bear: 'ink', dir: 'D', type: 'step' }, { bear: 'bao', dir: 'D', type: 'step' }
      ]
    },
    {
      id: 17, chapter: 2, name: 'Crate Ferry', par: 9,
      rows: [
        '~~.~~~',
        '~#~~.~',
        '...#..',
        '..~...',
        '~~~~~.',
        '~~~.~~'
      ],
      crates: [[3,3],[3,5]],
      bears: [
        { id: 'dot', start: [0,3], goal: [4,3] },
        { id: 'pop', start: [2,2], goal: [4,2] }
      ],
      solution: [
        { bear: 'dot', dir: 'R', type: 'step' }, { bear: 'dot', dir: 'R', type: 'bubble' }, { bear: 'pop', dir: 'D', type: 'step' },
        { bear: 'pop', dir: 'R', type: 'step' }, { bear: 'dot', dir: 'R', type: 'step' }, { bear: 'pop', dir: 'R', type: 'step' },
        { bear: 'dot', dir: 'R', type: 'step' }, { bear: 'pop', dir: 'U', type: 'step' }, { bear: 'dot', dir: 'R', type: 'step' }
      ]
    },
    {
      id: 18, chapter: 2, name: 'Pondside Latch', par: 9,
      rows: [
        ' ~~#..',
        '~.~#..',
        '~~#~~A',
        '~...1.',
        '..#.~~',
        '~~..~~'
      ],
      crates: [],
      bears: [
        { id: 'bao', start: [5,0], goal: [3,3] },
        { id: 'ink', start: [4,1], goal: [1,3] }
      ],
      solution: [
        { bear: 'bao', dir: 'D', type: 'step' }, { bear: 'ink', dir: 'D', type: 'leap' }, { bear: 'bao', dir: 'D', type: 'step' },
        { bear: 'bao', dir: 'D', type: 'step' }, { bear: 'ink', dir: 'L', type: 'step' }, { bear: 'bao', dir: 'L', type: 'step' },
        { bear: 'ink', dir: 'L', type: 'step' }, { bear: 'bao', dir: 'L', type: 'step' }, { bear: 'ink', dir: 'L', type: 'step' }
      ]
    },
    {
      id: 19, chapter: 2, name: 'Skater on Suds', par: 10,
      rows: [
        '.==. ',
        '.#.~ ',
        '=#~..',
        '==~==',
        ' .~..',
        ' .~. '
      ],
      crates: [],
      bears: [
        { id: 'dot', start: [2,1], goal: [3,4] },
        { id: 'mochi', start: [0,0], goal: [3,5] }
      ],
      solution: [
        { bear: 'dot', dir: 'R', type: 'bubble' }, { bear: 'mochi', dir: 'R', type: 'step' }, { bear: 'mochi', dir: 'D', type: 'step' },
        { bear: 'mochi', dir: 'D', type: 'step' }, { bear: 'dot', dir: 'R', type: 'step' }, { bear: 'mochi', dir: 'D', type: 'step' },
        { bear: 'dot', dir: 'D', type: 'step' }, { bear: 'dot', dir: 'D', type: 'step' }, { bear: 'mochi', dir: 'D', type: 'step' },
        { bear: 'dot', dir: 'D', type: 'step' }
      ]
    },
    {
      id: 20, chapter: 2, name: 'Three in the Reeds', par: 10,
      rows: [
        '~~~~~~',
        '~~..~.',
        '~~~~#.',
        '.#~~.#',
        '.~....',
        '......'
      ],
      crates: [[0,4]],
      bears: [
        { id: 'dot', start: [3,4], goal: [2,4] },
        { id: 'pop', start: [0,3], goal: [2,5] },
        { id: 'ink', start: [3,5], goal: [5,1] }
      ],
      solution: [
        { bear: 'dot', dir: 'U', type: 'bubble' }, { bear: 'pop', dir: 'D', type: 'step' }, { bear: 'ink', dir: 'U', type: 'leap' },
        { bear: 'dot', dir: 'L', type: 'step' }, { bear: 'ink', dir: 'U', type: 'leap' }, { bear: 'dot', dir: 'L', type: 'bubble' },
        { bear: 'pop', dir: 'R', type: 'step' }, { bear: 'pop', dir: 'D', type: 'step' }, { bear: 'pop', dir: 'R', type: 'step' },
        { bear: 'ink', dir: 'R', type: 'leap' }
      ]
    },
    {
      id: 21, chapter: 3, name: 'Crate Brake', par: 9, v1: 13,
      rows: [
        '=.=.#..',
        '=#==...',
        '..==..=',
        '..#=#.=',
        '...#.==',
        '....=.='
      ],
      crates: [[2,5]],
      bears: [
        { id: 'mochi', start: [6,0], goal: [4,4] },
        { id: 'pop', start: [0,5], goal: [1,4] }
      ],
      solution: [
        { bear: 'mochi', dir: 'D', type: 'step' }, { bear: 'mochi', dir: 'D', type: 'step' }, { bear: 'mochi', dir: 'L', type: 'step' },
        { bear: 'pop', dir: 'R', type: 'step' }, { bear: 'pop', dir: 'R', type: 'step' }, { bear: 'mochi', dir: 'L', type: 'step' },
        { bear: 'mochi', dir: 'U', type: 'step' }, { bear: 'pop', dir: 'U', type: 'step' }, { bear: 'pop', dir: 'L', type: 'step' }
      ]
    },
    {
      id: 22, chapter: 3, name: 'Living Stopper', par: 9, v1: 14,
      rows: [
        '==.#.==',
        '===.##=',
        '==.==.=',
        '===.=#.',
        '===#=..',
        '=.====.'
      ],
      crates: [],
      bears: [
        { id: 'mochi', start: [6,5], goal: [3,1] },
        { id: 'ink', start: [2,0], goal: [5,2] }
      ],
      solution: [
        { bear: 'mochi', dir: 'L', type: 'step' }, { bear: 'ink', dir: 'L', type: 'step' }, { bear: 'mochi', dir: 'U', type: 'step' },
        { bear: 'ink', dir: 'D', type: 'leap' }, { bear: 'mochi', dir: 'R', type: 'step' }, { bear: 'ink', dir: 'R', type: 'step' },
        { bear: 'ink', dir: 'R', type: 'step' }, { bear: 'ink', dir: 'R', type: 'step' }, { bear: 'ink', dir: 'R', type: 'step' }
      ]
    },
    {
      id: 23, chapter: 3, name: 'Ice and Suds', par: 10, v1: 15,
      rows: [
        '===~~~ ',
        '=.#=.. ',
        '==.==. ',
        '~~=~~~~',
        ' .=~~..',
        ' ...~~ '
      ],
      crates: [],
      bears: [
        { id: 'mochi', start: [3,5], goal: [5,4] },
        { id: 'dot', start: [5,1], goal: [6,4] }
      ],
      solution: [
        { bear: 'mochi', dir: 'L', type: 'step' }, { bear: 'mochi', dir: 'U', type: 'step' }, { bear: 'dot', dir: 'D', type: 'step' },
        { bear: 'dot', dir: 'D', type: 'bubble' }, { bear: 'dot', dir: 'D', type: 'step' }, { bear: 'mochi', dir: 'R', type: 'step' },
        { bear: 'dot', dir: 'D', type: 'step' }, { bear: 'mochi', dir: 'D', type: 'step' }, { bear: 'dot', dir: 'R', type: 'step' },
        { bear: 'mochi', dir: 'D', type: 'step' }
      ]
    },
    {
      id: 24, chapter: 3, name: 'Three on Ice', par: 11, v1: 16,
      rows: [
        '...=.~.',
        '.=.=.=#',
        '###.#..',
        '...###.',
        '..#=.#~',
        '.~.==.~'
      ],
      crates: [[0,4]],
      bears: [
        { id: 'mochi', start: [5,2], goal: [3,2] },
        { id: 'ink', start: [0,1], goal: [6,0] },
        { id: 'pop', start: [0,5], goal: [1,4] }
      ],
      solution: [
        { bear: 'mochi', dir: 'U', type: 'step' }, { bear: 'mochi', dir: 'L', type: 'step' }, { bear: 'ink', dir: 'R', type: 'step' },
        { bear: 'ink', dir: 'R', type: 'step' }, { bear: 'mochi', dir: 'L', type: 'step' }, { bear: 'ink', dir: 'R', type: 'leap' },
        { bear: 'mochi', dir: 'D', type: 'step' }, { bear: 'ink', dir: 'U', type: 'step' }, { bear: 'ink', dir: 'R', type: 'leap' },
        { bear: 'pop', dir: 'U', type: 'step' }, { bear: 'pop', dir: 'R', type: 'step' }
      ]
    },
    {
      id: 25, chapter: 3, name: 'Maple Causeway', par: 11,
      rows: [
        '~~#.#1.',
        '~~#~~~.',
        '~~~...#',
        '.A#~~..',
        '~~~~#~~',
        '~.#~~~~'
      ],
      crates: [],
      bears: [
        { id: 'dot', start: [1,5], goal: [0,3] },
        { id: 'bao', start: [3,2], goal: [5,3] },
        { id: 'ink', start: [5,2], goal: [6,3] }
      ],
      solution: [
        { bear: 'dot', dir: 'U', type: 'bubble' }, { bear: 'dot', dir: 'U', type: 'step' }, { bear: 'bao', dir: 'R', type: 'step' },
        { bear: 'ink', dir: 'U', type: 'leap' }, { bear: 'dot', dir: 'U', type: 'step' }, { bear: 'dot', dir: 'L', type: 'step' },
        { bear: 'ink', dir: 'D', type: 'leap' }, { bear: 'ink', dir: 'D', type: 'step' }, { bear: 'bao', dir: 'R', type: 'step' },
        { bear: 'ink', dir: 'R', type: 'step' }, { bear: 'bao', dir: 'D', type: 'step' }
      ]
    },
    {
      id: 26, chapter: 3, name: 'Frozen Latch', par: 12, v1: 17,
      rows: [
        '.#=#.. ',
        '=#=#.=.',
        '====#=A',
        '====.#=',
        '.=.==.1',
        '   .==.'
      ],
      crates: [],
      bears: [
        { id: 'mochi', start: [5,0], goal: [0,0] },
        { id: 'bao', start: [6,5], goal: [4,3] }
      ],
      solution: [
        { bear: 'mochi', dir: 'D', type: 'step' }, { bear: 'bao', dir: 'U', type: 'step' }, { bear: 'mochi', dir: 'R', type: 'step' },
        { bear: 'mochi', dir: 'D', type: 'step' }, { bear: 'bao', dir: 'L', type: 'step' }, { bear: 'mochi', dir: 'D', type: 'step' },
        { bear: 'bao', dir: 'L', type: 'step' }, { bear: 'mochi', dir: 'L', type: 'step' }, { bear: 'bao', dir: 'U', type: 'step' },
        { bear: 'mochi', dir: 'L', type: 'step' }, { bear: 'mochi', dir: 'L', type: 'step' }, { bear: 'mochi', dir: 'U', type: 'step' }
      ]
    },
    {
      id: 27, chapter: 3, name: 'Leaf Ferry', par: 12,
      rows: [
        '   =..=',
        '   =~#=',
        '...#~~=',
        '=.~#~~.',
        '=.~..~ ',
        '..#.~~ '
      ],
      crates: [[3,4]],
      bears: [
        { id: 'pop', start: [4,4], goal: [1,3] },
        { id: 'dot', start: [0,5], goal: [2,2] },
        { id: 'mochi', start: [6,3], goal: [5,0] }
      ],
      solution: [
        { bear: 'dot', dir: 'U', type: 'step' }, { bear: 'dot', dir: 'R', type: 'step' }, { bear: 'dot', dir: 'R', type: 'bubble' },
        { bear: 'pop', dir: 'L', type: 'step' }, { bear: 'dot', dir: 'U', type: 'step' }, { bear: 'pop', dir: 'L', type: 'step' },
        { bear: 'pop', dir: 'L', type: 'step' }, { bear: 'dot', dir: 'U', type: 'step' }, { bear: 'pop', dir: 'U', type: 'step' },
        { bear: 'dot', dir: 'R', type: 'step' }, { bear: 'mochi', dir: 'U', type: 'step' }, { bear: 'mochi', dir: 'L', type: 'step' }
      ]
    },
    {
      id: 28, chapter: 3, name: 'Bubble Stopper', par: 13, v1: 18,
      rows: [
        '~~~~~~ ',
        '~~~~~~=',
        '.#~#~~=',
        '.##~.#~',
        '.~~~.~~',
        '..=#~~.',
        '  ..~~.'
      ],
      crates: [],
      bears: [
        { id: 'mochi', start: [3,6], goal: [1,5] },
        { id: 'dot', start: [0,4], goal: [0,5] },
        { id: 'ink', start: [4,3], goal: [3,6] }
      ],
      solution: [
        { bear: 'mochi', dir: 'L', type: 'step' }, { bear: 'dot', dir: 'D', type: 'step' }, { bear: 'dot', dir: 'R', type: 'step' },
        { bear: 'dot', dir: 'R', type: 'step' }, { bear: 'dot', dir: 'U', type: 'bubble' }, { bear: 'dot', dir: 'L', type: 'step' },
        { bear: 'dot', dir: 'L', type: 'step' }, { bear: 'ink', dir: 'D', type: 'step' }, { bear: 'ink', dir: 'L', type: 'leap' },
        { bear: 'mochi', dir: 'U', type: 'step' }, { bear: 'ink', dir: 'D', type: 'leap' }, { bear: 'mochi', dir: 'L', type: 'step' },
        { bear: 'ink', dir: 'R', type: 'step' }
      ]
    },
    {
      id: 29, chapter: 3, name: 'Double Cargo', par: 13,
      rows: [
        '~~#.   ',
        '~...~~ ',
        '#~#..~~',
        ' ~#~.~~',
        ' ~#~~..',
        ' ~~###.'
      ],
      crates: [[2,1],[3,1]],
      bears: [
        { id: 'pop', start: [3,0], goal: [5,4] },
        { id: 'dot', start: [4,2], goal: [6,5] }
      ],
      solution: [
        { bear: 'pop', dir: 'D', type: 'step' }, { bear: 'dot', dir: 'U', type: 'bubble' }, { bear: 'pop', dir: 'R', type: 'step' },
        { bear: 'dot', dir: 'D', type: 'step' }, { bear: 'pop', dir: 'D', type: 'step' }, { bear: 'dot', dir: 'D', type: 'bubble' },
        { bear: 'dot', dir: 'D', type: 'step' }, { bear: 'pop', dir: 'D', type: 'step' }, { bear: 'dot', dir: 'R', type: 'step' },
        { bear: 'pop', dir: 'D', type: 'step' }, { bear: 'dot', dir: 'R', type: 'step' }, { bear: 'pop', dir: 'R', type: 'step' },
        { bear: 'dot', dir: 'D', type: 'step' }
      ]
    },
    {
      id: 30, chapter: 3, name: 'Over the Latch', par: 14,
      rows: [
        '~~#~   ',
        '....   ',
        '..#..  ',
        '##~.~~ ',
        '..~~A~.',
        ' .1..#.',
        ' ..#   '
      ],
      crates: [[1,1]],
      bears: [
        { id: 'ink', start: [6,5], goal: [1,4] },
        { id: 'pop', start: [3,1], goal: [1,2] },
        { id: 'bao', start: [3,5], goal: [0,4] }
      ],
      solution: [
        { bear: 'ink', dir: 'U', type: 'step' }, { bear: 'pop', dir: 'L', type: 'step' }, { bear: 'pop', dir: 'L', type: 'step' },
        { bear: 'pop', dir: 'D', type: 'step' }, { bear: 'bao', dir: 'L', type: 'step' }, { bear: 'ink', dir: 'L', type: 'leap' },
        { bear: 'ink', dir: 'D', type: 'step' }, { bear: 'ink', dir: 'L', type: 'step' }, { bear: 'bao', dir: 'L', type: 'step' },
        { bear: 'ink', dir: 'L', type: 'step' }, { bear: 'bao', dir: 'U', type: 'step' }, { bear: 'ink', dir: 'L', type: 'step' },
        { bear: 'bao', dir: 'L', type: 'step' }, { bear: 'ink', dir: 'U', type: 'step' }
      ]
    },
    {
      id: 31, chapter: 4, name: 'Airlock', par: 12, v1: 19,
      rows: [
        '.1#1.',
        '..A..',
        '..#..',
        '..#..',
        '..#..'
      ],
      crates: [],
      bears: [
        { id: 'bao', start: [0,0], goal: [4,0] },
        { id: 'ink', start: [1,2], goal: [4,2] }
      ],
      solution: [
        { bear: 'bao', dir: 'D', type: 'step' }, { bear: 'bao', dir: 'R', type: 'step' }, { bear: 'ink', dir: 'U', type: 'leap' },
        { bear: 'bao', dir: 'R', type: 'step' }, { bear: 'bao', dir: 'R', type: 'step' }, { bear: 'bao', dir: 'U', type: 'step' },
        { bear: 'ink', dir: 'D', type: 'step' }, { bear: 'ink', dir: 'R', type: 'step' }, { bear: 'ink', dir: 'R', type: 'step' },
        { bear: 'bao', dir: 'R', type: 'step' }, { bear: 'ink', dir: 'D', type: 'step' }, { bear: 'ink', dir: 'R', type: 'step' }
      ]
    },
    {
      id: 32, chapter: 4, name: 'Warehouse Shift', par: 13, v1: 20,
      rows: [
        '......',
        '####..',
        '.1..A#',
        '#.##. ',
        '...#. ',
        ' .... '
      ],
      crates: [[1,3],[0,0]],
      bears: [
        { id: 'bao', start: [5,1], goal: [0,4] },
        { id: 'pop', start: [0,2], goal: [2,5] }
      ],
      solution: [
        { bear: 'bao', dir: 'L', type: 'step' }, { bear: 'pop', dir: 'R', type: 'step' }, { bear: 'bao', dir: 'D', type: 'step' },
        { bear: 'bao', dir: 'L', type: 'step' }, { bear: 'bao', dir: 'L', type: 'step' }, { bear: 'pop', dir: 'D', type: 'step' },
        { bear: 'bao', dir: 'L', type: 'step' }, { bear: 'pop', dir: 'D', type: 'step' }, { bear: 'bao', dir: 'D', type: 'step' },
        { bear: 'pop', dir: 'R', type: 'step' }, { bear: 'bao', dir: 'D', type: 'step' }, { bear: 'bao', dir: 'L', type: 'step' },
        { bear: 'pop', dir: 'D', type: 'step' }
      ]
    },
    {
      id: 33, chapter: 4, name: 'Two Lanterns', par: 14, v1: 21,
      rows: [
        '~~~~.. ',
        '~.#~#. ',
        '~~#~~~~',
        '#~.B.~~',
        '#.#.1..',
        '.2~A#  ',
        ' ~~.   '
      ],
      crates: [],
      bears: [
        { id: 'bao', start: [5,4], goal: [1,4] },
        { id: 'dot', start: [3,4], goal: [0,5] }
      ],
      solution: [
        { bear: 'bao', dir: 'L', type: 'step' }, { bear: 'dot', dir: 'D', type: 'step' }, { bear: 'dot', dir: 'L', type: 'bubble' },
        { bear: 'dot', dir: 'L', type: 'step' }, { bear: 'bao', dir: 'U', type: 'step' }, { bear: 'dot', dir: 'L', type: 'step' },
        { bear: 'bao', dir: 'L', type: 'step' }, { bear: 'bao', dir: 'L', type: 'step' }, { bear: 'dot', dir: 'U', type: 'step' },
        { bear: 'dot', dir: 'U', type: 'bubble' }, { bear: 'bao', dir: 'L', type: 'step' }, { bear: 'dot', dir: 'D', type: 'step' },
        { bear: 'bao', dir: 'D', type: 'step' }, { bear: 'dot', dir: 'L', type: 'step' }
      ]
    },
    {
      id: 34, chapter: 4, name: 'Split Crew', par: 15, v1: 22,
      rows: [
        '1#.#.. ',
        '...#.. ',
        '.#..~.~',
        '~~..~.~',
        '.#~#.A.',
        '.#~.##.'
      ],
      crates: [[5,3]],
      bears: [
        { id: 'bao', start: [3,2], goal: [0,1] },
        { id: 'pop', start: [6,5], goal: [5,2] },
        { id: 'ink', start: [2,2], goal: [0,5] }
      ],
      solution: [
        { bear: 'pop', dir: 'U', type: 'step' }, { bear: 'ink', dir: 'U', type: 'step' }, { bear: 'bao', dir: 'L', type: 'step' },
        { bear: 'ink', dir: 'L', type: 'step' }, { bear: 'bao', dir: 'U', type: 'step' }, { bear: 'ink', dir: 'L', type: 'step' },
        { bear: 'bao', dir: 'L', type: 'step' }, { bear: 'ink', dir: 'U', type: 'step' }, { bear: 'bao', dir: 'L', type: 'step' },
        { bear: 'pop', dir: 'L', type: 'step' }, { bear: 'pop', dir: 'U', type: 'step' }, { bear: 'pop', dir: 'U', type: 'step' },
        { bear: 'ink', dir: 'D', type: 'leap' }, { bear: 'ink', dir: 'D', type: 'leap' }, { bear: 'ink', dir: 'D', type: 'step' }
      ]
    },
    {
      id: 35, chapter: 4, name: 'Frosted Keyhole', par: 15,
      rows: [
        '..#... ',
        '#=A1==.',
        '.=##=.#',
        '.##..#=',
        '==#.## ',
        '===##= ',
        '==.#== '
      ],
      crates: [],
      bears: [
        { id: 'bao', start: [0,0], goal: [0,2] },
        { id: 'mochi', start: [3,3], goal: [6,1] },
        { id: 'ink', start: [5,0], goal: [0,3] }
      ],
      solution: [
        { bear: 'bao', dir: 'R', type: 'step' }, { bear: 'mochi', dir: 'R', type: 'step' }, { bear: 'ink', dir: 'L', type: 'step' },
        { bear: 'mochi', dir: 'U', type: 'step' }, { bear: 'mochi', dir: 'L', type: 'step' }, { bear: 'ink', dir: 'D', type: 'step' },
        { bear: 'ink', dir: 'L', type: 'leap' }, { bear: 'ink', dir: 'L', type: 'step' }, { bear: 'mochi', dir: 'R', type: 'step' },
        { bear: 'ink', dir: 'D', type: 'step' }, { bear: 'bao', dir: 'D', type: 'step' }, { bear: 'ink', dir: 'L', type: 'step' },
        { bear: 'bao', dir: 'D', type: 'step' }, { bear: 'ink', dir: 'D', type: 'step' }, { bear: 'bao', dir: 'L', type: 'step' }
      ]
    },
    {
      id: 36, chapter: 4, name: 'Slippery Watch', par: 16, v1: 23,
      rows: [
        '.~~....',
        '.#.#.#.',
        '..=.#.~',
        '.#1.#.~',
        '#=.=#=.',
        '==~==A~',
        '.~~~.#.'
      ],
      crates: [],
      bears: [
        { id: 'bao', start: [2,1], goal: [3,2] },
        { id: 'mochi', start: [6,6], goal: [2,4] },
        { id: 'dot', start: [2,4], goal: [5,3] }
      ],
      solution: [
        { bear: 'bao', dir: 'D', type: 'step' }, { bear: 'bao', dir: 'D', type: 'step' }, { bear: 'dot', dir: 'R', type: 'step' },
        { bear: 'dot', dir: 'D', type: 'step' }, { bear: 'dot', dir: 'R', type: 'step' }, { bear: 'dot', dir: 'R', type: 'step' },
        { bear: 'dot', dir: 'R', type: 'bubble' }, { bear: 'mochi', dir: 'U', type: 'step' }, { bear: 'dot', dir: 'U', type: 'step' },
        { bear: 'mochi', dir: 'L', type: 'step' }, { bear: 'mochi', dir: 'L', type: 'step' }, { bear: 'bao', dir: 'R', type: 'step' },
        { bear: 'mochi', dir: 'U', type: 'step' }, { bear: 'bao', dir: 'U', type: 'step' }, { bear: 'mochi', dir: 'L', type: 'step' },
        { bear: 'dot', dir: 'U', type: 'step' }
      ]
    },
    {
      id: 37, chapter: 4, name: 'Ice Porter', par: 16,
      rows: [
        '.=##.==',
        '.==1#..',
        '.##==##',
        '#..#=##',
        ' ==... ',
        ' =##A  ',
        ' ..#.  '
      ],
      crates: [[3,4]],
      bears: [
        { id: 'bao', start: [4,0], goal: [5,1] },
        { id: 'mochi', start: [0,0], goal: [2,3] },
        { id: 'pop', start: [4,6], goal: [1,3] }
      ],
      solution: [
        { bear: 'bao', dir: 'R', type: 'step' }, { bear: 'bao', dir: 'D', type: 'step' }, { bear: 'mochi', dir: 'D', type: 'step' },
        { bear: 'mochi', dir: 'R', type: 'step' }, { bear: 'pop', dir: 'U', type: 'step' }, { bear: 'pop', dir: 'U', type: 'step' },
        { bear: 'mochi', dir: 'D', type: 'step' }, { bear: 'mochi', dir: 'R', type: 'step' }, { bear: 'pop', dir: 'L', type: 'step' },
        { bear: 'mochi', dir: 'D', type: 'step' }, { bear: 'pop', dir: 'L', type: 'step' }, { bear: 'mochi', dir: 'L', type: 'step' },
        { bear: 'pop', dir: 'U', type: 'step' }, { bear: 'mochi', dir: 'L', type: 'step' }, { bear: 'pop', dir: 'L', type: 'step' },
        { bear: 'mochi', dir: 'U', type: 'step' }
      ]
    },
    {
      id: 38, chapter: 4, name: 'Pavilion Rush', par: 17, v1: 24,
      rows: [
        '~~..==1',
        '~~.#.~~',
        '...~~..',
        '##...A#',
        '  .... ',
        '   ##. ',
        '   ... '
      ],
      crates: [[5,4]],
      bears: [
        { id: 'bao', start: [3,4], goal: [0,2] },
        { id: 'pop', start: [4,6], goal: [4,3] },
        { id: 'ink', start: [5,6], goal: [3,6] },
        { id: 'mochi', start: [2,3], goal: [3,0] }
      ],
      solution: [
        { bear: 'bao', dir: 'U', type: 'step' }, { bear: 'ink', dir: 'L', type: 'leap' }, { bear: 'pop', dir: 'R', type: 'step' },
        { bear: 'pop', dir: 'U', type: 'step' }, { bear: 'mochi', dir: 'U', type: 'step' }, { bear: 'bao', dir: 'L', type: 'step' },
        { bear: 'mochi', dir: 'U', type: 'step' }, { bear: 'bao', dir: 'U', type: 'step' }, { bear: 'bao', dir: 'L', type: 'step' },
        { bear: 'bao', dir: 'L', type: 'step' }, { bear: 'mochi', dir: 'U', type: 'step' }, { bear: 'mochi', dir: 'R', type: 'step' },
        { bear: 'mochi', dir: 'R', type: 'step' }, { bear: 'pop', dir: 'U', type: 'step' }, { bear: 'pop', dir: 'U', type: 'step' },
        { bear: 'pop', dir: 'L', type: 'step' }, { bear: 'mochi', dir: 'L', type: 'step' }
      ]
    },
    {
      id: 39, chapter: 4, name: 'Cold Crossing', par: 17,
      rows: [
        '~~~#.. ',
        '.~~~#.~',
        '~~~===~',
        '~~~~.=~',
        '~~~~##.',
        '.~#~=..',
        '==.===.'
      ],
      crates: [[6,5]],
      bears: [
        { id: 'mochi', start: [6,6], goal: [6,4] },
        { id: 'pop', start: [6,4], goal: [5,5] },
        { id: 'dot', start: [5,5], goal: [4,3] }
      ],
      solution: [
        { bear: 'mochi', dir: 'L', type: 'step' }, { bear: 'pop', dir: 'D', type: 'step' }, { bear: 'dot', dir: 'D', type: 'step' },
        { bear: 'pop', dir: 'L', type: 'step' }, { bear: 'pop', dir: 'L', type: 'step' }, { bear: 'dot', dir: 'U', type: 'step' },
        { bear: 'mochi', dir: 'R', type: 'step' }, { bear: 'dot', dir: 'R', type: 'step' }, { bear: 'mochi', dir: 'U', type: 'step' },
        { bear: 'dot', dir: 'U', type: 'step' }, { bear: 'mochi', dir: 'R', type: 'step' }, { bear: 'pop', dir: 'R', type: 'step' },
        { bear: 'dot', dir: 'U', type: 'bubble' }, { bear: 'dot', dir: 'U', type: 'step' }, { bear: 'mochi', dir: 'U', type: 'step' },
        { bear: 'dot', dir: 'L', type: 'step' }, { bear: 'dot', dir: 'L', type: 'step' }
      ]
    },
    {
      id: 40, chapter: 4, name: 'Pavilion Quartet', par: 18,
      rows: [
        ' .~.~...',
        '~.#.~#=#',
        '~#=##~~#',
        '#.=1.#A=',
        '..##.##.',
        '~~#~..~~',
        ' .~~#.~~'
      ],
      crates: [],
      bears: [
        { id: 'bao', start: [7,4], goal: [6,0] },
        { id: 'mochi', start: [1,4], goal: [4,3] },
        { id: 'ink', start: [1,1], goal: [3,0] },
        { id: 'dot', start: [3,0], goal: [7,0] }
      ],
      solution: [
        { bear: 'bao', dir: 'U', type: 'step' }, { bear: 'mochi', dir: 'U', type: 'step' }, { bear: 'mochi', dir: 'R', type: 'step' },
        { bear: 'bao', dir: 'L', type: 'step' }, { bear: 'ink', dir: 'U', type: 'step' }, { bear: 'dot', dir: 'R', type: 'bubble' },
        { bear: 'dot', dir: 'R', type: 'step' }, { bear: 'ink', dir: 'R', type: 'leap' }, { bear: 'dot', dir: 'R', type: 'step' },
        { bear: 'dot', dir: 'R', type: 'step' }, { bear: 'dot', dir: 'D', type: 'step' }, { bear: 'dot', dir: 'D', type: 'bubble' },
        { bear: 'bao', dir: 'U', type: 'step' }, { bear: 'mochi', dir: 'R', type: 'step' }, { bear: 'dot', dir: 'U', type: 'step' },
        { bear: 'bao', dir: 'U', type: 'step' }, { bear: 'dot', dir: 'R', type: 'step' }, { bear: 'bao', dir: 'U', type: 'step' }
      ]
    },
    {
      id: 41, chapter: 5, name: 'Lantern Relay', par: 17, v1: 25,
      rows: [
        '~==.#~~.',
        '~..###..',
        '...~~.~.',
        '=.~....~',
        '==~~~~.~',
        '~~~#~#=#',
        '~..#.~=.'
      ],
      crates: [],
      bears: [
        { id: 'mochi', start: [4,6], goal: [6,4] },
        { id: 'ink', start: [4,3], goal: [4,6] },
        { id: 'dot', start: [7,1], goal: [7,6] }
      ],
      solution: [
        { bear: 'ink', dir: 'R', type: 'step' }, { bear: 'dot', dir: 'D', type: 'step' }, { bear: 'dot', dir: 'D', type: 'bubble' },
        { bear: 'dot', dir: 'D', type: 'step' }, { bear: 'dot', dir: 'L', type: 'step' }, { bear: 'dot', dir: 'D', type: 'step' },
        { bear: 'ink', dir: 'R', type: 'step' }, { bear: 'dot', dir: 'D', type: 'step' }, { bear: 'dot', dir: 'D', type: 'step' },
        { bear: 'dot', dir: 'L', type: 'bubble' }, { bear: 'mochi', dir: 'R', type: 'step' }, { bear: 'dot', dir: 'R', type: 'step' },
        { bear: 'mochi', dir: 'R', type: 'step' }, { bear: 'mochi', dir: 'U', type: 'step' }, { bear: 'ink', dir: 'D', type: 'leap' },
        { bear: 'ink', dir: 'D', type: 'step' }, { bear: 'ink', dir: 'L', type: 'leap' }
      ]
    },
    {
      id: 42, chapter: 5, name: 'Hall Lock', par: 18, v1: 26,
      rows: [
        ' .==#.= ',
        '==..##= ',
        '..=.A=1 ',
        '=#=###. ',
        '=.=#.=..',
        ' ==#.=. ',
        ' =.##.  '
      ],
      crates: [[6,4]],
      bears: [
        { id: 'mochi', start: [6,3], goal: [5,6] },
        { id: 'pop', start: [1,2], goal: [4,4] },
        { id: 'bao', start: [7,4], goal: [6,3] }
      ],
      solution: [
        { bear: 'mochi', dir: 'U', type: 'step' }, { bear: 'pop', dir: 'R', type: 'step' }, { bear: 'pop', dir: 'R', type: 'step' },
        { bear: 'pop', dir: 'R', type: 'step' }, { bear: 'pop', dir: 'R', type: 'step' }, { bear: 'mochi', dir: 'U', type: 'step' },
        { bear: 'pop', dir: 'R', type: 'step' }, { bear: 'pop', dir: 'D', type: 'step' }, { bear: 'mochi', dir: 'D', type: 'step' },
        { bear: 'pop', dir: 'D', type: 'step' }, { bear: 'mochi', dir: 'D', type: 'step' }, { bear: 'pop', dir: 'L', type: 'step' },
        { bear: 'mochi', dir: 'D', type: 'step' }, { bear: 'pop', dir: 'L', type: 'step' }, { bear: 'mochi', dir: 'L', type: 'step' },
        { bear: 'mochi', dir: 'D', type: 'step' }, { bear: 'bao', dir: 'L', type: 'step' }, { bear: 'bao', dir: 'U', type: 'step' }
      ]
    },
    {
      id: 43, chapter: 5, name: 'Bridge Keeper', par: 19, v1: 27,
      rows: [
        ' ~~.1~~~',
        '~...#.~~',
        '~~#~.#~.',
        '..~~#.~~',
        'A#~~#.~~',
        '.#.~.#~~',
        '..#~#.~~'
      ],
      crates: [],
      bears: [
        { id: 'bao', start: [0,5], goal: [1,1] },
        { id: 'dot', start: [1,1], goal: [3,0] },
        { id: 'ink', start: [2,1], goal: [5,1] }
      ],
      solution: [
        { bear: 'dot', dir: 'D', type: 'bubble' }, { bear: 'ink', dir: 'R', type: 'step' }, { bear: 'dot', dir: 'R', type: 'step' },
        { bear: 'ink', dir: 'L', type: 'leap' }, { bear: 'dot', dir: 'R', type: 'step' }, { bear: 'dot', dir: 'U', type: 'step' },
        { bear: 'dot', dir: 'R', type: 'step' }, { bear: 'bao', dir: 'U', type: 'step' }, { bear: 'bao', dir: 'U', type: 'step' },
        { bear: 'bao', dir: 'R', type: 'step' }, { bear: 'bao', dir: 'U', type: 'step' }, { bear: 'ink', dir: 'R', type: 'step' },
        { bear: 'bao', dir: 'U', type: 'step' }, { bear: 'dot', dir: 'R', type: 'bubble' }, { bear: 'ink', dir: 'R', type: 'step' },
        { bear: 'ink', dir: 'U', type: 'step' }, { bear: 'ink', dir: 'R', type: 'leap' }, { bear: 'dot', dir: 'L', type: 'step' },
        { bear: 'ink', dir: 'D', type: 'step' }
      ]
    },
    {
      id: 44, chapter: 5, name: 'Drifting Bubble', par: 20, v1: 28,
      rows: [
        ' ~~~~   ',
        ' .#~~~  ',
        ' ~~~#.  ',
        ' ~~...~ ',
        '~~#~~#= ',
        '    ~.. ',
        '     .~.'
      ],
      crates: [[4,3]],
      bears: [
        { id: 'pop', start: [3,3], goal: [5,3] },
        { id: 'dot', start: [7,6], goal: [5,6] },
        { id: 'mochi', start: [5,2], goal: [6,5] },
        { id: 'ink', start: [5,3], goal: [5,2] }
      ],
      solution: [
        { bear: 'dot', dir: 'L', type: 'bubble' }, { bear: 'dot', dir: 'L', type: 'step' }, { bear: 'dot', dir: 'U', type: 'step' },
        { bear: 'dot', dir: 'U', type: 'step' }, { bear: 'dot', dir: 'U', type: 'bubble' }, { bear: 'dot', dir: 'D', type: 'step' },
        { bear: 'dot', dir: 'L', type: 'step' }, { bear: 'dot', dir: 'D', type: 'step' }, { bear: 'ink', dir: 'R', type: 'step' },
        { bear: 'mochi', dir: 'D', type: 'step' }, { bear: 'ink', dir: 'D', type: 'step' }, { bear: 'mochi', dir: 'R', type: 'step' },
        { bear: 'ink', dir: 'D', type: 'step' }, { bear: 'mochi', dir: 'D', type: 'step' }, { bear: 'ink', dir: 'U', type: 'leap' },
        { bear: 'mochi', dir: 'D', type: 'step' }, { bear: 'ink', dir: 'L', type: 'step' }, { bear: 'ink', dir: 'U', type: 'step' },
        { bear: 'pop', dir: 'R', type: 'step' }, { bear: 'pop', dir: 'R', type: 'step' }
      ]
    },
    {
      id: 45, chapter: 5, name: 'Gilded Passage', par: 21,
      rows: [
        '==.#~..A',
        '==1~.#.#',
        '==.~~~.#',
        '..#.~=#.',
        '   ~~=..',
        '   ~~~~.',
        '   ~~.~~'
      ],
      crates: [[6,1]],
      bears: [
        { id: 'bao', start: [6,4], goal: [7,5] },
        { id: 'mochi', start: [0,3], goal: [1,3] },
        { id: 'pop', start: [4,1], goal: [5,0] },
        { id: 'dot', start: [5,0], goal: [4,1] }
      ],
      solution: [
        { bear: 'bao', dir: 'R', type: 'step' }, { bear: 'bao', dir: 'D', type: 'step' }, { bear: 'mochi', dir: 'U', type: 'step' },
        { bear: 'mochi', dir: 'R', type: 'step' }, { bear: 'mochi', dir: 'D', type: 'step' }, { bear: 'dot', dir: 'L', type: 'bubble' },
        { bear: 'pop', dir: 'U', type: 'step' }, { bear: 'dot', dir: 'R', type: 'step' }, { bear: 'pop', dir: 'R', type: 'step' },
        { bear: 'dot', dir: 'R', type: 'step' }, { bear: 'pop', dir: 'R', type: 'step' }, { bear: 'pop', dir: 'D', type: 'step' },
        { bear: 'dot', dir: 'L', type: 'step' }, { bear: 'mochi', dir: 'L', type: 'step' }, { bear: 'mochi', dir: 'D', type: 'step' },
        { bear: 'mochi', dir: 'R', type: 'step' }, { bear: 'dot', dir: 'L', type: 'step' }, { bear: 'pop', dir: 'U', type: 'step' },
        { bear: 'dot', dir: 'L', type: 'step' }, { bear: 'pop', dir: 'L', type: 'step' }, { bear: 'dot', dir: 'D', type: 'step' }
      ]
    },
    {
      id: 46, chapter: 5, name: 'Long Watch', par: 22, v1: 29,
      rows: [
        '.1#~~===',
        '=#.##...',
        '=#.##.A#',
        '.#..=#.#',
        '##..=...',
        '.~~.#..~',
        '.~~~.~~~'
      ],
      crates: [[2,3]],
      bears: [
        { id: 'pop', start: [2,1], goal: [6,5] },
        { id: 'mochi', start: [0,0], goal: [0,3] },
        { id: 'ink', start: [0,3], goal: [0,0] },
        { id: 'bao', start: [3,3], goal: [5,1] }
      ],
      solution: [
        { bear: 'pop', dir: 'D', type: 'step' }, { bear: 'pop', dir: 'D', type: 'step' }, { bear: 'mochi', dir: 'D', type: 'step' },
        { bear: 'ink', dir: 'U', type: 'leap' }, { bear: 'mochi', dir: 'D', type: 'step' }, { bear: 'ink', dir: 'U', type: 'step' },
        { bear: 'ink', dir: 'R', type: 'step' }, { bear: 'bao', dir: 'D', type: 'step' }, { bear: 'pop', dir: 'R', type: 'step' },
        { bear: 'pop', dir: 'R', type: 'step' }, { bear: 'pop', dir: 'D', type: 'step' }, { bear: 'pop', dir: 'R', type: 'step' },
        { bear: 'pop', dir: 'D', type: 'step' }, { bear: 'pop', dir: 'R', type: 'step' }, { bear: 'bao', dir: 'R', type: 'step' },
        { bear: 'bao', dir: 'R', type: 'step' }, { bear: 'bao', dir: 'R', type: 'step' }, { bear: 'bao', dir: 'U', type: 'step' },
        { bear: 'bao', dir: 'U', type: 'step' }, { bear: 'bao', dir: 'U', type: 'step' }, { bear: 'ink', dir: 'L', type: 'step' },
        { bear: 'bao', dir: 'L', type: 'step' }
      ]
    },
    {
      id: 47, chapter: 5, name: 'Lantern Keeper', par: 23,
      rows: [
        '   ..A  ',
        '..~.#.  ',
        '#.~.~~..',
        '#~~..~~~',
        '.##.##~ ',
        '~#~~.~1 ',
        '~~#~..  '
      ],
      crates: [[3,2]],
      bears: [
        { id: 'bao', start: [0,1], goal: [1,2] },
        { id: 'dot', start: [7,2], goal: [1,1] },
        { id: 'ink', start: [5,6], goal: [4,5] },
        { id: 'pop', start: [5,1], goal: [3,3] }
      ],
      solution: [
        { bear: 'bao', dir: 'R', type: 'step' }, { bear: 'bao', dir: 'D', type: 'step' }, { bear: 'dot', dir: 'L', type: 'step' },
        { bear: 'dot', dir: 'L', type: 'bubble' }, { bear: 'dot', dir: 'L', type: 'step' }, { bear: 'ink', dir: 'L', type: 'step' },
        { bear: 'ink', dir: 'U', type: 'step' }, { bear: 'ink', dir: 'R', type: 'leap' }, { bear: 'pop', dir: 'U', type: 'step' },
        { bear: 'dot', dir: 'U', type: 'step' }, { bear: 'pop', dir: 'L', type: 'step' }, { bear: 'dot', dir: 'U', type: 'step' },
        { bear: 'pop', dir: 'L', type: 'step' }, { bear: 'dot', dir: 'L', type: 'step' }, { bear: 'ink', dir: 'L', type: 'leap' },
        { bear: 'pop', dir: 'D', type: 'step' }, { bear: 'dot', dir: 'L', type: 'step' }, { bear: 'pop', dir: 'D', type: 'step' },
        { bear: 'dot', dir: 'D', type: 'step' }, { bear: 'dot', dir: 'L', type: 'bubble' }, { bear: 'dot', dir: 'L', type: 'step' },
        { bear: 'dot', dir: 'L', type: 'step' }, { bear: 'pop', dir: 'D', type: 'step' }
      ]
    },
    {
      id: 48, chapter: 5, name: 'Five Bears Home', par: 25, v1: 30,
      rows: [
        '      .  ',
        ' ..~~#1  ',
        ' ...~.~  ',
        '~.~...~~~',
        '~#~#.#=#~',
        '~~~~#A.#~',
        '      ~.~',
        '      ~~~'
      ],
      crates: [[4,3]],
      bears: [
        { id: 'pop', start: [5,3], goal: [5,2] },
        { id: 'dot', start: [7,6], goal: [6,5] },
        { id: 'mochi', start: [5,2], goal: [7,6] },
        { id: 'ink', start: [6,5], goal: [6,0] },
        { id: 'bao', start: [3,3], goal: [3,2] }
      ],
      solution: [
        { bear: 'dot', dir: 'L', type: 'bubble' }, { bear: 'dot', dir: 'L', type: 'step' }, { bear: 'ink', dir: 'U', type: 'step' },
        { bear: 'dot', dir: 'U', type: 'step' }, { bear: 'ink', dir: 'D', type: 'leap' }, { bear: 'dot', dir: 'U', type: 'step' },
        { bear: 'ink', dir: 'U', type: 'step' }, { bear: 'dot', dir: 'U', type: 'bubble' }, { bear: 'ink', dir: 'U', type: 'leap' },
        { bear: 'dot', dir: 'D', type: 'step' }, { bear: 'ink', dir: 'U', type: 'leap' }, { bear: 'bao', dir: 'U', type: 'step' },
        { bear: 'pop', dir: 'L', type: 'step' }, { bear: 'mochi', dir: 'D', type: 'step' }, { bear: 'mochi', dir: 'R', type: 'step' },
        { bear: 'pop', dir: 'R', type: 'step' }, { bear: 'pop', dir: 'U', type: 'step' }, { bear: 'mochi', dir: 'D', type: 'step' },
        { bear: 'dot', dir: 'D', type: 'bubble' }, { bear: 'dot', dir: 'L', type: 'step' }, { bear: 'mochi', dir: 'D', type: 'step' },
        { bear: 'mochi', dir: 'D', type: 'step' }, { bear: 'dot', dir: 'R', type: 'step' }, { bear: 'mochi', dir: 'R', type: 'step' },
        { bear: 'ink', dir: 'U', type: 'step' }
      ]
    },
    {
      id: 49, chapter: 5, name: 'Grand Procession', par: 26,
      rows: [
        '==.#~..A',
        '~=1~.#.#',
        '~=#~~=.#',
        '~..~~=#.',
        '#.#.~=..',
        ' ~~~~#~~',
        ' ==~~~~~',
        '    ~.~~'
      ],
      crates: [[6,1]],
      bears: [
        { id: 'pop', start: [4,1], goal: [6,0] },
        { id: 'dot', start: [5,0], goal: [4,1] },
        { id: 'mochi', start: [1,3], goal: [1,4] },
        { id: 'ink', start: [6,0], goal: [5,0] },
        { id: 'bao', start: [6,4], goal: [7,3] }
      ],
      solution: [
        { bear: 'dot', dir: 'L', type: 'bubble' }, { bear: 'pop', dir: 'U', type: 'step' }, { bear: 'mochi', dir: 'U', type: 'step' },
        { bear: 'mochi', dir: 'R', type: 'step' }, { bear: 'mochi', dir: 'D', type: 'step' }, { bear: 'ink', dir: 'R', type: 'step' },
        { bear: 'dot', dir: 'R', type: 'step' }, { bear: 'ink', dir: 'L', type: 'leap' }, { bear: 'dot', dir: 'R', type: 'step' },
        { bear: 'ink', dir: 'R', type: 'step' }, { bear: 'pop', dir: 'R', type: 'step' }, { bear: 'ink', dir: 'L', type: 'leap' },
        { bear: 'pop', dir: 'R', type: 'step' }, { bear: 'pop', dir: 'D', type: 'step' }, { bear: 'dot', dir: 'L', type: 'step' },
        { bear: 'dot', dir: 'L', type: 'step' }, { bear: 'mochi', dir: 'L', type: 'step' }, { bear: 'mochi', dir: 'D', type: 'step' },
        { bear: 'mochi', dir: 'D', type: 'step' }, { bear: 'ink', dir: 'R', type: 'leap' }, { bear: 'dot', dir: 'L', type: 'step' },
        { bear: 'dot', dir: 'D', type: 'step' }, { bear: 'ink', dir: 'L', type: 'step' }, { bear: 'pop', dir: 'U', type: 'step' },
        { bear: 'bao', dir: 'R', type: 'step' }, { bear: 'bao', dir: 'U', type: 'step' }
      ]
    },
    {
      id: 50, chapter: 5, name: 'Golden Homecoming', par: 28,
      rows: [
        '2=....~  ',
        '~.~###~. ',
        '~#B###.. ',
        '~..#==#. ',
        '~#~~~~~..',
        '.#~#~~~..',
        '##..~##..',
        '......   '
      ],
      crates: [[4,0],[0,7]],
      bears: [
        { id: 'pop', start: [5,0], goal: [2,0] },
        { id: 'dot', start: [2,3], goal: [1,3] },
        { id: 'mochi', start: [2,0], goal: [1,1] },
        { id: 'ink', start: [0,5], goal: [2,3] },
        { id: 'bao', start: [1,3], goal: [5,0] }
      ],
      solution: [
        { bear: 'pop', dir: 'L', type: 'step' }, { bear: 'mochi', dir: 'L', type: 'step' }, { bear: 'dot', dir: 'U', type: 'step' },
        { bear: 'dot', dir: 'U', type: 'bubble' }, { bear: 'dot', dir: 'U', type: 'step' }, { bear: 'dot', dir: 'U', type: 'step' },
        { bear: 'bao', dir: 'R', type: 'step' }, { bear: 'bao', dir: 'U', type: 'step' }, { bear: 'bao', dir: 'U', type: 'step' },
        { bear: 'bao', dir: 'L', type: 'step' }, { bear: 'dot', dir: 'D', type: 'step' }, { bear: 'pop', dir: 'L', type: 'step' },
        { bear: 'dot', dir: 'D', type: 'step' }, { bear: 'dot', dir: 'D', type: 'step' }, { bear: 'dot', dir: 'L', type: 'step' },
        { bear: 'mochi', dir: 'R', type: 'step' }, { bear: 'bao', dir: 'R', type: 'step' }, { bear: 'mochi', dir: 'D', type: 'step' },
        { bear: 'pop', dir: 'L', type: 'step' }, { bear: 'pop', dir: 'L', type: 'step' }, { bear: 'bao', dir: 'U', type: 'step' },
        { bear: 'dot', dir: 'L', type: 'bubble' }, { bear: 'ink', dir: 'U', type: 'leap' }, { bear: 'ink', dir: 'R', type: 'leap' },
        { bear: 'bao', dir: 'R', type: 'step' }, { bear: 'pop', dir: 'R', type: 'step' }, { bear: 'bao', dir: 'R', type: 'step' },
        { bear: 'bao', dir: 'R', type: 'step' }
      ]
    },
    {
      id: 51, chapter: 6, bonus: true, name: 'Master Tea Ceremony', par: 31,
      rows: [
        '2=....~  ',
        ' .~###~  ',
        ' #B##..  ',
        '~..#.##..',
        '.#~#=~~~.',
        '.#~#~~~~~',
        '  .~==#  ',
        '  .~=#   '
      ],
      crates: [[4,0],[2,7]],
      bears: [
        { id: 'pop', start: [5,0], goal: [3,0] },
        { id: 'dot', start: [1,3], goal: [0,4] },
        { id: 'mochi', start: [2,0], goal: [1,1] },
        { id: 'ink', start: [0,5], goal: [4,3] },
        { id: 'bao', start: [2,3], goal: [1,3] }
      ],
      solution: [
        { bear: 'pop', dir: 'L', type: 'step' }, { bear: 'dot', dir: 'L', type: 'bubble' }, { bear: 'dot', dir: 'L', type: 'step' },
        { bear: 'dot', dir: 'D', type: 'step' }, { bear: 'mochi', dir: 'L', type: 'step' }, { bear: 'ink', dir: 'U', type: 'leap' },
        { bear: 'bao', dir: 'L', type: 'step' }, { bear: 'ink', dir: 'R', type: 'leap' }, { bear: 'dot', dir: 'U', type: 'step' },
        { bear: 'ink', dir: 'U', type: 'step' }, { bear: 'ink', dir: 'U', type: 'leap' }, { bear: 'bao', dir: 'R', type: 'step' },
        { bear: 'dot', dir: 'R', type: 'step' }, { bear: 'bao', dir: 'U', type: 'step' }, { bear: 'dot', dir: 'R', type: 'step' },
        { bear: 'dot', dir: 'D', type: 'bubble' }, { bear: 'dot', dir: 'L', type: 'step' }, { bear: 'bao', dir: 'D', type: 'step' },
        { bear: 'ink', dir: 'D', type: 'leap' }, { bear: 'pop', dir: 'L', type: 'step' }, { bear: 'ink', dir: 'D', type: 'leap' },
        { bear: 'mochi', dir: 'R', type: 'step' }, { bear: 'mochi', dir: 'D', type: 'step' }, { bear: 'ink', dir: 'D', type: 'leap' },
        { bear: 'dot', dir: 'L', type: 'bubble' }, { bear: 'dot', dir: 'L', type: 'step' }, { bear: 'dot', dir: 'D', type: 'step' },
        { bear: 'ink', dir: 'R', type: 'leap' }, { bear: 'ink', dir: 'U', type: 'leap' }, { bear: 'ink', dir: 'U', type: 'step' },
        { bear: 'bao', dir: 'L', type: 'step' }
      ]
    }
  ];
  root.TactiLevels = LEVELS;
  if (typeof module !== 'undefined' && module.exports) module.exports = LEVELS;
})(typeof globalThis !== 'undefined' ? globalThis : this);
