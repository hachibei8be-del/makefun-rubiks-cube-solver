// The 3x3x3 cubie model: facelet order and move tables follow Kociemba's convention as implemented by cubejs
// 1.3.2 (MIT, "Copyright (c) 2013-2017 Petri Lehtinen <petri@digip.org>", "Copyright (c) 2018 Ludovic
// Fernandez") and make.fun's kit port of it. The rotation and inversion helpers below are this entry's own.
//
// The facelet string is Kociemba's: 54 letters, faces in the order U, R, F, D, L, B, nine facelets each, read
// row by row as the face is seen from outside the cube with U up for R, F, L and B, F at the bottom of U's
// picture and F at the top of D's. A move is a face letter for a clockwise quarter turn of that face as seen
// looking at it, the letter and 2 for a half turn, or the letter and ' for a counter-clockwise quarter turn:
// the half-turn metric, each counting as one move. The centres never move.

export const FACES = 'URFDLB';

// Corners URF, UFL, ULB, UBR, DFR, DLF, DBL, DRB and edges UR, UF, UL, UB, DR, DF, DL, DB, FR, FL, BL, BR.
const [URF, UFL, ULB, UBR, DFR, DLF, DBL, DRB] = [0, 1, 2, 3, 4, 5, 6, 7];
const [UR, UF, UL, UB, DR, DF, DL, DB, FR, FL, BL, BR] = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

const f = (face, n) => 9 * FACES.indexOf(face) + n - 1;
const CORNER_FACELET = [
  [f('U', 9), f('R', 1), f('F', 3)], [f('U', 7), f('F', 1), f('L', 3)],
  [f('U', 1), f('L', 1), f('B', 3)], [f('U', 3), f('B', 1), f('R', 3)],
  [f('D', 3), f('F', 9), f('R', 7)], [f('D', 1), f('L', 9), f('F', 7)],
  [f('D', 7), f('B', 9), f('L', 7)], [f('D', 9), f('R', 9), f('B', 7)],
];
const EDGE_FACELET = [
  [f('U', 6), f('R', 2)], [f('U', 8), f('F', 2)], [f('U', 4), f('L', 2)], [f('U', 2), f('B', 2)],
  [f('D', 6), f('R', 8)], [f('D', 2), f('F', 8)], [f('D', 4), f('L', 8)], [f('D', 8), f('B', 8)],
  [f('F', 6), f('R', 4)], [f('F', 4), f('L', 6)], [f('B', 6), f('L', 4)], [f('B', 4), f('R', 6)],
];
const CORNER_COLOR = ['URF', 'UFL', 'ULB', 'UBR', 'DFR', 'DLF', 'DBL', 'DRB'];
const EDGE_COLOR = ['UR', 'UF', 'UL', 'UB', 'DR', 'DF', 'DL', 'DB', 'FR', 'FL', 'BL', 'BR'];

