/* terrain.js - handcrafted stage layouts: colliders and decoration lists (logic side; art lives in scenery.js). */
(function (G) {
  'use strict';
  const FB = G.FB;
  /* [kind, x, y] as fractions of the arena; kinds with a radius collide */
  const R = { tree: 24, maple: 27, stone: 19, rock: 26, pond: 150, well: 34, pine: 23, bell: 46, torii: 0, drum: 26, pagoda: 0, cherry: 26, statue: 26, clump: 24, post: 15, house: 104, tower: 92 };
  FB.LAYOUT = {
    1: [['gate', 0.5, 0.36], ['pond', 0.27, 0.33], ['clump', 0.12, 0.2], ['clump', 0.42, 0.17], ['clump', 0.62, 0.24], ['clump', 0.86, 0.17], ['clump', 0.9, 0.52], ['clump', 0.1, 0.62], ['clump', 0.2, 0.86], ['clump', 0.46, 0.84], ['clump', 0.79, 0.85], ['rock', 0.36, 0.52], ['rock', 0.7, 0.42], ['rock', 0.6, 0.7], ['stone', 0.4, 0.4], ['stone', 0.6, 0.4], ['stone', 0.17, 0.44], ['stone', 0.76, 0.66], ['stone', 0.33, 0.72], ['cherry', 0.8, 0.33], ['cherry', 0.28, 0.6]],
    2: [['house', 0.5, 0.31], ['maple', 0.15, 0.18], ['maple', 0.4, 0.14], ['maple', 0.83, 0.2], ['maple', 0.1, 0.55], ['maple', 0.9, 0.55], ['maple', 0.22, 0.83], ['maple', 0.72, 0.84], ['well', 0.68, 0.34], ['stone', 0.33, 0.33], ['stone', 0.33, 0.68], ['stone', 0.67, 0.66], ['stone', 0.5, 0.79], ['drum', 0.22, 0.44], ['drum', 0.8, 0.44], ['rock', 0.44, 0.9], ['rock', 0.86, 0.78]],
    3: [['tower', 0.5, 0.31], ['pine', 0.14, 0.24], ['pine', 0.32, 0.14], ['pine', 0.86, 0.22], ['pine', 0.12, 0.7], ['pine', 0.88, 0.68], ['pine', 0.4, 0.88], ['pine', 0.7, 0.88], ['bell', 0.29, 0.3], ['stone', 0.36, 0.38], ['stone', 0.64, 0.38], ['stone', 0.36, 0.7], ['stone', 0.64, 0.7], ['rock', 0.2, 0.46], ['rock', 0.79, 0.48], ['statue', 0.24, 0.6], ['statue', 0.76, 0.6]],
    4: [['gate', 0.5, 0.37], ['cherry', 0.14, 0.22], ['cherry', 0.86, 0.2], ['cherry', 0.12, 0.72], ['cherry', 0.88, 0.74], ['stone', 0.36, 0.4], ['stone', 0.64, 0.4], ['stone', 0.38, 0.68], ['stone', 0.62, 0.68], ['stone', 0.5, 0.18], ['stone', 0.5, 0.86], ['rock', 0.26, 0.48], ['rock', 0.75, 0.5], ['statue', 0.3, 0.22], ['statue', 0.7, 0.22], ['pond', 0.72, 0.82]],
  };
  FB.makeObstacles = (id, w, h) => { const l = []; for (const [kind, x, y] of FB.LAYOUT[id]) { if (kind === 'gate') for (const s of [-1, 1]) l.push({ kind: 'post', x: x * w + s * 92, y: y * h, r: R.post }); else if (R[kind]) l.push({ kind, x: x * w, y: y * h, r: R[kind] }); } return l; };
})(typeof window !== 'undefined' ? window : globalThis);
