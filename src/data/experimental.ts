import { LevelData, PackData } from './campaign';
import { getTutorialText } from './strings';

/** Temporary playtesting flag: show each experimental puzzle's ID & optimal solution in the info box. */
const SHOW_DRAFT_SOLUTIONS = false;

interface DraftLevelSpec {
  id: string;
  opt: number;
  threeStar?: number;
  twoStar?: number;
  numRows: number;
  numCols: number;
  moveFactorySpec: string;
  initial: string[];
  goal: string[];
  tutorialText?: string;
  /** Colour pattern the level varies. Hand-written drafts take it from their id. */
  theme?: string;
  /** Optimal solution path (for verification & local playtest inspection). */
  moves?: string[];
}

/**
 * Pinned intro levels come first. The rest are grouped by pattern: patterns are ordered by
 * their average optimal length, and the levels inside a pattern by their own length.
 */
export function orderDrafts<T extends { id: string; opt: number; theme?: string }>(
  specs: T[],
  pinned: string[],
): T[] {
  const intros = pinned.map((id) => specs.find((s) => s.id === id)!);
  const groups = new Map<string, T[]>();
  for (const s of specs) {
    if (pinned.includes(s.id)) continue;
    const theme = s.theme ?? s.id.replace(/^exp_(heavy|mirror)_/, '');
    groups.set(theme, [...(groups.get(theme) ?? []), s]);
  }
  const mean = (list: T[]) => list.reduce((sum, s) => sum + s.opt, 0) / list.length;
  const ordered = [...groups.entries()]
    .sort(([a, x], [b, y]) => mean(x) - mean(y) || a.localeCompare(b))
    .flatMap(([, list]) => list.sort((a, b) => a.opt - b.opt || a.id.localeCompare(b.id)));
  return [...intros, ...ordered];
}

function buildLevelFromSpec(
  s: DraftLevelSpec,
  displayId: string,
  packTitle: string,
  packSlug: string,
  next: string | null,
): LevelData {
  let tutorialText = s.tutorialText ?? '';
  if (SHOW_DRAFT_SOLUTIONS && s.moves && s.moves.length > 0) {
    const solLine = `[${s.id}]\nOptimal (${s.moves.length}): ${s.moves.join(', ')}`;
    const baseText = tutorialText ? getTutorialText(tutorialText) : '';
    tutorialText = baseText ? `${baseText}\n\n${solLine}` : solLine;
  }
  return {
    id: s.id,
    displayId,
    packTitle,
    packSlug,
    // Draft thresholds based on BFS optimal; revisit after playtesting
    fourStar: s.opt,
    threeStar: s.threeStar ?? s.opt + 2,
    twoStar: s.twoStar ?? s.opt + 5,
    next,
    numRows: s.numRows,
    numCols: s.numCols,
    moveFactorySpec: s.moveFactorySpec,
    initial: s.initial,
    goal: s.goal,
    tutorialText,
  };
}

function buildExperimentalPack(
  slug: string,
  title: string,
  prefix: string,
  specs: DraftLevelSpec[],
  startNumber = 1,
): { pack: PackData; levels: Record<string, LevelData> } {
  const levels: Record<string, LevelData> = {};
  const levelIds = specs.map((s) => s.id);

  for (let i = 0; i < specs.length; i++) {
    const s = specs[i];
    levels[s.id] = buildLevelFromSpec(
      s,
      `${prefix}${startNumber + i}`,
      title,
      slug,
      i + 1 < specs.length ? specs[i + 1].id : null,
    );
  }

  return {
    pack: { slug, title, levelIds },
    levels,
  };
}

// --- Heavy (Beginner): H1–H10 ---
const HEAVY_BEGINNER_SPECS: DraftLevelSpec[] = [
  {
    id: 'exp_heavy_1',
    opt: 4, // 3-blue horizontal line intro on clean red bg (Basic opt: 1!)
    numRows: 3,
    numCols: 3,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: ['0', '0', '0', 'W 2', 'W 2', '2', '0', '0', '0'],
    goal: ['0', '0', '0', '2', 'W 2', 'W 2', '0', '0', '0'],
    tutorialText: 'heavy_overview_helptext',
    moves: ['C0', 'R2', 'R1', "C1'"],
  },
  {
    id: 'exp_heavy_2',
    opt: 5, // Symmetric stripe start -> corner-weight finish
    numRows: 3,
    numCols: 3,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: ['W 3', 'W 3', '0', '2', '2', '0', '2', '2', '0'],
    goal: ['W 3', '2', '2', '0', '0', '0', '2', '2', 'W 3'],
    tutorialText: 'heavy_parking_helptext',
    moves: ['C1', 'R1', "R2'", 'C2', "C1'"],
  },
  {
    id: 'exp_heavy_plus',
    theme: 'plus',
    opt: 4,
    numRows: 3,
    numCols: 3,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: ['W 3', '2', '3', '2', '2', '2', '3', '2', 'W 3'],
    goal: ['W 3', 'W 3', '2', '3', '3', '2', '2', '2', '2'],
    moves: ['R2', "C1'", 'R0', 'C0'],
  },
  {
    id: 'exp_heavy_stack_up',
    theme: 'stack_up',
    opt: 6,
    numRows: 4,
    numCols: 2,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: ['0', '1', '2', '3', 'W 4', 'W 4', '4', '4'],
    goal: ['0', 'W 4', '1', '4', '2', '4', '3', 'W 4'],
    moves: ['R0', 'C0', 'R0', "C1'", "C1'", "R3'"],
  },
  {
    id: 'exp_heavy_diag_a',
    theme: 'diag',
    opt: 6,
    numRows: 3,
    numCols: 3,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: ['W 0', '2', '3', '1', 'W 1', '1', '1', '1', 'W 1'],
    goal: ['W 1', '1', '3', '1', 'W 0', '1', '2', '1', 'W 1'],
    moves: ["R1'", "C1'", 'R0', 'C1', "R0'", "C0'"],
  },
  {
    id: 'exp_heavy_rotate_center_a',
    theme: 'rotate_center',
    opt: 6,
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: ['W 3', '3', '3', '3', '3', '1', 'W 2', '3', '3', 'W 2', '1', '3', '3', '3', '3', 'W 3'],
    goal: ['3', '3', '3', 'W 3', '3', 'W 2', '1', '3', '3', '1', 'W 2', '3', 'W 3', '3', '3', '3'],
    moves: ['R1', 'R3', 'C3', "R0'", "C1'", "R2'"],
  },
  {
    id: 'exp_heavy_ring_a',
    theme: 'ring',
    opt: 6,
    numRows: 4,
    numCols: 3,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: ['1', 'W 1', '1', '1', '3', '1', '1', 'W 1', '1', '3', '3', '3'],
    goal: ['1', '1', '3', '1', 'W 1', '3', '1', '1', '3', '1', 'W 1', '3'],
    moves: ['R0', "C1'", 'R2', "C2'", 'R0', "R3'"],
  },
  {
    id: 'exp_heavy_flag_a',
    theme: 'flag',
    opt: 6,
    numRows: 3,
    numCols: 3,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: ['W 0', 'W 1', 'W 2', '3', '0', '1', '2', '3', '0'],
    goal: ['0', '0', 'W 0', '1', 'W 2', '3', 'W 1', '2', '3'],
    moves: ['C2', "R2'", "C1'", "R0'", "R1'", "R2'"],
  },
  {
    id: 'exp_heavy_tower_a',
    theme: 'tower',
    opt: 6,
    numRows: 4,
    numCols: 3,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: ['0', '0', '0', '0', 'W 0', '0', '0', '0', '0', '1', 'W 2', '3'],
    goal: ['0', 'W 0', '0', '0', '1', '0', '0', 'W 2', '0', '0', '3', '0'],
    moves: ["R1'", "C0'", 'R2', "C1'", 'R0', "R3'"],
  },
  {
    id: 'exp_heavy_icy_river',
    theme: 'icy_river',
    opt: 6, // Beginner finale
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: [
      'W 1', '0', '0', '0',
      '0', 'W 2', '0', '0',
      '0', '0', '1', '0',
      '0', '0', '0', 'W 2',
    ],
    goal: [
      'W 2', '0', '0', '0',
      '0', 'W 1', '0', '0',
      '0', '0', 'W 2', '0',
      '0', '0', '0', '1',
    ],
    moves: ['C1', 'R2', 'C3', 'C0', 'R1', 'R0'],
  },
];

