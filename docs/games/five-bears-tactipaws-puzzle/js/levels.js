/* Five Bears Tacti-Paws - 30 levels, 5 chapters of 6.
 * par is the BFS optimum and solution is one optimal line; after editing a board
 * run: node verify-levels.cjs && node tools/audit-levels.cjs
 * Tiles: # wall  . floor  ~ water  = ice  1-5 switch  A-E gate  space = void */
(function (root) {
  'use strict';
  var LEVELS = [
    {
      id: 1, chapter: 1, name: 'First Steps', par: 4,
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
      id: 2, chapter: 1, name: 'Doorway Crate', par: 4,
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
      id: 3, chapter: 1, name: 'Over the Stream', par: 5,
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
      id: 4, chapter: 1, name: 'Long Slide', par: 5,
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
      id: 5, chapter: 1, name: 'One Bubble', par: 5,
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
      id: 6, chapter: 1, name: 'Hold the Door', par: 6,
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
      id: 7, chapter: 2, name: 'Head Hop', par: 6,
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
      id: 8, chapter: 2, name: 'Damp Delivery', par: 7,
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
      id: 9, chapter: 2, name: 'Twice Bubbled', par: 7,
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
      id: 10, chapter: 2, name: 'Gate by the Pond', par: 8,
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
      id: 11, chapter: 2, name: 'Skate Past the Crate', par: 8,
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
      id: 12, chapter: 2, name: 'Pond Party', par: 9,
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
      id: 13, chapter: 3, name: 'Crate Brake', par: 9,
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
      id: 14, chapter: 3, name: 'Living Stopper', par: 9,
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
      id: 15, chapter: 3, name: 'Ice and Suds', par: 10,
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
      id: 16, chapter: 3, name: 'Three on Ice', par: 11,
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
      id: 17, chapter: 3, name: 'Frozen Latch', par: 12,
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
      id: 18, chapter: 3, name: 'Bubble Stopper', par: 13,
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
      id: 19, chapter: 4, name: 'Airlock', par: 12,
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
      id: 20, chapter: 4, name: 'Warehouse Shift', par: 13,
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
      id: 21, chapter: 4, name: 'Two Lanterns', par: 14,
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
      id: 22, chapter: 4, name: 'Split Crew', par: 15,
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
      id: 23, chapter: 4, name: 'Slippery Watch', par: 16,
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
      id: 24, chapter: 4, name: 'Workshop Rush', par: 17,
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
      id: 25, chapter: 5, name: 'Moonlit Relay', par: 17,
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
      id: 26, chapter: 5, name: 'Summit Lock', par: 18,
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
      id: 27, chapter: 5, name: 'Bridge Keeper', par: 19,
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
      id: 28, chapter: 5, name: 'Drifting Bubble', par: 20,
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
      id: 29, chapter: 5, name: 'Long Watch', par: 22,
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
      id: 30, chapter: 5, name: 'Five Bears Home', par: 25,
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
    }
  ];
  root.TactiLevels = LEVELS;
  if (typeof module !== 'undefined' && module.exports) module.exports = LEVELS;
})(typeof globalThis !== 'undefined' ? globalThis : this);
