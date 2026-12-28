/* stages.js - 26 hand-written wave scripts plus the tiny cue language that plays them.
   Line: `<sec> <creature> <formation> <count> [key=value...]`  or  `<sec> crate|pick|stars|heart|boss [..]`, `<sec> elite <creature>`.
   x is 0..1 across the playfield, y is in playfield pixels. */
(function (G) {
  'use strict';
  const FB = G.FB, FW = FB.FW, TAU = FB.TAU;
  const FORM = (FB.FORMS = {
    /** V wedge flying straight down */
    v: (q, n, o) => { for (let i = 0; i < n; i++) { const k = i - (n - 1) / 2; q(0, o.x * FW + k * (o.gap || 48), -40 - Math.abs(k) * 34, 'down', { v: o.v || 92, a: o.a == null ? 10 : o.a, w: 1.4 }); } },
    /** upside-down V */
    vee: (q, n, o) => { for (let i = 0; i < n; i++) { const k = i - (n - 1) / 2; q(0, o.x * FW + k * (o.gap || 48), -40 - ((n - 1) / 2 - Math.abs(k)) * 34, 'down', { v: o.v || 92, a: 10, w: 1.4 }); } },
    /** row that flies in and hovers */
    row: (q, n, o) => { for (let i = 0; i < n; i++) { const k = i - (n - 1) / 2; q(i * 0.12, o.x * FW + k * (o.gap || Math.min(92, 400 / n)), -45, 'hover', { ty: (o.y || 150) + (i % 2) * (o.z || 0), stay: o.stay || 6.5, a: o.a == null ? 24 : o.a, ph: o.ph ? i * o.ph : 0 }); } },
    /** single-file column */
    col: (q, n, o) => { for (let i = 0; i < n; i++) q(i * (o.d || 0.42), o.x * FW, -40, 'down', { v: o.v || 105, a: o.a == null ? 46 : o.a, w: o.w || 2.1 }); },
    /** curved fly-by from one side */
    arcL: (q, n, o) => { for (let i = 0; i < n; i++) q(i * (o.d || 0.36), -50, o.y || 80, 'arc', { dir: 1, T: o.T || 4.6, y: o.y || 80, h: o.h || 340, y1: o.y1 || 60 }); },
    arcR: (q, n, o) => { for (let i = 0; i < n; i++) q(i * (o.d || 0.36), FW + 50, o.y || 80, 'arc', { dir: -1, T: o.T || 4.6, y: o.y || 80, h: o.h || 340, y1: o.y1 || 60 }); },
    /** both sides at once */
    pin: (q, n, o) => { FORM.arcL(q, n, o); FORM.arcR(q, n, o); },
    stairL: (q, n, o) => { for (let i = 0; i < n; i++) q(i * (o.d || 0.3), 50 + (i * (FW - 100)) / Math.max(1, n - 1), -40, 'down', { v: o.v || 112, a: 6 }); },
    stairR: (q, n, o) => { for (let i = 0; i < n; i++) q(i * (o.d || 0.3), FW - 50 - (i * (FW - 100)) / Math.max(1, n - 1), -40, 'down', { v: o.v || 112, a: 6 }); },
    loopL: (q, n, o) => { for (let i = 0; i < n; i++) q(i * 0.34, o.x * FW, -40, 'loop', { dir: 1, v: o.v || 140 }); },
    loopR: (q, n, o) => { for (let i = 0; i < n; i++) q(i * 0.34, o.x * FW, -40, 'loop', { dir: -1, v: o.v || 140 }); },
    /** drop in, tremble, then dash at the player */
    dive: (q, n, o) => { for (let i = 0; i < n; i++) q(i * (o.d || 0.3), 60 + (((i * 2 + (i * 2 >= n ? 1 - (n % 2) : 0)) % n) * (FW - 120)) / Math.max(1, n - 1), -40, 'dive', { ty: (o.y || 110) + (i % 2) * 46, wait: (o.wait || 1.3) + i * 0.16 }); },
    /** long winding train */
    snake: (q, n, o) => { for (let i = 0; i < n; i++) q(i * (o.d || 0.24), FW / 2, -40, 'snake', { a: o.a || 160, v: o.v || 86, w: o.w || 1.35, ph: o.ph || 0, cx: o.cx || 0 }, { lead: i }); },
    /** rotating ring that settles mid-sky */
    ring: (q, n, o) => { for (let i = 0; i < n; i++) q(0, o.x * FW, -80, 'swirl', { ph: (i * TAU) / n, cx: o.x * FW, cy: o.y || 200, R: o.R || 90, w: o.w || 1.05, stay: o.stay || 8 }); },
    /** scattered drizzle */
    rain: (q, n, o, w) => { for (let i = 0; i < n; i++) q(i * (o.d || 0.5), w.rr(45, FW - 45), -40, 'down', { v: (o.v || 100) * w.rr(0.85, 1.2), a: 22, w: 1.8, ph: w.rr(0, 6) }); },
    /** horizontal lanes, alternating sides */
    cross: (q, n, o) => { for (let i = 0; i < n; i++) q(i * (o.d || 0.45), 0, (o.y || 120) + (i % 3) * 58, 'cross', { dir: i % 2 ? -1 : 1, v: o.v || 118, a: o.a == null ? 20 : o.a }); },
    zig: (q, n, o) => { for (let i = 0; i < n; i++) q(i * (o.d || 0.4), FW / 2, -40, 'zig', { v: o.v || 74, w: o.w || 0.7, ph: o.ph || 0 }); },
    /** one big guest that takes its time */
    solo: (q, n, o) => { for (let i = 0; i < n; i++) q(i * 0.6, (n > 1 ? 0.25 + (i * 0.5) / (n - 1) : o.x) * FW, -60, 'hover', { ty: o.y || 150, stay: o.stay || 11, a: o.a == null ? 50 : o.a, w: 0.6, ph: i * 2 }); },
  });

  const RAW = {
    /* ===== World 1: Sunlit Meadow Skies ===== */
    1: `0.5 stars arch
        2 bee v 5
        8 bee arcL 5
        13 bee arcR 5
        18 crate .5 2
        20 jelly row 3 y=150
        28 glider stairL 6
        33 pick
        34 bee pin 4
        40 jelly v 5 v=70
        47 stars wave
        49 glider cross 6
        55 bee dive 4
        61 jelly row 3 y=130 z=60
        62 bee col 5 x=.2
        70 bee v 7
        75 glider stairR 7`,
    2: `1 glider arcL 5 h=260
        6 glider arcR 5 h=260
        11 jelly solo 2 y=150
        15 bee loopL 5 x=.3
        20 crate .3
        22 bee loopR 5 x=.7
        27 stars arch
        29 puffer row 2 y=170
        36 pick
        37 glider rain 9
        44 bee pin 5
        50 jelly ring 5 y=200
        58 puffer solo 1 y=140
        59 bee stairL 7
        66 glider v 7
        72 jelly row 4 y=140
        74 bee dive 4`,
    3: `1 puffer v 3 v=62 gap=110
        8 bee snake 8
        14 jelly row 3 y=130 z=70
        20 glider pin 4 h=240
        25 crate .7
        27 bee ring 8 y=210 R=110
        36 pick
        37 elite jelly
        39 glider cross 5 y=200
        52 stars wave
        54 puffer row 3 y=150
        61 bee loopL 6 x=.25
        63 bee loopR 6 x=.75
        70 glider stairL 8
        74 jelly v 5`,
    4: `1 bee dive 5
        6 jelly row 4 y=130 z=60
        13 glider snake 9 a=170
        19 puffer solo 2 y=150
        22 bee col 6 x=.5 a=120
        28 crate .5
        30 stars heart
        32 elite glider
        34 bee pin 3
        44 pick
        46 puffer rain 5 d=.9
        52 jelly ring 6 y=190
        54 glider stairR 7
        61 bee v 9 gap=40
        66 elite puffer
        69 bee cross 6
        80 glider vee 7`,
    5: `1 bee v 7
        6 glider arcL 6
        9 glider arcR 6
        14 jelly row 4 y=140 z=50
        21 crate .5
        23 puffer row 3 y=160
        25 bee stairL 6
        32 bee ring 9 y=200 R=115
        39 heart .5
        40 pick
        42 boss`,
    /* ===== World 2: Origami Wind Canyon ===== */
    6: `1 bat arcL 6
        5 bat arcR 6
        10 sparrow row 3 y=150
        17 bat dive 5
        22 crate .4
        24 manta solo 1 y=130
        27 bat col 5 x=.2
        29 bat col 5 x=.8
        35 pick
        37 stars wave
        39 sparrow ring 5 y=200
        47 manta row 2 y=140
        49 bat stairL 7
        56 sparrow v 5 v=72
        62 bat pin 5
        68 bee snake 10
        74 manta solo 2 y=130`,
    7: `1 sparrow v 5
        7 bat snake 9 w=1.7
        13 manta solo 2 y=130
        19 glider rain 8 d=.35
        24 crate .6
        26 bat loopL 5 x=.25
        27 bat loopR 5 x=.75
        33 sparrow row 4 y=130 z=70
        40 pick
        41 stars arch
        43 owl solo 1 y=160
        46 bat cross 6 y=230
        54 manta v 3 gap=120 v=58
        60 sparrow stairR 6
        66 owl row 2 y=150
        69 bat dive 5`,
    8: `1 bat pin 5 T=4
        6 owl solo 1 y=150
        9 sparrow zig 6
        17 manta row 3 y=130 z=60
        24 crate .3
        26 bat ring 8 R=120 y=220
        32 pick
        33 elite sparrow
        36 bat cross 6 y=250
        48 stars wave
        50 owl row 2 y=140
        53 bat stairL 7
        55 bat stairR 7
        62 sparrow snake 8
        68 manta v 5 gap=88 v=62`,
    9: `1 manta solo 2 y=130
        5 bat dive 6
        11 sparrow ring 7 y=200
        18 owl row 2 y=140
        21 bat col 6 x=.5 a=140
        27 crate .7
        29 elite owl
        32 sparrow cross 5 y=230
        43 pick
        45 stars heart
        47 bat snake 12 w=1.8
        53 manta row 3 y=140
        55 bat pin 4
        62 elite manta
        65 bat rain 9 d=.4
        76 sparrow v 7`,
    10: `1 bat v 9 gap=42
        6 sparrow pin 4
        12 manta row 3 y=140 z=50
        19 owl solo 2 y=150
        22 bat dive 5
        28 crate .5
        30 sparrow ring 8 R=115 y=210
        37 heart .5
        38 pick
        40 boss`,
    /* ===== World 3: Teacup Cloud Sea ===== */
    11: `1 moth v 5
        6 teapot row 2 y=150
        13 moth arcL 6
        15 moth arcR 6
        21 crate .5
        23 pelican solo 1 y=140
        26 moth col 6 x=.3
        32 stars arch
        34 pick
        35 teapot row 3 y=130 z=60
        42 bat pin 4
        47 pelican row 2 y=140
        50 moth stairL 7
        57 whale solo 1 y=160
        60 moth ring 6 y=230
        70 teapot v 3 gap=130 v=56`,
    12: `1 teapot solo 2 y=140
        4 moth cross 6 y=230
        11 pelican row 2 y=130
        15 jelly v 7
        21 crate .7
        23 moth loopL 5 x=.25
        24 moth loopR 5 x=.75
        30 whale solo 1 y=150
        34 moth dive 5
        41 pick
        43 stars wave
        45 teapot row 4 y=130 z=70
        52 pelican v 3 gap=120 v=60
        58 moth snake 10
        64 whale solo 2 y=140
        68 moth stairR 7`,
    13: `1 moth ring 8 R=110
        8 teapot cross 5 y=130 v=80
        15 pelican solo 2 y=140
        18 moth zig 7
        25 crate .3
        27 whale solo 1 y=140
        30 sparrow pin 4
        36 pick
        38 elite pelican
        41 moth cross 6 y=250
        54 stars wave
        56 teapot row 3 y=140
        58 moth dive 6
        66 whale row 2 y=140
        70 moth v 7`,
    14: `1 whale solo 1 y=140
        3 moth pin 5
        9 teapot row 3 y=130 z=50
        12 manta v 3 gap=130
        19 pelican zig 4 d=.9
        26 crate .5
        28 elite teapot
        31 moth rain 9 d=.45
        43 pick
        44 stars heart
        46 pelican row 3 y=130 z=70
        53 moth snake 12 w=1.7
        59 elite whale
        63 moth col 6 x=.2
        65 moth col 6 x=.8
        78 teapot v 5 gap=88 v=58`,
    15: `1 moth v 9 gap=42
        6 teapot row 3 y=140
        12 pelican pin 2 T=6
        18 whale solo 2 y=140
        22 moth stairL 8
        29 crate .5
        31 teapot ring 5 R=120 y=210
        38 heart .5
        39 pick
        41 boss`,
    /* ===== World 4: Thunder-Lantern Peaks ===== */
    16: `1 firefly v 7
        6 firefly arcL 6 T=3.9
        10 beetle row 3 y=140
        17 firefly dive 5
        22 crate .5
        24 ray solo 1 y=130
        27 firefly loopL 6 x=.3
        33 stars arch
        35 pick
        37 beetle v 5 v=62 gap=80
        43 dragon snake 9
        51 ray row 2 y=130
        54 firefly cross 7 y=230
        61 firefly ring 8 R=115
        66 beetle row 4 y=130 z=60
        69 firefly stairR 8`,
    17: `1 dragon snake 10 w=1.6
        8 beetle row 3 y=130
        12 firefly pin 5 T=4
        18 ray solo 2 y=130
        24 crate .3
        26 owl row 2 y=170
        29 firefly rain 10 d=.35
        36 pick
        38 beetle zig 6
        45 stars wave
        47 ray row 3 y=120
        53 firefly dive 6
        59 dragon snake 9 cx=-60 a=110
        61 dragon snake 9 cx=60 a=110 ph=3.14
        69 beetle v 5 gap=84`,
    18: `1 firefly ring 9 R=120 y=210
        7 ray row 2 y=130
        10 beetle stairL 6 v=80
        17 dragon snake 11
        23 crate .7
        25 moth pin 5
        30 pick
        32 elite beetle
        35 firefly cross 6 y=240
        48 stars wave
        50 ray row 3 y=130 z=40
        53 firefly col 6 x=.5 a=150
        60 beetle row 4 y=140 z=60
        64 dragon snake 12 w=1.7
        71 firefly v 9 gap=42`,
    19: `1 ray row 3 y=120
        4 firefly dive 5
        10 beetle pin 3 T=6.5
        16 dragon snake 12 a=175
        22 whale solo 1 y=150
        26 crate .5
        28 elite ray
        31 firefly rain 10 d=.45
        44 pick
        45 stars heart
        47 beetle row 5 y=130 z=70
        53 firefly loopL 7 x=.25
        54 firefly loopR 7 x=.75
        61 elite dragon
        64 firefly cross 7 y=250
        77 ray v 3 gap=130 v=56`,
    20: `1 firefly pin 6 T=4
        6 beetle row 4 y=130 z=50
        13 dragon snake 12
        19 ray row 3 y=130
        22 firefly stairL 8
        29 crate .5
        31 beetle ring 6 R=120
        33 firefly dive 5
        40 heart .5
        41 pick
        43 boss`,
    /* ===== World 5: Starlight Aurora Spire ===== */
    21: `1 starfish v 5
        6 butterfly row 3 y=140
        13 starfish arcL 6
        15 starfish arcR 6
        21 crate .5
        23 koi ring 4 R=110
        30 butterfly pin 3 T=5.6
        35 stars arch
        37 pick
        39 phoenix solo 1 y=140
        42 starfish cross 6 y=230
        49 koi snake 7 v=74
        56 butterfly row 4 y=130 z=70
        63 phoenix solo 2 y=130
        66 starfish stairL 8`,
    22: `1 koi row 3 y=150
        5 starfish dive 6
        11 butterfly v 5 gap=86 v=62
        17 phoenix solo 1 y=130
        20 firefly pin 6 T=4
        26 crate .3
        28 starfish ring 8 R=115
        35 pick
        37 butterfly zig 6
        43 beetle row 4 y=130 z=60
        49 stars wave
        51 koi ring 5 R=125 y=220
        55 starfish rain 9 d=.4
        62 phoenix row 2 y=130
        66 butterfly pin 4 T=5.4`,
    23: `1 phoenix solo 1 y=130
        3 starfish loopL 6 x=.3
        9 koi snake 8 v=78
        15 butterfly row 4 y=130 z=60
        22 crate .7
        24 ray row 3 y=130
        27 starfish cross 7 y=240
        33 pick
        35 elite butterfly
        38 starfish rain 9 d=.5
        51 stars wave
        53 koi ring 6 R=125
        57 firefly dive 6
        63 phoenix row 2 y=140
        66 butterfly stairR 6 v=84
        72 starfish v 9 gap=42`,
    24: `1 starfish pin 6 T=4.2
        6 phoenix row 2 y=130
        9 koi zig 5
        16 butterfly ring 6 R=120
        20 dragon snake 13
        27 crate .5
        29 elite koi
        32 starfish cross 7 y=250
        45 pick
        46 stars heart
        57 heart .5
        48 phoenix v 3 gap=140 v=54
        52 firefly rain 12 d=.35
        58 butterfly row 5 y=130 z=70
        64 elite phoenix
        67 starfish dive 6
        80 koi row 4 y=140 z=50`,
    25: `1 starfish v 9 gap=42
        5 butterfly pin 4 T=5.4
        11 koi ring 6 R=125
        17 phoenix row 2 y=130
        20 starfish stairL 8
        27 crate .5
        29 butterfly row 5 y=130 z=70
        34 starfish dive 6
        40 heart .5
        41 pick
        43 boss`,
    /* ===== Bonus: Five Bears Grand Sky Parade (every world marches past) ===== */
    26: `1 world 1
        2 bee v 9 gap=42
        5 jelly row 4 y=140 z=50
        8 glider pin 5
        15 world 2
        16 sparrow ring 7
        19 bat pin 6 T=4
        23 manta row 3 y=130
        29 crate .3
        31 world 3
        32 teapot row 3 y=130 z=50
        35 moth snake 12
        39 whale solo 2 y=140
        47 pick
        49 world 4
        50 dragon snake 13
        53 beetle row 4 y=130 z=60
        57 firefly pin 7 T=4
        64 crate .7
        66 world 5
        67 phoenix row 2 y=130
        70 starfish cross 8 y=240
        74 butterfly ring 6 R=120
        80 stars heart
        82 heart .3
        83 heart .7
        84 pick
        86 world 6
        87 boss`,
  };

  /* Second act of every stage: times are relative; it is spliced in after act one (before the boss on boss stages). */
  const ACT2 = {
    1: `0 stars wave
        1 glider arcL 5 h=280
        6 jelly ring 4 y=190
        8 bee stairR 7
        15 crate .3
        17 bee loopL 5 x=.35
        22 glider v 5
        28 jelly row 4 y=140 z=60
        31 bee pin 4
        38 pick
        39 bee dive 5
        44 jelly solo 2 y=150
        47 glider rain 8`,
    2: `0 bee cross 6 y=140
        6 puffer v 3 gap=120 v=60
        10 glider loopL 5 x=.3
        16 crate .6
        18 jelly row 4 y=130
        22 bee snake 8
        29 stars wave
        31 puffer solo 2 y=150
        34 glider pin 4 h=260
        41 pick
        42 bee ring 8 R=110
        48 glider stairL 8
        53 bee v 7`,
    3: `0 bee pin 5
        6 puffer solo 2 y=140
        9 glider v 7
        16 jelly ring 6 y=200
        22 pick
        24 elite puffer
        27 bee cross 6 y=230
        40 stars arch
        41 glider rain 9 d=.4
        47 bee dive 5`,
    4: `0 stars arch
        1 glider loopL 5 x=.25
        3 glider loopR 5 x=.75
        9 puffer v 5 gap=90 v=58
        15 bee ring 9 R=115
        21 crate .4
        23 jelly row 5 y=130 z=70
        27 bee stairR 8
        34 pick
        35 glider dive 5
        40 puffer row 3 y=160
        43 bee pin 5`,
    5: `0 glider cross 6 y=130
        6 bee loopR 6 x=.65
        11 puffer solo 2 y=150
        14 bee arcL 7
        20 stars wave
        22 jelly v 5 v=66
        27 glider dive 4`,
    6: `0 stars arch
        1 bat loopL 5 x=.3
        6 sparrow row 4 y=130 z=60
        12 bat cross 6 y=220
        18 crate .7
        20 manta v 3 gap=130 v=56
        24 bat dive 5
        30 sparrow pin 3 T=6
        36 pick
        37 bat snake 10
        43 manta solo 1 y=140
        45 sparrow stairL 6
        52 bat v 7`,
    7: `0 sparrow ring 6 R=100
        6 bat stairL 7
        11 manta row 2 y=130
        14 bat col 6 x=.5 a=130
        20 crate .4
        22 owl solo 1 y=150
        25 glider pin 4
        32 stars wave
        34 sparrow v 7
        40 pick
        41 bat dive 6
        47 owl row 2 y=140
        50 bat arcL 7`,
    8: `0 manta solo 2 y=130
        3 sparrow stairR 6
        10 bat snake 10 w=1.8
        16 crate .5
        18 owl solo 1 y=150
        20 bat pin 5
        26 pick
        28 elite manta
        31 sparrow cross 5 y=240
        44 stars arch
        45 bat ring 9 R=120
        51 manta row 2 y=140`,
    9: `0 sparrow loopL 5 x=.3
        2 sparrow loopR 5 x=.7
        8 owl row 3 y=130 z=50
        14 bat pin 6 T=4.2
        20 manta v 3 gap=140 v=58
        26 crate .5
        28 bat dive 6
        34 pick
        35 sparrow row 5 y=140 z=60
        41 stars wave
        42 bat stairR 9
        48 owl solo 2 y=150`,
    10: `0 bat loopR 6 x=.7
        5 manta v 5 gap=84 v=60
        11 owl row 2 y=140
        14 bat cross 6 y=250
        21 stars arch
        22 sparrow zig 7
        28 bat ring 9 R=120`,
    11: `0 stars wave
        1 moth dive 5
        7 teapot solo 2 y=140
        10 moth v 7
        16 pelican solo 2 y=130
        22 crate .3
        24 moth snake 10
        30 teapot v 5 gap=84 v=58
        36 pick
        37 whale solo 1 y=150
        40 moth cross 6 y=250
        48 pelican row 3 y=130 z=50`,
    12: `0 sparrow pin 4
        6 teapot row 3 y=140
        9 moth ring 7 R=115
        16 pelican v 3 gap=130
        22 crate .5
        24 whale solo 1 y=140
        27 moth stairL 8
        34 stars arch
        35 pick
        36 teapot cross 4 y=130 v=78
        42 moth loopR 7 x=.7
        47 pelican row 2 y=140
        50 moth dive 5`,
    13: `0 moth snake 11
        6 teapot v 3 gap=130 v=56
        12 pelican solo 2 y=130
        15 bat dive 5
        21 pick
        23 elite whale
        26 moth pin 4
        40 stars wave
        42 teapot row 4 y=130 z=60
        46 moth stairR 8`,
    14: `0 stars arch
        1 teapot pin 2 T=6.5
        7 whale solo 2 y=140
        10 moth cross 7 y=250
        18 crate .3
        20 pelican row 3 y=140
        24 moth ring 8 R=115
        31 pick
        32 teapot row 4 y=130 z=70
        36 moth dive 6
        42 whale solo 1 y=150`,
    15: `0 moth pin 6
        6 pelican row 3 y=130 z=50
        12 teapot solo 2 y=150
        15 moth zig 8
        22 stars arch
        23 whale solo 1 y=140
        26 moth dive 6`,
    16: `0 stars wave
        1 dragon snake 10
        8 firefly pin 5 T=4
        14 beetle row 3 y=130 z=50
        20 crate .7
        22 ray solo 2 y=130
        25 firefly rain 9 d=.4
        32 pick
        33 beetle ring 5 R=110
        39 firefly dive 6
        45 ray row 2 y=140
        48 dragon snake 9 w=1.7`,
    17: `0 firefly loopL 6 x=.3
        2 firefly loopR 6 x=.7
        8 ray row 2 y=130
        11 beetle stairL 6 v=82
        18 crate .6
        20 dragon snake 12
        27 firefly v 9 gap=42
        32 stars arch
        33 pick
        34 beetle row 4 y=130 z=60
        38 firefly cross 7 y=250
        46 ray solo 2 y=130`,
    18: `0 beetle solo 2 y=140
        3 firefly pin 6 T=4
        9 ray v 3 gap=130 v=56
        15 dragon snake 11 w=1.6
        22 pick
        24 elite ray
        27 firefly rain 10 d=.45
        41 stars arch
        42 beetle v 5 gap=84
        47 firefly stairL 9`,
    19: `0 stars wave
        1 beetle ring 6 R=115
        7 firefly pin 6 T=4
        13 ray row 3 y=120 z=40
        17 dragon snake 12
        24 crate .7
        26 owl row 3 y=150
        30 firefly dive 6
        36 pick
        37 beetle stairR 7 v=84
        44 ray solo 2 y=130`,
    20: `0 dragon snake 11 w=1.7
        6 ray row 2 y=130
        9 firefly cross 7 y=240
        17 beetle v 5 gap=84
        22 stars arch
        23 firefly loopR 7 x=.7
        29 ray solo 2 y=130`,
    21: `0 stars wave
        1 butterfly v 5 gap=86 v=60
        7 koi row 3 y=150
        11 starfish loopL 6 x=.3
        17 crate .3
        19 phoenix solo 1 y=130
        22 butterfly stairL 6 v=84
        29 pick
        30 koi ring 5 R=120
        36 starfish dive 6
        42 phoenix row 2 y=130
        45 starfish v 7`,
    22: `0 butterfly ring 6 R=115
        7 ray solo 2 y=130
        10 starfish stairR 8
        17 koi zig 5
        23 crate .7
        25 phoenix solo 2 y=130
        29 dragon snake 11
        36 stars arch
        37 pick
        38 butterfly row 5 y=130 z=60
        43 starfish cross 7 y=250
        51 koi row 3 y=150`,
    23: `0 koi snake 9 v=76
        7 butterfly pin 4 T=5.4
        13 phoenix row 2 y=130
        16 starfish dive 6
        22 pick
        24 elite phoenix
        27 starfish cross 6 y=250
        41 stars wave
        42 butterfly row 4 y=130 z=70
        46 koi ring 5 R=120`,
    24: `0 stars arch
        1 butterfly v 7 gap=64 v=60
        7 phoenix solo 2 y=130
        10 starfish loopR 7 x=.7
        17 koi ring 6 R=125
        23 crate .3
        25 beetle row 5 y=130 z=60
        29 starfish pin 6 T=4.4
        35 pick
        36 butterfly ring 7 R=120
        42 phoenix row 3 y=130 z=40`,
    25: `0 koi snake 9 v=78
        6 phoenix row 3 y=130 z=50
        11 starfish cross 7 y=250
        19 butterfly ring 7 R=120
        25 stars wave
        26 starfish pin 6 T=4.2
        32 koi row 4 y=140 z=50`,
  };
  const parse = (txt) => txt.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => {
    const a = l.split(/\s+/), c = { t: +a[0], k: 'wave' }, kv = { x: 0.5 }; a.slice(1).forEach((q) => { const m = /^(\w+)=(-?[\d.]+)$/.exec(q); if (m) kv[m[1]] = +m[2]; });
    if (['crate', 'heart'].includes(a[1])) Object.assign(c, { k: a[1], x: a[2] ? +a[2] : 0.5, slot: a[3] ? +a[3] : 0 }); else if (a[1] === 'stars') Object.assign(c, { k: 'stars', form: a[2] }); else if (a[1] === 'pick' || a[1] === 'boss') c.k = a[1]; else if (a[1] === 'world') Object.assign(c, { k: 'world', w: +a[2] }); else if (a[1] === 'elite') Object.assign(c, { k: 'elite', type: a[2] }); else Object.assign(c, { type: a[1], form: a[2], n: +a[3], o: kv }); return c;
  });
  FB.STAGE_COUNT = 26; const cache = {};
  /** Splice act two behind act one; on boss stages keep the heart/pick/boss tail last. */
  const build = (n) => { const a = parse(RAW[n]); if (!ACT2[n]) return a; let cut = a.length; if (n % 5 === 0) cut = a.findIndex((c) => c.k === 'heart'); const head = a.slice(0, cut), tail = a.slice(cut), b = parse(ACT2[n]), t0 = head[head.length - 1].t + 6; b.forEach((c) => { c.t += t0; }); const t1 = b[b.length - 1].t + 5, d = tail.length ? t1 - tail[0].t : 0; tail.forEach((c) => { c.t += d; }); return head.concat(b, tail); };
  FB.stageScript = (n) => cache[n] || (cache[n] = build(n));

  /** Execute one cue inside a world. */
  FB.runCue = (w, c) => {
    if (c.k === 'wave') { const n = c.n + (w.encore && c.n >= 4 ? 1 : 0); FORM[c.form]((at, x, y, path, ps, o) => w.queue.push({ at, type: c.type, x, y, path, ps, o }), n, c.o, w); return; }
    if (c.k === 'crate') { w.crate(c.x * FW, c.slot && !w.run.lv[c.slot - 1] ? c.slot : 0); return; }
    if (c.k === 'heart') { w.pick('heart', c.x * FW, -20); return; }
    if (c.k === 'stars') { const n = 14; for (let i = 0; i < n; i++) { const k = i / (n - 1), a = k * TAU; let x = FW / 2, y = -20; if (c.form === 'arch') { x = 70 + k * (FW - 140); y = -30 - Math.sin(k * Math.PI) * 90; } else if (c.form === 'wave') { x = FW / 2 + Math.sin(a * 1.5) * 150; y = -20 - i * 26; } else { x = FW / 2 + 16 * Math.sin(a) ** 3 * 5.2; y = -110 - (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * 5.2; } w.pick(i % 3 === 2 ? 'coin' : 'star', x, y); } return; }
    if (c.k === 'world') { w.showWorld = c.w; w.ev('world', 0, 0, c.w); return; }
    if (c.k === 'elite') { w.foe(c.type, FW / 2, -70, 'hover', { ty: 160, a: 105, w: 0.7 }, { elite: 1 }); w.ev('eliteIn', FW / 2, 120, c.type); w.holdT = 0; const e = w.elite; w.hold = () => !e || e.dead || w.holdT > 75; return; }
    if (c.k === 'pick') { w.holdT = 0; w.hold = () => { /* cards never cover a rescue show; the wait is capped */ if ((w.rescue || w.duo) && w.holdT < 18) return false; if ((w.E.n === 0 && !w.queue.length) || w.holdT > 7) { w.cancelAll(1); w.cards = w.offer(); w.state = 'pick'; w.ev('offer'); return true; } return false; }; return; }
    if (c.k === 'boss') { w.holdT = 0; w.hold = () => { if ((w.E.n === 0 && !w.queue.length) || w.holdT > 9) { FB.Boss.spawn(w, FB.bossFor(w.stage)); return true; } return false; }; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