// --- Heavy (Intermediate): H11–H23 ---
const HEAVY_INTERMEDIATE_SPECS: DraftLevelSpec[] = [
  {
    id: 'exp_heavy_aligned_2x3',
    theme: 'detour',
    opt: 8, // 2x3 aligned columns with 3 top weights (Basic opt: 2!)
    numRows: 2,
    numCols: 3,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: ['W 3', 'W 0', 'W 2', '3', '0', '2'],
    goal: ['W 0', 'W 2', 'W 3', '0', '2', '3'],
    moves: ['C2', "R1'", 'C0', "R0'", 'C1', "R1'", 'C2', 'R1'],
  },
  {
    id: 'exp_heavy_rotate_180_b',
    theme: 'rotate_180',
    opt: 8,
    numRows: 3,
    numCols: 3,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: ['3', 'W 3', '0', 'W 3', '3', 'W 1', '0', 'W 1', '2'],
    goal: ['2', 'W 1', '0', 'W 1', '3', 'W 3', '0', 'W 3', '3'],
    moves: ["R2'", "C1'", "R0'", "C2'", "R0'", "C2'", "R1'", "C0'"],
  },
  {
    id: 'exp_heavy_big_plus_b',
    theme: 'big_plus',
    opt: 8,
    numRows: 5,
    numCols: 3,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: ['1', '1', 'W 1', '1', '3', '1', '3', 'W 3', '3', '1', '3', '1', 'W 1', '1', '1'],
    goal: ['1', '1', '3', '1', '3', '1', 'W 3', 'W 1', 'W 1', '1', '3', '1', '1', '1', '3'],
    moves: ['C2', 'R4', "R2'", "C1'", 'C2', 'R0', "C1'", "R3'"],
  },
  {
    id: 'exp_heavy_tower_b',
    theme: 'tower',
    opt: 8,
    numRows: 4,
    numCols: 3,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: ['0', 'W 0', '0', '0', 'W 0', '0', '0', 'W 0', '0', '1', 'W 2', '3'],
    goal: ['0', 'W 0', '0', '0', '1', '0', '0', 'W 2', '0', 'W 0', '3', 'W 0'],
    moves: ["R1'", "C0'", 'R2', "C0'", 'C2', "R0'", "C1'", 'R0'],
  },
  {
    id: 'exp_heavy_join_edges_a',
    theme: 'join_edges',
    opt: 8,
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: ['W 2', '2', '2', '1', '2', '2', 'W 2', '1', '2', 'W 2', '2', '1', '1', '1', '1', 'W 0'],
    goal: ['1', '1', '1', '2', '1', '1', '2', 'W 2', '1', '2', 'W 2', '2', '2', 'W 2', '2', 'W 0'],
    moves: ['R0', 'C0', 'R1', 'C2', 'R2', 'R2', "C1'", "R2'"],
  },
  {
    id: 'exp_heavy_bicolor_31_a',
    theme: 'bicolor_31',
    opt: 8,
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: ['W 1', '3', '3', '3', '3', '1', 'W 3', '1', '1', 'W 1', '3', '1', '3', '1', '1', 'W 3'],
    goal: ['3', '3', 'W 3', '3', '3', '3', 'W 3', '3', '1', '1', 'W 1', '1', '1', '1', 'W 1', '1'],
    moves: ['R2', 'C3', "C0'", 'R3', "R0'", 'C0', 'R3', 'C1'],
  },
  {
    id: 'exp_heavy_swap_stairs_a',
    theme: 'swap_stairs',
    opt: 8,
    numRows: 4,
    numCols: 3,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: ['1', 'W 1', '1', '1', '1', '2', '1', '2', '2', '2', 'W 2', '2'],
    goal: ['2', '2', '2', '2', 'W 2', '1', '2', 'W 1', '1', '1', '1', '1'],
    moves: ["R0'", 'C0', "C1'", "C1'", 'R3', 'C0', 'R2', "C2'"],
  },
  {
    id: 'exp_heavy_not_equals_a',
    theme: 'not_equals',
    opt: 8,
    numRows: 5,
    numCols: 3,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: ['1', 'W 2', '1', '2', 'W 2', '2', '1', 'W 2', '1', '2', 'W 2', '2', '1', 'W 2', '1'],
    goal: ['2', 'W 2', '2', '1', '1', '1', 'W 2', 'W 2', 'W 2', '1', '1', '1', '2', 'W 2', '2'],
    moves: ['C0', 'R3', "C2'", "R1'", 'C0', "C2'", "R3'", 'C2'],
  },
  {
    id: 'exp_heavy_ring',
    theme: 'ring',
    opt: 9,
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: [
      '0', '0', '0', '0',
      '0', 'W 1', '1', '0',
      '0', 'W 1', 'W 1', '0',
      '0', '0', '0', '0',
    ],
    goal: [
      'W 1', '0', '0', '1',
      '0', '0', '0', '0',
      '0', '0', '0', '0',
      'W 1', '0', '0', 'W 1',
    ],
    moves: ['R1', 'R1', "C0'", 'R1', "C0'", 'C1', "R3'", 'R2', 'C3'],
  },
  {
    id: 'exp_heavy_quad_horizontal_stripe_b',
    theme: 'quad_horizontal_stripe',
    opt: 9,
    numRows: 4,
    numCols: 3,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: ['0', 'W 0', '0', '0', 'W 0', '0', '1', 'W 1', '1', '1', 'W 1', '1'],
    goal: ['0', 'W 0', '0', '1', 'W 1', '1', '0', 'W 0', '0', '1', 'W 1', '1'],
    moves: ['C0', 'C2', 'R1', "R2'", 'C2', "C0'", 'R1', "R2'", 'C2'],
  },
  {
    id: 'exp_heavy_keyhole_3x3_mid',
    theme: 'keyhole',
    opt: 9, // 3x3 4W chain-unlockable keyhole swapping locked inner weights W0 <-> W3
    numRows: 3,
    numCols: 3,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: ['W 2', 'W 0', '2', '2', '2', '2', '2', 'W 3', 'W 2'],
    goal: ['W 2', 'W 3', '2', '2', '2', '2', '2', 'W 0', 'W 2'],
    moves: ['C0', 'R0', 'C1', 'R2', "C2'", "R1'", 'C0', "R2'", 'C2'],
  },
  {
    id: 'exp_heavy_ring_c_corner',
    theme: 'ring',
    opt: 10,
    numRows: 4,
    numCols: 3,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: ['1', 'W 1', '1', '1', 'W 3', '1', '1', 'W 1', '1', '3', 'W 3', '3'],
    goal: ['1', '1', 'W 3', 'W 1', '1', '3', '1', '1', 'W 3', 'W 1', '1', '3'],
    moves: ['R1', "R0'", 'C2', 'R3', "C0'", "C1'", 'R2', "R1'", 'C2', "R2'"],
  },
  {
    id: 'exp_heavy_swap_stairs_b',
    theme: 'swap_stairs',
    opt: 10,
    numRows: 4,
    numCols: 3,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: ['1', 'W 1', '1', '1', 'W 1', '2', '1', 'W 2', '2', '2', 'W 2', '2'],
    goal: ['W 2', 'W 2', '2', '2', '2', '1', '2', '1', '1', '1', 'W 1', 'W 1'],
    moves: ['R1', "R2'", "C2'", "C2'", "C0'", 'R0', 'C1', "R3'", "C0'", "C2'"],
  },
];