/** The six face turns as cubie permutations and orientation changes (cubejs's Cube.moves, U R F D L B). */
export const BASIC = Object.freeze([
  { cp: [UBR, URF, UFL, ULB, DFR, DLF, DBL, DRB], co: [0, 0, 0, 0, 0, 0, 0, 0], ep: [UB, UR, UF, UL, DR, DF, DL, DB, FR, FL, BL, BR], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { cp: [DFR, UFL, ULB, URF, DRB, DLF, DBL, UBR], co: [2, 0, 0, 1, 1, 0, 0, 2], ep: [FR, UF, UL, UB, BR, DF, DL, DB, DR, FL, BL, UR], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { cp: [UFL, DLF, ULB, UBR, URF, DFR, DBL, DRB], co: [1, 2, 0, 0, 2, 1, 0, 0], ep: [UR, FL, UL, UB, DR, FR, DL, DB, UF, DF, BL, BR], eo: [0, 1, 0, 0, 0, 1, 0, 0, 1, 1, 0, 0] },
  { cp: [URF, UFL, ULB, UBR, DLF, DBL, DRB, DFR], co: [0, 0, 0, 0, 0, 0, 0, 0], ep: [UR, UF, UL, UB, DF, DL, DB, DR, FR, FL, BL, BR], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { cp: [URF, ULB, DBL, UBR, DFR, UFL, DLF, DRB], co: [0, 1, 2, 0, 0, 2, 1, 0], ep: [UR, UF, BL, UB, DR, DF, FL, DB, FR, UL, DL, BR], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { cp: [URF, UFL, UBR, DRB, DFR, DLF, ULB, DBL], co: [0, 0, 1, 2, 0, 0, 2, 1], ep: [UR, UF, UL, BR, DR, DF, DL, BL, FR, FL, UB, DB], eo: [0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 1] },
]);

/** A cube in cubie form: cp, co (8 corners), ep, eo (12 edges). */
export class Cube {
  constructor(o) {
    this.cp = o ? o.cp.slice() : [0, 1, 2, 3, 4, 5, 6, 7];
    this.co = o ? o.co.slice() : [0, 0, 0, 0, 0, 0, 0, 0];
    this.ep = o ? o.ep.slice() : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
    this.eo = o ? o.eo.slice() : [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  }

  clone() {
    return new Cube(this);
  }

  cornerMultiply(m) {
    const cp = new Array(8);
    const co = new Array(8);
    for (let to = 0; to < 8; to++) {
      const from = m.cp[to];
      cp[to] = this.cp[from];
      co[to] = (this.co[from] + m.co[to]) % 3;
    }
    this.cp = cp;
    this.co = co;
    return this;
  }

  edgeMultiply(m) {
    const ep = new Array(12);
    const eo = new Array(12);
    for (let to = 0; to < 12; to++) {
      const from = m.ep[to];
      ep[to] = this.ep[from];
      eo[to] = (this.eo[from] + m.eo[to]) % 2;
    }
    this.ep = ep;
    this.eo = eo;
    return this;
  }

  multiply(m) {
    return this.cornerMultiply(m).edgeMultiply(m);
  }

  /** Applies move number `m` (face x 3 + power: power 0 a quarter turn, 1 a half, 2 a counter-quarter). */
  turn(m) {
    const face = BASIC[(m / 3) | 0];
    for (let k = 0; k <= m % 3; k++) this.multiply(face);
    return this;
  }

  apply(moves) {
    for (const m of moves) this.turn(m);
    return this;
  }

  isSolved() {
    for (let i = 0; i < 8; i++) if (this.cp[i] !== i || this.co[i] !== 0) return false;
    for (let i = 0; i < 12; i++) if (this.ep[i] !== i || this.eo[i] !== 0) return false;
    return true;
  }

  /** The inverse cube: applying it after this cube (in apply order) restores the solved state. */
  inverse() {
    const inv = new Cube();
    for (let i = 0; i < 8; i++) inv.cp[this.cp[i]] = i;
    for (let i = 0; i < 8; i++) inv.co[i] = (3 - this.co[inv.cp[i]]) % 3;
    for (let i = 0; i < 12; i++) inv.ep[this.ep[i]] = i;
    for (let i = 0; i < 12; i++) inv.eo[i] = this.eo[inv.ep[i]];
    return inv;
  }

  toFacelets() {
    const out = new Array(54);
    for (let i = 0; i < 6; i++) out[9 * i + 4] = FACES[i];
    for (let i = 0; i < 8; i++) for (let n = 0; n < 3; n++) out[CORNER_FACELET[i][(n + this.co[i]) % 3]] = CORNER_COLOR[this.cp[i]][n];
    for (let i = 0; i < 12; i++) for (let n = 0; n < 2; n++) out[EDGE_FACELET[i][(n + this.eo[i]) % 2]] = EDGE_COLOR[this.ep[i]][n];
    return out.join('');
  }

  static fromFacelets(s) {
    if (typeof s !== 'string' || !/^[URFDLB]{54}$/.test(s)) return null;
    for (let i = 0; i < 6; i++) if (s[9 * i + 4] !== FACES[i]) return null;
    const c = new Cube();
    const seenC = new Set();
    for (let i = 0; i < 8; i++) {
      let ori = 0;
      while (ori < 3 && s[CORNER_FACELET[i][ori]] !== 'U' && s[CORNER_FACELET[i][ori]] !== 'D') ori++;
      if (ori === 3) return null;
      const col1 = s[CORNER_FACELET[i][(ori + 1) % 3]];
      const col2 = s[CORNER_FACELET[i][(ori + 2) % 3]];
      const j = CORNER_COLOR.findIndex((cc) => cc[0] === s[CORNER_FACELET[i][ori]] && cc[1] === col1 && cc[2] === col2);
      if (j < 0 || seenC.has(j)) return null;
      seenC.add(j);
      c.cp[i] = j;
      c.co[i] = ori;
    }
    const seenE = new Set();
    for (let i = 0; i < 12; i++) {
      const a = s[EDGE_FACELET[i][0]];
      const b = s[EDGE_FACELET[i][1]];
      let j = EDGE_COLOR.findIndex((ec) => ec[0] === a && ec[1] === b);
      let o = 0;
      if (j < 0) {
        j = EDGE_COLOR.findIndex((ec) => ec[0] === b && ec[1] === a);
        o = 1;
      }
      if (j < 0 || seenE.has(j)) return null;
      seenE.add(j);
      c.ep[i] = j;
      c.eo[i] = o;
    }
    if (c.toFacelets() !== s) return null;
    return c;
  }
}

/** The name of move number m: U, U2, U', R, ... */
export const moveName = (m) => FACES[(m / 3) | 0] + ['', '2', "'"][m % 3];

/** A move string (moves separated by white space) as move numbers, or null when a token is no move. */
export function parseMoves(text) {
  const out = [];
  for (const tok of text.split(/\s+/)) {
    if (tok === '') continue;
    const m = /^([URFDLB])([2']?)$/.exec(tok);
    if (m === null) return null;
    out.push(FACES.indexOf(m[1]) * 3 + (m[2] === '' ? 0 : m[2] === '2' ? 1 : 2));
  }
  return out;
}

/** The move sequence that undoes `moves`: reversed, each power inverted (quarter <-> counter-quarter). */
export function invertMoves(moves) {
  const out = [];
  for (let i = moves.length - 1; i >= 0; i--) {
    const m = moves[i];
    out.push(m - (m % 3) + [2, 1, 0][m % 3]);
  }
  return out;
}

// ---------------------------------------------------------------- spatial rotations (this entry's own)
//
// Each facelet gets a 3D position and outward normal from the net in the header (x = R, y = U, z = F). A
// rotation is a signed permutation matrix on (x, y, z); it induces a permutation of the 54 facelets and a
// permutation of the six faces. Rotating a cube in space and solving the rotated cube gives, after mapping
// the moves back through the inverse face permutation, a solution of the original cube.

const FACELET_FRAME = (() => {
  const frames = [];
  const put = (face, pos, normal) => frames.push({ face, pos, normal });
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    put('U', [c - 1, 1, r - 1], [0, 1, 0]);
    put('R', [1, 1 - r, 1 - c], [1, 0, 0]);
    put('F', [c - 1, 1 - r, 1], [0, 0, 1]);
    put('D', [c - 1, -1, 1 - r], [0, -1, 0]);
    put('L', [-1, 1 - r, c - 1], [-1, 0, 0]);
    put('B', [1 - c, 1 - r, -1], [0, 0, -1]);
  }
  // frames are pushed face by face in FACES order, nine each: index = 9 * faceIndex + 3 * r + c.
  const ordered = [];
  for (const face of FACES) for (const fr of frames) if (fr.face === face) ordered.push(fr);
  return ordered;
})();

const key3 = (v) => v.join(',');

/**
 * Builds {perm, faceMap} for a rotation given as a function on [x, y, z].
 * perm[newIndex] = oldIndex, so rotated[i] = original[perm[i]].
 * faceMap[newFace] = oldFace: a move on face `newFace` of the rotated cube is the move on face
 * faceMap[newFace] of the original cube, with the same power.
 */
export function makeRotation(rot) {
  const byFrame = new Map();
  FACELET_FRAME.forEach((fr, i) => byFrame.set(key3(fr.pos) + '|' + key3(fr.normal), i));
  const perm = new Array(54);
  FACELET_FRAME.forEach((fr, i) => {
    const p = rot(fr.pos);
    const n = rot(fr.normal);
    const j = byFrame.get(key3(p) + '|' + key3(n));
    perm[j] = i;
  });
  const faceMap = new Array(6);
  const normalOf = { U: [0, 1, 0], R: [1, 0, 0], F: [0, 0, 1], D: [0, -1, 0], L: [-1, 0, 0], B: [0, 0, -1] };
  const faceOfNormal = new Map(Object.entries(normalOf).map(([k, v]) => [key3(v), k]));
  for (const face of FACES) {
    const image = faceOfNormal.get(key3(rot(normalOf[face])));
    faceMap[FACES.indexOf(image)] = FACES.indexOf(face);
  }
  return { perm, faceMap };
}

/** The three axis choices for the two-phase search: identity, and rotations bringing the F/B and R/L axes vertical. */
export const ROTATIONS = [
  makeRotation(([x, y, z]) => [x, y, z]),
  makeRotation(([x, y, z]) => [x, -z, y]),
  makeRotation(([x, y, z]) => [-y, x, z]),
];

/** The cube seen after rotating `cube` in space by rotation R (an element of ROTATIONS). */
export function rotateCube(cube, R) {
  const s = cube.toFacelets();
  const out = new Array(54);
  for (let i = 0; i < 54; i++) out[i] = s[R.perm[i]];
  // The rotation moved the centres; rename each colour by the face it now sits on, which re-expresses
  // the same state in the standard frame (the conjugation the axis change wants).
  const rename = {};
  for (let i = 0; i < 6; i++) rename[out[9 * i + 4]] = FACES[i];
  for (let i = 0; i < 54; i++) out[i] = rename[out[i]];
  return Cube.fromFacelets(out.join(''));
}

/** Maps moves found on the rotated cube back to moves on the original cube. */
export function unrotateMoves(moves, R) {
  return moves.map((m) => R.faceMap[(m / 3) | 0] * 3 + (m % 3));
}