// --- Heavy (Advanced): H24–H35 ---
const HEAVY_ADVANCED_SPECS: DraftLevelSpec[] = [
  {
    id: 'exp_heavy_plus_sym_4w',
    theme: 'plus',
    opt: 9, // Very hard 4W diagonally symmetric start & goal
    numRows: 3,
    numCols: 3,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: ['W 3', 'W 2', '3', 'W 2', '2', '2', '3', '2', 'W 3'],
    goal: ['W 3', '3', 'W 2', '3', 'W 3', '2', 'W 2', '2', '2'],
    moves: ['R1', "R2'", 'C0', "R2'", 'R0', 'C1', 'R1', 'C0', "R2'"],
  },
  {
    id: 'exp_heavy_triple_stripe_c',
    theme: 'triple_stripe',
    opt: 10, // Very hard 5W 3x3 showcase
    numRows: 3,
    numCols: 3,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: ['1', 'W 1', '1', 'W 2', 'W 2', 'W 2', '3', 'W 3', '3'],
    goal: ['1', 'W 2', '3', 'W 1', 'W 2', 'W 3', '1', 'W 2', '3'],
    moves: ['R2', 'C0', "R0'", "C1'", "R1'", 'C2', "R2'", 'C0', "R2'", 'C2'],
  },
  {
    id: 'exp_heavy_keyhole_3x3_rows',
    theme: 'keyhole',
    opt: 10, // Classic 3x3 swap_rows with 4W chain-unlockable keyhole
    numRows: 3,
    numCols: 3,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: ['W 0', 'W 0', '0', '2', '2', '2', '3', 'W 3', 'W 3'],
    goal: ['W 3', 'W 3', '3', '2', '2', '2', '0', 'W 0', 'W 0'],
    moves: ['C2', 'R2', 'R1', 'C0', 'R2', "C1'", "R0'", "R1'", 'C0', 'C2'],
  },
  {
    id: 'exp_heavy_bicolor_31_c',
    theme: 'bicolor_31',
    opt: 10,
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: ['W 1', '3', '3', '3', '3', '1', 'W 3', '1', '1', 'W 1', '3', '1', '3', '1', '1', 'W 3'],
    goal: ['3', 'W 3', '3', '3', 'W 3', '3', '3', '3', '1', '1', '1', 'W 1', '1', '1', 'W 1', '1'],
    moves: ['R2', 'C3', "R1'", "C0'", 'R0', 'R2', 'R3', 'C0', 'R3', "C1'"],
  },
  {
    id: 'exp_heavy_quad_stripe',
    theme: 'quad_stripe',
    opt: 10, // 4x4 5W quad_stripe (red W0 row + W2)
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: [
      'W 0', 'W 0', 'W 0', 'W 0',
      '1', '1', '1', '1',
      '2', 'W 2', '2', '2',
      '3', '3', '3', '3',
    ],
    goal: [
      'W 0', '1', '2', '3',
      'W 0', '1', 'W 2', '3',
      'W 0', '1', '2', '3',
      'W 0', '1', '2', '3',
    ],
    moves: ["C2'", 'R2', 'C0', "C3'", "R0'", "C3'", "R3'", "C2'", "R3'", 'R2'],
  },
  {
    id: 'exp_heavy_keep_bottom_6w',
    theme: 'keep_bottom_stripe',
    opt: 11, // Upgraded H24: ALL 3 greens heavy + main diagonal W0,W1,W2 (Basic opt: 8!)
    numRows: 4,
    numCols: 3,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: ['W 0', '0', '0', '1', 'W 1', '1', '2', '2', 'W 2', 'W 3', 'W 3', 'W 3'],
    goal: ['W 0', '1', '2', '0', 'W 1', '2', '0', '1', 'W 2', 'W 3', 'W 3', 'W 3'],
    moves: ["R1'", "R0'", 'C1', 'R2', 'C1', "R2'", 'C1', 'R0', "R1'", 'C1', "R1'"],
  },
  {
    id: 'exp_heavy_tall_bicolor_c',
    theme: 'tall_bicolor',
    opt: 11,
    numRows: 5,
    numCols: 2,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: ['W 0', '0', 'W 2', '2', '2', '2', 'W 0', '0', 'W 0', '2'],
    goal: ['0', '2', 'W 0', '2', 'W 0', 'W 2', 'W 0', '2', '0', '2'],
    moves: ['C1', 'R4', "C1'", "C1'", 'R1', 'R3', 'C0', 'R2', 'R3', 'R4', 'C1'],
  },
  {
    id: 'exp_heavy_make_square_c',
    theme: 'make_square',
    opt: 12, // 2nd 5W 3x3 (swap with HX reserve if you prefer only one 5W 3x3)
    numRows: 3,
    numCols: 3,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: ['3', 'W 0', '3', 'W 1', 'W 3', 'W 1', '3', 'W 0', '3'],
    goal: ['3', 'W 1', 'W 1', 'W 0', '3', '3', 'W 0', '3', 'W 3'],
    moves: ['C0', "R0'", "C2'", 'R1', "C1'", 'R2', "C0'", 'R0', 'C2', "R0'", "R1'", 'C1'],
  },
  {
    id: 'exp_heavy_staircase_sym',
    theme: 'staircase',
    opt: 12,
    numRows: 5,
    numCols: 3,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: ['0', 'W 0', '0', '1', 'W 1', '1', '3', 'W 3', '3', '1', 'W 1', '1', '0', 'W 0', '0'],
    goal: ['0', 'W 0', '0', 'W 0', '0', '3', '0', 'W 3', '1', '3', '1', 'W 1', '1', 'W 1', '1'],
    moves: ['C0', 'R1', "R4'", 'C0', "R4'", "C2'", 'R4', "C2'", "R4'", 'C0', 'C2', 'R3'],
  },
  {
    id: 'exp_heavy_not_equals_spine',
    theme: 'not_equals',
    opt: 13,
    numRows: 5,
    numCols: 3,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: ['1', '2', '1', '2', 'W 2', '2', 'W 1', 'W 2', 'W 1', '2', 'W 2', '2', '1', '2', '1'],
    goal: ['2', 'W 2', '2', '1', 'W 1', '1', '2', 'W 2', '2', '1', 'W 1', '1', '2', 'W 2', '2'],
    moves: ['C0', "R1'", "C2'", 'R0', 'R2', 'C1', 'R3', "C0'", 'R0', "R2'", "C0'", "R1'", "C2'"],
  },
  {
    id: 'exp_heavy_swap_triangles_rot180_b',
    theme: 'swap_triangles',
    opt: 13,
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: [
      'W 0', '3', 'W 3', '3',
      '2', 'W 0', '3', '3',
      '2', '2', 'W 0', '3',
      '2', 'W 2', '2', 'W 0',
    ],
    goal: [
      'W 0', '2', 'W 2', '2',
      '3', 'W 0', '2', '2',
      '3', '3', 'W 0', '2',
      '3', 'W 3', '3', 'W 0',
    ],
    moves: ['R2', "C0'", "R1'", "C2'", "R2'", 'C1', 'R0', 'C1', 'R1', 'C0', "C3'", "R3'", 'C3'],
  },
  {
    id: 'exp_heavy_stratego_b',
    theme: 'stratego',
    opt: 14,
    numRows: 5,
    numCols: 3,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: ['0', '3', '2', '0', 'W 3', '2', 'W 0', 'W 3', 'W 2', '0', 'W 3', '2', '0', '3', '2'],
    goal: ['2', '3', '0', '2', 'W 3', '0', 'W 2', 'W 3', 'W 0', '2', 'W 3', '0', '2', '3', '0'],
    moves: ['R1', "C0'", 'R3', 'C1', 'R0', "C0'", "R0'", 'R2', 'R4', "C1'", "R1'", "R3'", 'C2', 'C2'],
  },
];

// --- Grandmaster: H36 (placed in hybrid_2 between GW4 and L28) ---
const HEAVY_GRANDMASTER_SPEC: DraftLevelSpec = {
  id: 'exp_heavy_quad_stripe_7w_diag',
  theme: 'quad_stripe',
  opt: 18, // 7W Row 0 + main diagonal exact transpose (twin of Mirror Grandmaster M35!)
  threeStar: 35,
  twoStar: 60,
  numRows: 4,
  numCols: 4,
  moveFactorySpec: 'BASIC|BASIC|HEAVY',
  initial: [
    'W 0', 'W 0', 'W 0', 'W 0',
    '1', 'W 1', '1', '1',
    '2', '2', 'W 2', '2',
    '3', '3', '3', 'W 3',
  ],
  goal: [
    'W 0', '1', '2', '3',
    'W 0', 'W 1', '2', '3',
    'W 0', '1', 'W 2', '3',
    'W 0', '1', '2', 'W 3',
  ],
  moves: ["R3'", 'C3', "R2'", 'C0', 'R3', "C2'", 'R2', 'C0', 'R0', 'C1', 'R1', "C1'", "C3'", 'R3', 'R3', "R0'", 'C3', "R0'"],
};

// --- Heavy (Experimental) reserve & comparison pool: HX1–HX12 ---
const HEAVY_EXPERIMENTAL_SPECS: DraftLevelSpec[] = [
  {
    id: 'exp_heavy_1_green_bg',
    opt: 5, // Alt H1: 3-blue horizontal line WITH green accents [0,3,0] (Basic opt: 1!)
    numRows: 3,
    numCols: 3,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: ['0', '3', '0', 'W 2', 'W 2', '2', '0', '3', '0'],
    goal: ['0', '3', '0', '2', 'W 2', 'W 2', '0', '3', '0'],
    tutorialText: 'heavy_overview_helptext',
    moves: ['C0', 'R1', 'C1', 'R2', "C1'"],
  },
  {
    id: 'exp_heavy_aligned_3w',
    theme: 'detour',
    opt: 7, // Old H12: 3x3 version (compare with 2x3 H11)
    numRows: 3,
    numCols: 3,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: ['W 3', 'W 0', 'W 2', '3', '0', '2', '3', '0', '2'],
    goal: ['W 0', 'W 2', 'W 3', '0', '2', '3', '0', '2', '3'],
    moves: ['C2', "C0'", "R0'", "R1'", "R2'", 'C2', "C1'"],
  },
  {
    id: 'exp_heavy_make_columns_sym',
    theme: 'make_columns',
    opt: 9, // Old H23 (maybe)
    numRows: 4,
    numCols: 3,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: ['2', 'W 2', '2', '1', 'W 2', '1', '1', 'W 0', '1', '0', 'W 0', '0'],
    goal: ['2', 'W 0', '1', 'W 2', '0', '1', 'W 2', '0', '1', '2', 'W 0', '1'],
    moves: ["R0'", "C0'", 'R2', "R0'", 'C2', 'C2', "C0'", "R0'", "R1'"],
  },
  {
    id: 'exp_heavy_keep_bottom_sym',
    theme: 'keep_bottom_stripe',
    opt: 9, // Old H24 (compare with all-3-green H29)
    numRows: 4,
    numCols: 3,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: ['0', 'W 0', '0', '1', 'W 1', '1', '2', 'W 2', '2', '3', 'W 3', '3'],
    goal: ['W 0', 'W 1', 'W 2', '0', '1', '2', '0', '1', '2', '3', 'W 3', '3'],
    moves: ['R2', 'C2', "R0'", 'C2', 'R2', "R3'", "C1'", 'R1', 'R3'],
  },
  {
    id: 'exp_heavy_bicolor_31_b',
    theme: 'bicolor_31',
    opt: 9, // Old H25 (extra bicolor_31 variant)
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: ['1', '3', '3', '3', '3', '1', '3', '1', '1', '1', '3', '1', 'W 3', 'W 1', 'W 1', 'W 3'],
    goal: ['3', 'W 3', '3', '3', '3', '3', '3', 'W 3', 'W 1', '1', '1', '1', '1', '1', 'W 1', '1'],
    moves: ["R0'", 'C0', "C1'", "R2'", 'C1', 'C1', 'C3', 'C3', 'R0'],
  },
  {
    id: 'exp_heavy_keyhole_3x3_diag',
    theme: 'keyhole',
    opt: 9, // Old H47 (alt to H21 / old H48)
    numRows: 3,
    numCols: 3,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: ['W 0', 'W 2', '2', '2', '2', '2', '2', 'W 2', 'W 3'],
    goal: ['W 3', 'W 2', '2', '2', '2', '2', '2', 'W 2', 'W 0'],
    moves: ["C0'", "R0'", 'C1', "C2'", 'R1', "R2'", "C1'", 'R0', "C0'"],
  },
  {
    id: 'exp_heavy_solo_cell_c',
    theme: 'solo_cell',
    opt: 10, // Old H29 (extra 5W 3x3)
    numRows: 3,
    numCols: 3,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: ['1', '1', 'W 2', 'W 2', 'W 2', 'W 2', '1', '1', 'W 3'],
    goal: ['W 3', '1', '1', 'W 2', 'W 2', 'W 2', 'W 2', '1', '1'],
    moves: ['R2', 'C1', "R0'", "C2'", 'R1', 'C0', "R1'", "R2'", 'C1', 'C2'],
  },
  {
    id: 'exp_heavy_not_equals_cross',
    theme: 'not_equals',
    opt: 12, // Old H38 (alt to H33 / old H39)
    numRows: 5,
    numCols: 3,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: ['1', '2', '1', '2', 'W 2', '2', 'W 1', 'W 2', 'W 1', '2', 'W 2', '2', '1', '2', '1'],
    goal: ['2', '2', '2', '1', 'W 1', '1', 'W 2', 'W 2', 'W 2', '1', 'W 1', '1', '2', '2', '2'],
    moves: ['C0', "R0'", 'C0', "C2'", 'R3', 'R2', "C0'", 'R2', 'C1', "R1'", "C2'", 'R3'],
  },
  {
    id: 'exp_heavy_staircase_a',
    theme: 'staircase',
    opt: 13, // Old H41 (alt to H32 / old H40)
    numRows: 5,
    numCols: 3,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: ['0', 'W 0', '0', '1', 'W 1', '1', '3', 'W 3', '3', '1', 'W 1', '1', '0', 'W 0', '0'],
    goal: ['0', 'W 0', '0', '0', '0', '3', 'W 0', '3', '1', 'W 3', 'W 1', '1', 'W 1', '1', '1'],
    moves: ['R4', "R2'", 'C0', "R2'", "C2'", "C2'", 'R1', 'R2', "C2'", "C2'", 'R4', "R1'", 'C2'],
  },
  {
    id: 'exp_heavy_swap_triangles_rot180_a',
    theme: 'swap_triangles',
    opt: 14, // Old H43 (alt to H34 / old H42)
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: [
      '0', 'W 3', '3', '3',
      '2', '0', 'W 3', '3',
      '2', 'W 2', '0', '3',
      '2', '2', 'W 2', '0',
    ],
    goal: [
      '0', 'W 2', '2', '2',
      '3', '0', 'W 2', '2',
      '3', 'W 3', '0', '2',
      '3', '3', 'W 3', '0',
    ],
    moves: ['R3', "R0'", "R0'", 'C2', 'C0', "R3'", "C1'", "R2'", 'C0', 'C2', 'R1', "C3'", "R0'", "R3'"],
  },
  {
    id: 'exp_heavy_quad_stripe_7w_lframe',
    theme: 'quad_stripe',
    opt: 20, // Grandmaster Option B: 7W Top Row + Left Col L-Frame exact transpose
    threeStar: 35,
    twoStar: 60,
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: [
      'W 0', 'W 0', 'W 0', 'W 0',
      'W 1', '1', '1', '1',
      'W 2', '2', '2', '2',
      'W 3', '3', '3', '3',
    ],
    goal: [
      'W 0', 'W 1', 'W 2', 'W 3',
      'W 0', '1', '2', '3',
      'W 0', '1', '2', '3',
      'W 0', '1', '2', '3',
    ],
    moves: ["C3'", "R2'", "R2'", "C3'", "R3'", "C1'", 'R1', "C0'", "R0'", 'C0', 'C2', "R2'", 'C0', "R0'", 'C3', 'R2', 'R2', 'C2', "R3'", "C1'"],
  },
  {
    id: 'exp_heavy_quad_stripe_7w_anti',
    theme: 'quad_stripe',
    opt: 20, // Grandmaster Option C: 7W Row 0 + 3x3 anti-diagonal exact transpose
    threeStar: 35,
    twoStar: 60,
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: [
      'W 0', 'W 0', 'W 0', 'W 0',
      '1', '1', '1', 'W 1',
      '2', '2', 'W 2', '2',
      '3', 'W 3', '3', '3',
    ],
    goal: [
      'W 0', '1', '2', '3',
      'W 0', '1', '2', 'W 3',
      'W 0', '1', 'W 2', '3',
      'W 0', 'W 1', '2', '3',
    ],
    moves: ["R3'", "R3'", "C1'", "R2'", "R1'", "C0'", "R1'", 'C2', 'R2', "R0'", "C3'", 'R0', "C0'", "R3'", "C1'", 'R1', "C1'", 'R0', 'R1', "C3'"],
  },
];

// --- Mirror (Beginner): M1–M9 ---
const MIRROR_BEGINNER_SPECS: DraftLevelSpec[] = [
  {
    id: 'exp_mirror_1',
    opt: 4, // Intro
    numRows: 3,
    numCols: 3,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: ['2', '0', 'M 0', '0', '2', '2', '3', '3', '3'],
    goal: ['M 0', '0', '0', '2', '2', '2', '3', '3', '3'],
    tutorialText: 'mirror_overview_helptext',
    moves: ['R0', 'C2', "R1'", "C2'"],
  },
  {
    id: 'exp_mirror_checker4_quad',
    theme: 'checkerboard',
    opt: 4, // 4x4 checkerboard -> four 2x2 quadrants (4/4 Mirror moves)
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: [
      'M 0', '2', '0', 'M 2',
      '2', '0', '2', '0',
      '0', '2', '0', '2',
      'M 2', '0', '2', 'M 0',
    ],
    goal: [
      'M 0', '0', '2', 'M 2',
      '0', '0', '2', '2',
      '2', '2', '0', '0',
      'M 2', '2', '0', 'M 0',
    ],
    moves: ['R0', 'R3', 'C0', 'C3'],
  },
  {
    id: 'exp_mirror_big_corners_outer',
    theme: 'big_corners',
    opt: 4, // 5x5 showcase: 4 outer-edge flips teleport all 4 corner L-blocks (4/4 Mirror)
    numRows: 5,
    numCols: 5,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: [
      'M 2', '2', '0', '1', 'M 1',
      '2', '0', '0', '0', '1',
      '0', '0', '0', '0', '0',
      '1', '0', '0', '0', '2',
      'M 1', '1', '0', '2', 'M 2',
    ],
    goal: [
      'M 1', '1', '0', '2', 'M 2',
      '1', '0', '0', '0', '2',
      '0', '0', '0', '0', '0',
      '2', '0', '0', '0', '1',
      'M 2', '2', '0', '1', 'M 1',
    ],
    moves: ['R0', 'C0', 'C4', 'R4'],
  },
  {
    id: 'exp_mirror_flip_5',
    theme: 'flip_5',
    opt: 5,
    numRows: 5,
    numCols: 2,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: ['3', 'M 2', '9', '2', '15', '2', '21', '2', '27', '2'],
    goal: ['27', 'M 2', '21', '2', '15', '2', '9', '2', '3', '2'],
    moves: ['R0', 'C0', 'R4', 'C1', "R4'"],
  },
  {
    id: 'exp_mirror_center_lock',
    theme: 'center_lock',
    opt: 5, // Recolored to red/blue/green
    numRows: 3,
    numCols: 3,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: ['3', '2', 'M 0', '3', 'M 2', '0', '3', '2', '0'],
    goal: ['M 0', '2', '3', '0', 'M 2', '3', '0', '2', '3'],
    tutorialText: 'mirror_reposition_helptext',
    moves: ['R1', 'C0', 'R0', "C2'", 'R1'],
  },
  {
    id: 'exp_mirror_swap_stairs_a',
    theme: 'swap_stairs',
    opt: 5,
    numRows: 4,
    numCols: 3,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: ['1', '1', '1', '1', 'M 1', '2', '1', 'M 2', '2', '2', '2', '2'],
    goal: ['2', '2', '2', '2', 'M 2', '1', '2', 'M 1', '1', '1', '1', '1'],
    moves: ['C1', 'R2', 'R1', 'C2', "C0'"],
  },
  {
    id: 'exp_mirror_icy_river_a',
    theme: 'icy_river',
    opt: 6,
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: ['1', 'M 0', '0', '0', 'M 0', '2', '0', '0', '0', '0', '1', 'M 0', '0', '0', 'M 0', '2'],
    goal: ['2', 'M 0', '0', '0', 'M 0', '1', '0', '0', '0', '0', '2', 'M 0', '0', '0', 'M 0', '1'],
    moves: ['R3', 'R2', 'C1', 'C0', 'R2', 'R3'],
  },
  {
    id: 'exp_mirror_tri_180_3x3',
    theme: 'swap_triangles',
    opt: 5, // Late Beginner: 3x3 diagonal triangles rot180 across 3M anti-diagonal
    numRows: 3,
    numCols: 3,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: ['0', '0', 'M 1', '0', 'M 2', '3', 'M 1', '3', '3'],
    goal: ['3', '3', 'M 1', '3', 'M 2', '0', 'M 1', '0', '0'],
    moves: ['R2', 'R1', 'C1', "C0'", 'R2'],
  },
  {
    id: 'exp_mirror_plus_a',
    theme: 'plus',
    opt: 6, // Beginner finale: easy at +1, requires a spark of inspiration for optimal
    numRows: 3,
    numCols: 3,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: ['3', '2', '3', '2', '2', '2', '3', '2', 'M 3'],
    goal: ['M 3', '3', '2', '3', '3', '2', '2', '2', '2'],
    moves: ["R0'", 'C1', "R0'", 'C2', "C0'", 'R0'],
  },
];

// --- Mirror (Intermediate): M10–M23 ---
const MIRROR_INTERMEDIATE_SPECS: DraftLevelSpec[] = [
  {
    id: 'exp_mirror_tall_bicolor_b',
    theme: 'tall_bicolor',
    opt: 7, // Surprisingly easy opener for Intermediate
    numRows: 5,
    numCols: 2,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: ['0', '0', '2', '2', '2', '2', '0', '0', 'M 0', 'M 2'],
    goal: ['0', '2', '0', '2', '0', '2', '0', '2', 'M 0', 'M 2'],
    moves: ['C1', 'R4', "C0'", 'R1', 'R0', 'C0', 'R4'],
  },
  {
    id: 'exp_mirror_quad_horizontal_stripe_a',
    theme: 'quad_horizontal_stripe',
    opt: 6,
    numRows: 4,
    numCols: 3,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: ['0', '0', '0', '0', 'M 0', '0', '1', 'M 1', '1', '1', '1', '1'],
    goal: ['0', '0', '0', '1', 'M 1', '1', '0', 'M 0', '0', '1', '1', '1'],
    moves: ['C1', 'R3', "C2'", 'R3', "R0'", 'C0'],
  },
  {
    id: 'exp_mirror_peas_sym',
    theme: 'peas_in_a_pod',
    opt: 6,
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: [
      'M 2', '2', '2', 'M 2',
      '0', 'M 0', 'M 0', '0',
      '0', '1', '3', '0',
      '0', '0', '0', '0',
    ],
    goal: [
      'M 2', '2', '2', 'M 2',
      '0', 'M 0', 'M 0', '0',
      '0', '3', '1', '0',
      '0', '0', '0', '0',
    ],
    moves: ['C2', 'R2', "R3'", 'R1', 'R0', 'C1'],
  },
  {
    id: 'exp_mirror_join_edges_diag_fixed',
    theme: 'join_edges',
    opt: 7, // Diagonally symmetric fixed M0 at (3,3) + M2 at (1,2),(2,1)
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: [
      '2', '2', '2', '1',
      '2', '2', 'M 2', '1',
      '2', 'M 2', '2', '1',
      '1', '1', '1', 'M 0',
    ],
    goal: [
      '1', '1', '1', '2',
      '1', '1', 'M 2', '2',
      '1', 'M 2', '2', '2',
      '2', '2', '2', 'M 0',
    ],
    moves: ['R0', 'R1', 'R2', 'C2', 'R2', 'C1', 'C0'],
  },
  {
    id: 'exp_mirror_rotate_center_c',
    theme: 'rotate_center',
    opt: 7,
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: ['3', '3', '3', 'M 3', 'M 3', '1', '2', '3', '3', '2', '1', '3', '3', '3', 'M 3', '3'],
    goal: ['3', 'M 3', '3', '3', '3', '2', '1', '3', '3', '1', '2', 'M 3', 'M 3', '3', '3', '3'],
    moves: ['R2', 'R1', 'C3', 'C1', 'R3', "R1'", 'C1'],
  },
  {
    id: 'exp_mirror_make_columns_b',
    theme: 'make_columns',
    opt: 7,
    numRows: 4,
    numCols: 3,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: ['M 2', '2', 'M 2', '1', '2', '1', '1', '0', '1', '0', '0', '0'],
    goal: ['M 2', '0', '1', '2', '0', '1', '2', '0', '1', 'M 2', '0', '1'],
    moves: ['C1', 'C0', 'R0', "C2'", "C2'", "R1'", "R2'"],
  },
  {
    id: 'exp_mirror_triple_stripe_transpose',
    theme: 'triple_stripe',
    opt: 7, // Exact diagonal transpose of start
    numRows: 3,
    numCols: 3,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: ['1', '1', 'M 1', '2', '2', '2', 'M 3', '3', '3'],
    goal: ['1', '2', 'M 3', '1', '2', '3', 'M 1', '2', '3'],
    moves: ['R0', 'C0', 'R0', 'C1', 'R1', 'C1', 'R1'],
  },
  {
    id: 'exp_mirror_rotate_180_c',
    theme: 'rotate_180',
    opt: 7,
    numRows: 3,
    numCols: 3,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: ['M 3', '3', '0', '3', 'M 3', '1', '0', '1', '2'],
    goal: ['2', '1', '0', '1', 'M 3', '3', '0', '3', 'M 3'],
    moves: ['R1', 'C2', "R2'", 'C0', 'R0', 'C2', 'R2'],
  },
  {
    id: 'exp_mirror_swap_triangles',
    theme: 'swap_triangles',
    opt: 7,
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: [
      'M 0', '3', '3', '3',
      '2', 'M 0', '3', '3',
      '2', '2', 'M 0', '3',
      '2', '2', '2', 'M 0',
    ],
    goal: [
      'M 0', '2', '2', '2',
      '3', 'M 0', '2', '2',
      '3', '3', 'M 0', '2',
      '3', '3', '3', 'M 0',
    ],
    moves: ['R0', 'R1', 'R2', 'C0', 'C2', 'C1', 'R0'],
  },
  {
    id: 'exp_mirror_color_stairs',
    theme: 'color_stairs',
    opt: 6, // Deceptively hard!
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: [
      'M 0', '1', '2', '3',
      '0', 'M 1', '2', '3',
      '0', '1', 'M 2', '3',
      '3', '2', '1', '0',
    ],
    goal: [
      'M 0', '1', '2', '3',
      '0', 'M 1', '2', '3',
      '0', '1', 'M 2', '3',
      '0', '1', '2', '3',
    ],
    moves: ['C0', 'C2', "R0'", 'C2', 'C0', 'R3'],
  },
  {
    id: 'exp_mirror_stack_up',
    theme: 'stack_up',
    opt: 6, // Quite hard!
    numRows: 4,
    numCols: 2,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: ['18', '12', '6', '0', 'M 2', '2', '2', 'M 2'],
    goal: ['0', 'M 2', '6', 'M 2', '12', '2', '18', '2'],
    moves: ['R0', 'R3', 'C0', 'R1', 'R0', "C0'"],
  },
  {
    id: 'exp_mirror_bicolor_31_a',
    theme: 'bicolor_31',
    opt: 6, // Quite hard!
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: ['M 1', '3', '3', '3', '3', '1', '3', '1', '1', '1', '3', '1', '3', '1', '1', 'M 3'],
    goal: ['3', '3', '3', 'M 3', '3', '3', '3', '3', '1', '1', '1', '1', 'M 1', '1', '1', '1'],
    moves: ['R2', 'R0', 'C3', "R1'", 'C0', 'R3'],
  },
  {
    id: 'exp_mirror_dominoes_sym',
    theme: 'dominoes',
    opt: 8,
    numRows: 5,
    numCols: 2,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: ['0', '0', '1', '1', '2', '2', '1', '1', 'M 0', 'M 0'],
    goal: ['M 0', 'M 0', '0', '2', '0', '1', '2', '1', '1', '1'],
    moves: ['C0', 'R0', 'C0', 'R2', 'R3', 'C0', 'R0', 'C1'],
  },
  {
    id: 'exp_mirror_keep_bottom_stripe',
    theme: 'keep_bottom_stripe',
    opt: 8,
    numRows: 4,
    numCols: 3,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: ['0', '0', '0', '1', '1', '1', '2', '2', '2', 'M 3', 'M 3', 'M 3'],
    goal: ['0', '1', '2', '0', '1', '2', '0', '1', '2', 'M 3', 'M 3', 'M 3'],
    moves: ['C2', "R2'", 'R3', 'C0', 'C0', 'R3', 'C2', "R0'"],
  },
];

// --- Mirror (Advanced): M24–M34 ---
const MIRROR_ADVANCED_SPECS: DraftLevelSpec[] = [
  {
    id: 'exp_mirror_enc_tri_turntable',
    theme: 'enclosed_triple_stripe',
    opt: 7, // Deceptively hard 5x5 fixed-turntable showcase
    numRows: 5,
    numCols: 5,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: [
      '0', '0', '0', '0', '0',
      '0', '1', '1', '2', '0',
      '0', '1', 'M 2', '3', '0',
      '0', '2', '3', '3', '0',
      '0', '0', '0', '0', '0',
    ],
    goal: [
      '0', '0', '0', '0', '0',
      '0', '3', '3', '2', '0',
      '0', '3', 'M 2', '1', '0',
      '0', '2', '1', '1', '0',
      '0', '0', '0', '0', '0',
    ],
    moves: ["R3'", 'C2', 'R1', 'R2', 'R3', 'C2', "R1'"],
  },
  {
    id: 'exp_mirror_big_corners_inner',
    theme: 'big_corners',
    opt: 8, // Quite hard 5x5 callback to Beginner M3
    numRows: 5,
    numCols: 5,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: [
      '2', '2', '0', '1', '1',
      '2', 'M 0', '0', 'M 0', '1',
      '0', '0', '0', '0', '0',
      '1', 'M 0', '0', 'M 0', '2',
      '1', '1', '0', '2', '2',
    ],
    goal: [
      '1', '1', '0', '2', '2',
      '1', 'M 0', '0', 'M 0', '2',
      '0', '0', '0', '0', '0',
      '2', 'M 0', '0', 'M 0', '1',
      '2', '2', '0', '1', '1',
    ],
    moves: ['R4', "R0'", 'C1', 'R3', 'R1', 'C3', 'R4', "R0'"],
  },
  {
    id: 'exp_mirror_tower_c',
    theme: 'tower',
    opt: 9,
    numRows: 4,
    numCols: 3,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: ['M 0', 'M 0', 'M 0', '0', '0', '0', '0', '0', '0', '1', '2', '3'],
    goal: ['M 0', 'M 0', 'M 0', '0', '1', '0', '0', '2', '0', '0', '3', '0'],
    moves: ["R3'", 'C0', 'R3', "C0'", "C0'", 'R0', 'R1', 'R2', 'C2'],
  },
  {
    id: 'exp_mirror_inverse_hot_dog_zigzag',
    theme: 'inverse_hot_dog',
    opt: 9,
    numRows: 4,
    numCols: 3,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: ['M 0', '1', '0', '0', '7', 'M 0', 'M 0', '13', '0', '0', '19', 'M 0'],
    goal: ['M 0', '19', '0', '0', '13', 'M 0', 'M 0', '7', '0', '0', '1', 'M 0'],
    moves: ['C0', 'R0', 'R2', 'C0', 'C1', 'C2', "R3'", "R1'", 'C2'],
  },
  {
    id: 'exp_mirror_icy_river_c',
    theme: 'icy_river',
    opt: 10,
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: ['1', 'M 0', '0', '0', '0', '2', 'M 0', '0', '0', '0', '1', 'M 0', 'M 0', '0', '0', '2'],
    goal: ['2', 'M 0', '0', '0', '0', '1', 'M 0', '0', '0', '0', '2', 'M 0', 'M 0', '0', '0', '1'],
    moves: ['C2', 'R3', 'C1', 'R2', "R0'", 'C0', 'C1', 'R1', 'R3', 'C3'],
  },
  {
    id: 'exp_mirror_stratego_c',
    theme: 'stratego',
    opt: 10,
    numRows: 5,
    numCols: 3,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: ['0', '3', '2', '0', '3', '2', '0', '3', '2', '0', '3', '2', 'M 0', '3', 'M 2'],
    goal: ['2', '3', '0', '2', '3', '0', '2', '3', '0', '2', '3', '0', 'M 2', '3', 'M 0'],
    moves: ["R1'", 'C1', 'C2', 'R1', 'R0', 'R4', "R2'", 'C0', "C1'", "R1'"],
  },
  {
    id: 'exp_mirror_triple_stripe',
    theme: 'triple_stripe',
    opt: 10,
    numRows: 3,
    numCols: 3,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: ['M 1', '1', '1', '2', 'M 2', '2', '3', '3', 'M 3'],
    goal: ['M 1', '2', '3', '1', 'M 2', '3', '1', '2', 'M 3'],
    moves: ['R0', "C0'", 'R1', "C0'", 'R0', 'C0', 'R0', 'C1', 'R0', 'C0'],
  },
  {
    id: 'exp_mirror_smash_corners',
    theme: 'smash',
    opt: 10, // 5x5 classic smash with 4 corner Mirrors
    numRows: 5,
    numCols: 5,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: [
      'M 1', '3', '1', '1', 'M 1',
      '2', '2', '2', '2', '2',
      '1', '3', '1', '1', '1',
      '1', '3', '1', '1', '1',
      'M 1', '3', '1', '1', 'M 1',
    ],
    goal: [
      'M 1', '1', '1', '2', 'M 1',
      '3', '3', '3', '2', '3',
      '1', '1', '1', '2', '1',
      '1', '1', '1', '2', '1',
      'M 1', '1', '1', '2', 'M 1',
    ],
    moves: ['R4', 'R0', 'C3', 'R1', 'C3', "C1'", 'R1', "C1'", 'R0', 'R4'],
  },
  {
    id: 'exp_mirror_make_square_c',
    theme: 'make_square',
    opt: 11,
    numRows: 3,
    numCols: 3,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: ['3', '0', 'M 3', '1', 'M 3', '1', 'M 3', '0', '3'],
    goal: ['M 3', '1', '1', '0', 'M 3', '3', '0', '3', 'M 3'],
    moves: ['R0', 'C2', 'R0', 'C0', "R2'", 'C1', "R2'", 'C0', 'R2', "C0'", 'R0'],
  },
  {
    id: 'exp_mirror_keep_two_stripes',
    theme: 'keep_two_stripes',
    opt: 12, // Exact A33 / L26 layout: Left + Bottom green L-frame (6M arms + plain 3 corner)
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: [
      'M 3', '0', '0', '0',
      'M 3', '1', '1', '1',
      'M 3', '2', '2', '2',
      '3', 'M 3', 'M 3', 'M 3',
    ],
    goal: [
      'M 3', '0', '1', '2',
      'M 3', '0', '1', '2',
      'M 3', '0', '1', '2',
      '3', 'M 3', 'M 3', 'M 3',
    ],
    moves: ['R1', 'C1', 'C0', 'R0', "C1'", 'R2', "C1'", 'R3', 'C2', 'R0', 'C0', 'R1'],
  },
  {
    id: 'exp_mirror_ai',
    theme: 'ai',
    opt: 12, // Classic 4x4 _ai with 8 Mirror dice (exact twin of l_ai / a_ai)
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: [
      '2', '3', 'M 0', 'M 0',
      '8', '9', 'M 0', 'M 0',
      'M 0', 'M 0', '1', '1',
      'M 0', 'M 0', '1', '1',
    ],
    goal: [
      '8', '2', 'M 0', 'M 0',
      '9', '3', 'M 0', 'M 0',
      'M 0', 'M 0', '1', '1',
      'M 0', 'M 0', '1', '1',
    ],
    moves: ['C3', 'C2', 'R0', "R1'", 'C1', 'C0', 'R0', 'R1', 'C1', "C0'", 'R2', 'R3'],
  },
];

// --- Grandmaster: M35 (placed in hybrid_2 between LS4 and S30) ---
const MIRROR_GRANDMASTER_SPEC: DraftLevelSpec = {
  id: 'exp_mirror_quad_stripe_4m',
  theme: 'quad_stripe',
  opt: 18,
  threeStar: 35,
  twoStar: 60,
  numRows: 4,
  numCols: 4,
  moveFactorySpec: 'MIRROR|MIRROR|NONE',
  initial: [
    'M 0', '0', '0', '0',
    '1', 'M 1', '1', '1',
    '2', '2', 'M 2', '2',
    '3', '3', '3', 'M 3',
  ],
  goal: [
    'M 0', '1', '2', '3',
    '0', 'M 1', '2', '3',
    '0', '1', 'M 2', '3',
    '0', '1', '2', 'M 3',
  ],
  moves: ['R3', "C3'", "C3'", 'R2', 'C2', 'R0', 'C3', 'C1', 'R0', 'C2', 'R1', 'R3', 'C2', 'R0', 'R1', 'R1', 'C0', 'C1'],
};

// --- Mirror (Experimental) reserve pool: MX1–MX12 (unused-but-not-rejected) ---
const MIRROR_EXPERIMENTAL_SPECS: DraftLevelSpec[] = [
  {
    id: 'exp_mirror_rotate_center_a',
    theme: 'rotate_center',
    opt: 4, // Old M2 (fine)
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: ['3', '3', 'M 3', '3', '3', '1', '2', 'M 3', 'M 3', '2', '1', '3', '3', 'M 3', '3', '3'],
    goal: ['3', '3', 'M 3', '3', '3', '2', '1', 'M 3', 'M 3', '1', '2', '3', '3', 'M 3', '3', '3'],
    moves: ['R1', 'R2', 'C0', 'C3'],
  },
  {
    id: 'exp_mirror_corners_3x3_180',
    theme: 'corners',
    opt: 4, // Old M50 (backup beginner)
    numRows: 3,
    numCols: 3,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: ['0', 'M 2', '1', 'M 2', '2', 'M 2', '5', 'M 2', '3'],
    goal: ['3', 'M 2', '5', 'M 2', '2', 'M 2', '1', 'M 2', '0'],
    moves: ['R0', 'C2', 'C0', 'R0'],
  },
  {
    id: 'exp_mirror_6',
    theme: 'double_reflection',
    opt: 6, // Old M11 (unrated in pass 2)
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: [
      '18', '12', '6', 'M 0',
      '3', '3', '2', '2',
      '2', '2', '3', '3',
      'M 0', '6', '12', '18',
    ],
    goal: [
      'M 0', '6', '12', '18',
      '2', '2', '2', '2',
      '3', '3', '3', '3',
      '18', '12', '6', 'M 0',
    ],
    moves: ['R0', 'R3', 'C0', "R1'", "R2'", 'C0'],
  },
  {
    id: 'exp_mirror_diag_b',
    theme: 'diag',
    opt: 6, // Old M13 (fine)
    numRows: 3,
    numCols: 3,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: ['0', '2', 'M 3', '1', '1', 'M 1', '1', '1', 'M 1'],
    goal: ['1', '1', 'M 3', '1', '0', 'M 1', '2', '1', 'M 1'],
    moves: ['R0', 'C0', "R0'", 'C0', 'R0', 'C1'],
  },
  {
    id: 'exp_mirror_join_edges_diag_swap',
    theme: 'join_edges',
    opt: 6, // Old M16 (alt to M13 / old M17)
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: [
      '2', '2', '2', '1',
      '2', 'M 2', '2', '1',
      '2', '2', 'M 2', '1',
      '1', '1', '1', 'M 0',
    ],
    goal: [
      '1', '1', '1', '2',
      '1', '1', 'M 2', '2',
      '1', 'M 2', '2', '2',
      '2', '2', '2', 'M 0',
    ],
    moves: ["C0'", 'C2', 'R2', 'R1', 'C1', "R0'"],
  },
  {
    id: 'exp_mirror_icy_river_b',
    theme: 'icy_river',
    opt: 7, // Old M23 (good, weirdly hard)
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: ['1', '0', '0', 'M 0', '0', 'M 2', '0', '0', '0', '0', 'M 1', '0', 'M 0', '0', '0', '2'],
    goal: ['2', '0', '0', 'M 0', '0', 'M 1', '0', '0', '0', '0', 'M 2', '0', 'M 0', '0', '0', '1'],
    moves: ['R2', 'C1', 'R3', 'R0', 'R2', 'C0', 'C3'],
  },
  {
    id: 'exp_mirror_bicolor_31_b',
    theme: 'bicolor_31',
    opt: 8, // Old M31 (good)
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: ['1', 'M 3', '3', '3', 'M 3', '1', '3', '1', '1', '1', '3', 'M 1', '3', '1', 'M 1', '3'],
    goal: ['3', '3', 'M 3', '3', '3', '3', '3', 'M 3', 'M 1', '1', '1', '1', '1', 'M 1', '1', '1'],
    moves: ['C2', 'R2', 'R0', 'C3', 'R3', 'C1', 'C3', 'R1'],
  },
  {
    id: 'exp_mirror_make_square_b',
    theme: 'make_square',
    opt: 8, // Old M32 (fine)
    numRows: 3,
    numCols: 3,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: ['M 3', '0', '3', '1', '3', '1', '3', '0', 'M 3'],
    goal: ['M 3', '1', '1', '0', '3', '3', '0', '3', 'M 3'],
    moves: ['C2', "R1'", "C1'", "R1'", 'R2', "C1'", 'R2', 'C2'],
  },
  {
    id: 'exp_mirror_quad_horizontal_stripe_c',
    theme: 'quad_horizontal_stripe',
    opt: 9, // Old M33 (good)
    numRows: 4,
    numCols: 3,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: ['M 0', '0', '0', 'M 0', '0', '0', 'M 1', '1', '1', 'M 1', '1', '1'],
    goal: ['0', '0', 'M 0', '1', '1', 'M 1', '0', '0', 'M 0', '1', '1', 'M 1'],
    moves: ['R0', 'C2', 'R2', "R0'", 'R1', 'C1', 'R0', 'C2', 'R3'],
  },
  {
    id: 'exp_mirror_tall_bicolor_c',
    theme: 'tall_bicolor',
    opt: 9, // Old M34 (good)
    numRows: 5,
    numCols: 2,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: ['M 0', 'M 0', 'M 2', 'M 2', '2', '2', '0', '0', '0', '2'],
    goal: ['M 0', '2', '0', 'M 2', '0', '2', '0', 'M 2', 'M 0', '2'],
    moves: ['C1', 'R4', 'R3', "C1'", 'R2', "C1'", "C1'", 'R1', 'R3'],
  },
  {
    id: 'exp_mirror_join_edges_c',
    theme: 'join_edges',
    opt: 9, // Old M36 (good)
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: ['2', 'M 2', '2', '1', 'M 2', '2', '2', '1', '2', '2', '2', 'M 1', '1', '1', 'M 1', '0'],
    goal: ['1', '1', 'M 1', '2', '1', '1', '2', 'M 2', 'M 1', '2', '2', '2', '2', 'M 2', '2', '0'],
    moves: ['R2', 'C3', 'R2', 'C3', 'R2', 'R1', 'C0', 'C1', 'C2'],
  },
  {
    id: 'exp_mirror_ai_stripes',
    theme: 'ai',
    opt: 12, // Old M45 (alt to M34 / old M44)
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: [
      '2', '2', 'M 0', 'M 0',
      '3', '3', 'M 0', 'M 0',
      'M 0', 'M 0', '1', '1',
      'M 0', 'M 0', '1', '1',
    ],
    goal: [
      '2', '3', 'M 0', 'M 0',
      '2', '3', 'M 0', 'M 0',
      'M 0', 'M 0', '1', '1',
      'M 0', 'M 0', '1', '1',
    ],
    moves: ['R1', 'R0', 'C2', "C3'", 'R1', 'R0', 'C0', 'C1', 'R3', "R2'", 'C0', 'C1'],
  },
];

export function getExperimentalSolutions(): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const s of [
    ...HEAVY_BEGINNER_SPECS,
    ...HEAVY_INTERMEDIATE_SPECS,
    ...HEAVY_ADVANCED_SPECS,
    HEAVY_GRANDMASTER_SPEC,
    ...HEAVY_EXPERIMENTAL_SPECS,
    ...MIRROR_BEGINNER_SPECS,
    ...MIRROR_INTERMEDIATE_SPECS,
    ...MIRROR_ADVANCED_SPECS,
    MIRROR_GRANDMASTER_SPEC,
    ...MIRROR_EXPERIMENTAL_SPECS,
  ]) {
    if (s.moves) {
      out[s.id] = s.moves;
    }
  }
  return out;
}

export function getHeavyCampaignAdditions(): {
  beginner: PackData;
  intermediate: PackData;
  advanced: PackData;
  grandmasterLevel: LevelData;
  levels: Record<string, LevelData>;
} {
  const beginner = buildExperimentalPack(
    'heavy_0',
    'Heavy (Beginner)',
    'H',
    HEAVY_BEGINNER_SPECS,
    1,
  );
  const intermediateStart = 1 + HEAVY_BEGINNER_SPECS.length;
  const intermediate = buildExperimentalPack(
    'heavy_1',
    'Heavy (Intermediate)',
    'H',
    HEAVY_INTERMEDIATE_SPECS,
    intermediateStart,
  );
  const advancedStart = intermediateStart + HEAVY_INTERMEDIATE_SPECS.length;
  const advanced = buildExperimentalPack(
    'heavy_2',
    'Heavy (Advanced)',
    'H',
    HEAVY_ADVANCED_SPECS,
    advancedStart,
  );
  const gmNumber = advancedStart + HEAVY_ADVANCED_SPECS.length;
  const grandmasterLevel = buildLevelFromSpec(
    HEAVY_GRANDMASTER_SPEC,
    `H${gmNumber}`,
    'Grandmaster',
    'hybrid_2',
    null,
  );
  return {
    beginner: beginner.pack,
    intermediate: intermediate.pack,
    advanced: advanced.pack,
    grandmasterLevel,
    levels: {
      ...beginner.levels,
      ...intermediate.levels,
      ...advanced.levels,
      [grandmasterLevel.id]: grandmasterLevel,
    },
  };
}

export function getMirrorCampaignAdditions(): {
  beginner: PackData;
  intermediate: PackData;
  advanced: PackData;
  grandmasterLevel: LevelData;
  levels: Record<string, LevelData>;
} {
  const beginner = buildExperimentalPack(
    'mirror_0',
    'Mirror (Beginner)',
    'M',
    MIRROR_BEGINNER_SPECS,
    1,
  );
  const intermediateStart = 1 + MIRROR_BEGINNER_SPECS.length;
  const intermediate = buildExperimentalPack(
    'mirror_1',
    'Mirror (Intermediate)',
    'M',
    MIRROR_INTERMEDIATE_SPECS,
    intermediateStart,
  );
  const advancedStart = intermediateStart + MIRROR_INTERMEDIATE_SPECS.length;
  const advanced = buildExperimentalPack(
    'mirror_2',
    'Mirror (Advanced)',
    'M',
    MIRROR_ADVANCED_SPECS,
    advancedStart,
  );
  const gmNumber = advancedStart + MIRROR_ADVANCED_SPECS.length;
  const grandmasterLevel = buildLevelFromSpec(
    MIRROR_GRANDMASTER_SPEC,
    `M${gmNumber}`,
    'Grandmaster',
    'hybrid_2',
    null,
  );
  return {
    beginner: beginner.pack,
    intermediate: intermediate.pack,
    advanced: advanced.pack,
    grandmasterLevel,
    levels: {
      ...beginner.levels,
      ...intermediate.levels,
      ...advanced.levels,
      [grandmasterLevel.id]: grandmasterLevel,
    },
  };
}

export function getExperimentalContent(): {
  packs: PackData[];
  levels: Record<string, LevelData>;
} {
  const heavyReserve = buildExperimentalPack(
    'exp_heavy',
    'Heavy (Experimental)',
    'HX',
    HEAVY_EXPERIMENTAL_SPECS,
  );
  const mirrorReserve = buildExperimentalPack(
    'exp_mirror',
    'Mirror (Experimental)',
    'MX',
    MIRROR_EXPERIMENTAL_SPECS,
  );
  return {
    packs: [heavyReserve.pack, mirrorReserve.pack],
    levels: { ...heavyReserve.levels, ...mirrorReserve.levels },
  };
}
