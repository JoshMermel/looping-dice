import { LevelData, PackData } from './campaign';
import generatedDrafts from './experimentalDrafts.json';

interface DraftLevelSpec {
  id: string;
  opt: number;
  numRows: number;
  numCols: number;
  moveFactorySpec: string;
  initial: string[];
  goal: string[];
  tutorialText?: string;
  /** Colour pattern the level varies. Hand-written drafts take it from their id. */
  theme?: string;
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

function buildExperimentalPack(
  slug: string,
  title: string,
  prefix: string,
  specs: DraftLevelSpec[],
): { pack: PackData; levels: Record<string, LevelData> } {
  const levels: Record<string, LevelData> = {};
  const levelIds = specs.map((s) => s.id);

  for (let i = 0; i < specs.length; i++) {
    const s = specs[i];
    levels[s.id] = {
      id: s.id,
      displayId: `${prefix}${i + 1}`,
      packTitle: title,
      packSlug: slug,
      // Draft thresholds based on BFS optimal; revisit after playtesting
      fourStar: s.opt,
      threeStar: s.opt + 2,
      twoStar: s.opt + 5,
      next: i + 1 < specs.length ? specs[i + 1].id : null,
      numRows: s.numRows,
      numCols: s.numCols,
      moveFactorySpec: s.moveFactorySpec,
      initial: s.initial,
      goal: s.goal,
      tutorialText: s.tutorialText ?? '',
    };
  }

  return {
    pack: { slug, title, levelIds },
    levels,
  };
}

const HEAVY_SPECS: DraftLevelSpec[] = [
  {
    id: 'exp_heavy_1',
    opt: 4, // Intro: R0 C1' R0' R1' (Basic opt: 3)
    numRows: 3,
    numCols: 3,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: ['2', '2', '0', '0', 'W 4', 'W 4', '0', '0', '0'],
    goal: ['W 4', '2', '0', '0', 'W 4', '0', '0', '2', '0'],
    tutorialText: 'heavy_overview_helptext',
  },
  {
    id: 'exp_heavy_triple_stripe',
    opt: 4, // Corpus triple_stripe: C0 C2' R2 R0'
    numRows: 3,
    numCols: 3,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: ['W 4', 'W 4', 'W 4', '2', '2', '2', '3', '3', '3'],
    goal: ['W 4', '2', '3', 'W 4', '2', '3', 'W 4', '2', '3'],
  },
  {
    id: 'exp_heavy_plus',
    opt: 4, // Corpus plus: R2 C1' R0 C0
    numRows: 3,
    numCols: 3,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: ['W 3', '2', '3', '2', '2', '2', '3', '2', 'W 3'],
    goal: ['W 3', 'W 3', '2', '3', '3', '2', '2', '2', '2'],
  },
  {
    id: 'exp_heavy_2',
    opt: 5, // Parking intro: R1 C0' R0' C1' R2'
    numRows: 3,
    numCols: 3,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: ['W 4', 'W 4', '2', '2', '0', '2', '0', '0', '2'],
    goal: ['W 4', '2', '2', '0', '0', '0', '2', '2', 'W 4'],
    tutorialText: 'heavy_parking_helptext',
  },
  {
    id: 'exp_heavy_rotate_180',
    opt: 5, // Corpus rotate_180: R0' R1 C2 R0 C1
    numRows: 3,
    numCols: 3,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: ['3', '3', '0', '3', '3', 'W 1', '0', 'W 1', '2'],
    goal: ['2', 'W 1', '0', 'W 1', '3', '3', '0', '3', '3'],
  },
  {
    id: 'exp_heavy_stack_up',
    opt: 6, // Corpus stack_up: R0 C0 R0 C1' C1' R3'
    numRows: 4,
    numCols: 2,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: ['0', '1', '2', '3', 'W 4', 'W 4', '4', '4'],
    goal: ['0', 'W 4', '1', '4', '2', '4', '3', 'W 4'],
  },
  {
    id: 'exp_heavy_icy_river',
    opt: 6, // Corpus icy_river (3W): C1 R2 C3 C0 R1 R0 (Basic opt: 5)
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
  },
  {
    id: 'exp_heavy_6',
    opt: 6, // 5 weights on 4x4 (pigeonhole, 4 jammed lanes): C2 R2' C1' R1 R1 R2' (Basic opt: 4)
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: [
      'W 4', '2', '0', '0',
      'W 4', 'W 4', '0', '0',
      '0', 'W 4', 'W 4', '2',
      '2', '2', '0', '0',
    ],
    goal: [
      'W 4', 'W 4', '0', '0',
      '0', '0', 'W 4', '0',
      '2', '2', '0', 'W 4',
      '2', '2', 'W 4', '0',
    ],
  },
  {
    id: 'exp_heavy_7',
    opt: 6, // Diagonal barrier (3 jammed lanes): R1' R3' C0 R0 R0 R1 (Basic opt: 4)
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: [
      'W 4', '2', 'W 4', '2',
      '0', '0', '2', '2',
      '0', '0', 'W 4', '2',
      'W 4', '2', '0', '0',
    ],
    goal: [
      'W 4', '2', '2', '2',
      '0', 'W 4', '2', '2',
      '0', '0', 'W 4', '2',
      '0', '0', '0', 'W 4',
    ],
  },
  {
    id: 'exp_heavy_4',
    opt: 7, // Heavy detour: R1 R2' C1' R2' C1' R0' C0 (Basic opt: 3!)
    numRows: 3,
    numCols: 3,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: ['3', 'W 0', 'W 2', '2', '3', '0', '2', '3', '0'],
    goal: ['W 0', 'W 2', '3', '0', '2', '3', '0', '2', '3'],
  },
  {
    id: 'exp_heavy_dominoes',
    opt: 7, // Corpus dominoes (3W): C0' R1 C0' R4 C0' C0' R3' (Basic opt: >12)
    numRows: 5,
    numCols: 2,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: ['0', '0', 'W 4', '1', '2', 'W 4', '1', 'W 4', '0', '0'],
    goal: ['0', '0', '0', '2', '0', 'W 4', 'W 4', '1', '1', 'W 4'],
  },
  {
    id: 'exp_heavy_make_columns',
    opt: 7, // Corpus make_columns: C2 R1 C0 C1' C2' R3' R0 (Basic opt: 6)
    numRows: 4,
    numCols: 3,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: ['2', '2', '2', 'W 1', '2', '1', 'W 1', '0', 'W 1', '0', '0', '0'],
    goal: ['2', '0', 'W 1', '2', '0', '1', '2', '0', 'W 1', '2', '0', 'W 1'],
  },
  {
    id: 'exp_heavy_countdown',
    opt: 7, // Pipped countdown (4W): C1' C3' R2 C1 R2 C3 R1' (Basic opt: 6)
    numRows: 3,
    numCols: 4,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: ['W 0', '18', '12', '6', '18', 'W 0', '6', '12', '6', '12', 'W 0', 'W 18'],
    goal: ['W 0', '6', '12', '18', 'W 0', '6', '12', '18', 'W 0', '6', '12', 'W 18'],
  },
  {
    id: 'exp_heavy_peas_in_a_pod',
    opt: 8, // Corpus peas_in_a_pod (4W): C2 R1' R2 R3' R0' C1' R1 R0 (Basic opt: 5!)
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: [
      '2', 'W 2', '2', '2',
      'W 0', '0', '0', '0',
      '0', 'W 1', 'W 3', '0',
      '0', '0', '0', '0',
    ],
    goal: [
      '2', 'W 2', '2', '2',
      'W 0', '0', '0', '0',
      '0', 'W 3', 'W 1', '0',
      '0', '0', '0', '0',
    ],
  },
  {
    id: 'exp_heavy_keep_bottom_stripe',
    opt: 8, // Corpus keep_bottom_stripe (3W): C1 C2' R3' C1' R2 C0 R2 R0' (Basic opt: 6!)
    numRows: 4,
    numCols: 3,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: ['0', '0', '0', '1', '1', '1', '2', '2', '2', 'W 3', 'W 3', 'W 3'],
    goal: ['0', '1', '2', '0', '1', '2', '0', '1', '2', 'W 3', 'W 3', 'W 3'],
  },
  {
    id: 'exp_heavy_swap_stairs',
    opt: 9, // Corpus swap_stairs: R0' R2 C0 C2' R1 C1 R1 C0 R2 (Basic opt: 7!)
    numRows: 4,
    numCols: 3,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: ['W 1', '1', '1', '1', 'W 1', '2', '1', '2', '2', '2', 'W 2', '2'],
    goal: ['2', 'W 2', '2', '2', '2', '1', '2', 'W 1', '1', '1', '1', 'W 1'],
  },
  {
    id: 'exp_heavy_ring',
    opt: 9, // Corpus ring (3W, 2 jammed lanes): R1 R1 C0' R1 C0' C1 R3' R2 C3 (Basic opt: 8)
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
  },
  {
    id: 'exp_heavy_flip_5',
    opt: 10, // Corpus flip_5 (2W): R0 R3 C0 C0 R3 C0' R0' C0' R3' R0'
    numRows: 5,
    numCols: 2,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: ['3', 'W 2', '9', '2', '15', '2', '21', '2', '27', 'W 2'],
    goal: ['27', 'W 2', '21', '2', '15', '2', '9', '2', '3', 'W 2'],
  },
  {
    id: 'exp_heavy_make_square',
    opt: 10, // Corpus make_square (3W, 2 jammed lanes): R3 C0' C1 C1 R0' C2 R2 C3 C0' R2
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: [
      'W 3', '0', '0', 'W 3',
      '0', '2', '2', '0',
      '0', '2', '2', '0',
      'W 3', '0', '0', '3',
    ],
    goal: [
      '0', '0', '0', '0',
      '0', 'W 3', 'W 3', '0',
      '0', 'W 3', '3', '0',
      '2', '2', '2', '2',
    ],
  },
  {
    id: 'exp_heavy_quad_stripe',
    opt: 10, // Corpus quad_stripe (5W pigeonhole): C2' R2 C0 C3' R0' C3' R3' C2' R3' R2 (Basic opt: 8!)
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: [
      'W 4', 'W 4', 'W 4', 'W 4',
      '1', '1', '1', '1',
      '2', 'W 2', '2', '2',
      '3', '3', '3', '3',
    ],
    goal: [
      'W 4', '1', '2', '3',
      'W 4', '1', 'W 2', '3',
      'W 4', '1', '2', '3',
      'W 4', '1', '2', '3',
    ],
  },
];

const MIRROR_SPECS: DraftLevelSpec[] = [
  {
    id: 'exp_mirror_1',
    opt: 4, // Intro: MR0 C2 R1' C2'
    numRows: 3,
    numCols: 3,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: ['2', '0', 'M 0', '0', '2', '2', '3', '3', '3'],
    goal: ['M 0', '0', '0', '2', '2', '2', '3', '3', '3'],
    tutorialText: 'mirror_overview_helptext',
  },
  {
    id: 'exp_mirror_center_lock',
    opt: 5, // Center-lock pips (2M): MR1 C0 MR0 C2' MR1 (3M)
    numRows: 3,
    numCols: 3,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: ['12', '6', 'M 0', '12', 'M 6', '0', '12', '6', '0'],
    goal: ['M 0', '6', '12', '0', 'M 6', '12', '0', '6', '12'],
    tutorialText: 'mirror_reposition_helptext',
  },
  {
    id: 'exp_mirror_rotate_180',
    opt: 5, // Corpus rotate_180 (2M): R0 MR1 MC1 C2 MR0 (3M)
    numRows: 3,
    numCols: 3,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: ['3', '3', '0', '3', '3', 'M 1', '0', 'M 2', '2'],
    goal: ['2', 'M 2', '0', 'M 1', '3', '3', '0', '3', '3'],
  },
  {
    id: 'exp_mirror_flip_5',
    opt: 5, // Corpus flip_5 (1M): MR0 MC0 MR4 MC1 R4' (4M; Basic opt: >12!)
    numRows: 5,
    numCols: 2,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: ['3', 'M 2', '9', '2', '15', '2', '21', '2', '27', '2'],
    goal: ['27', 'M 2', '21', '2', '15', '2', '9', '2', '3', '2'],
  },
  {
    id: 'exp_mirror_plus',
    opt: 6, // Corpus plus (3M): MR0 C0' MR2 MC0 R2' MC1 (4M)
    numRows: 3,
    numCols: 3,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: ['M 3', 'M 2', '3', '2', '2', '2', '3', '2', 'M 3'],
    goal: ['M 3', '3', 'M 3', '3', '2', '2', '2', 'M 2', '2'],
  },
  {
    id: 'exp_mirror_dominoes',
    opt: 6, // Corpus dominoes (2M): MR1 C0' R0 C0 MC1 C0 (2M)
    numRows: 5,
    numCols: 2,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: ['0', '0', 'M 2', '1', '3', '3', '1', 'M 2', '0', '0'],
    goal: ['0', '0', '0', 'M 2', '0', '3', '3', 'M 2', '1', '1'],
  },
  {
    id: 'exp_mirror_stack_up',
    opt: 6, // Corpus stack_up pips (2M): R0 MR3 MC0 MR1 MR0 C0' (4M)
    numRows: 4,
    numCols: 2,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: ['18', '12', '6', '0', 'M 4', '4', '4', 'M 4'],
    goal: ['0', 'M 4', '6', 'M 4', '12', '4', '18', '4'],
  },
  {
    id: 'exp_mirror_6',
    opt: 6, // Double reflection (2M): MR0 MR3 MC0 R1' R2' MC0 (4M)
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
  },
  {
    id: 'exp_mirror_pip_stairs',
    opt: 6, // Pip stairs (3M): MC0 MC2 R0' MC2 MC0 R3 (4M)
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: [
      'M 0', '6', '12', '18',
      '0', 'M 6', '12', '18',
      '0', '6', 'M 12', '18',
      '18', '12', '6', '0',
    ],
    goal: [
      'M 0', '6', '12', '18',
      '0', 'M 6', '12', '18',
      '0', '6', 'M 12', '18',
      '0', '6', '12', '18',
    ],
  },
  {
    id: 'exp_mirror_4',
    opt: 7, // Countdown (1M): MR0 C1 C3 R1' C1' C3' R1
    numRows: 3,
    numCols: 4,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: ['18', '12', '6', 'M 2', '18', '12', '6', '0', '0', '6', '12', '18'],
    goal: ['M 2', '6', '12', '18', '0', '6', '12', '18', '0', '6', '12', '18'],
  },
  {
    id: 'exp_mirror_icy_river',
    opt: 7, // Corpus icy_river (2M): MR0 R1 R1 MC3 R2' C1' MR0 (3M)
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: [
      'M 1', '0', '0', '0',
      '0', '2', '0', '0',
      '0', '0', '1', '0',
      '0', '0', '0', 'M 2',
    ],
    goal: [
      'M 2', '0', '0', '0',
      '0', '1', '0', '0',
      '0', '0', '2', '0',
      '0', '0', '0', 'M 1',
    ],
  },
  {
    id: 'exp_mirror_peas_in_a_pod',
    opt: 7, // Corpus peas_in_a_pod (3M): MR1 MR2 MC0 C3' MR1 MC3 MC0 (6M)
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: [
      'M 2', '2', '2', '2',
      '0', 'M 0', '0', '0',
      '0', '1', '3', 'M 0',
      '0', '0', '0', '0',
    ],
    goal: [
      'M 2', '2', '2', '2',
      '0', 'M 0', '0', '0',
      '0', '3', '1', 'M 0',
      '0', '0', '0', '0',
    ],
  },
  {
    id: 'exp_mirror_swap_triangles',
    opt: 7, // Corpus swap_triangles (4M, every lane starts Mirror!): MR0 MR1 MR2 C0 MC2 MC1 MR0 (6M; Basic opt: >12!)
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
  },
  {
    id: 'exp_mirror_make_columns',
    opt: 8, // Corpus make_columns (3M): MR0 MC0 R1 C1 R1 MC0 R3' MR1 (4M)
    numRows: 4,
    numCols: 3,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: ['M 1', '2', '2', 'M 1', '2', '0', '0', '2', 'M 1', '1', '0', '0'],
    goal: ['2', '0', 'M 1', '2', '0', 'M 1', '2', '0', 'M 1', '2', '0', '1'],
  },
  {
    id: 'exp_mirror_keep_bottom_stripe',
    opt: 8, // Corpus keep_bottom_stripe (3M): MC2 R2' MR3 C0 C0 MR3 MC2 R0' (4M; Basic opt: 6)
    numRows: 4,
    numCols: 3,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: ['0', '0', '0', '1', '1', '1', '2', '2', '2', 'M 3', 'M 3', 'M 3'],
    goal: ['0', '1', '2', '0', '1', '2', '0', '1', '2', 'M 3', 'M 3', 'M 3'],
  },
  {
    id: 'exp_mirror_dual_countdown',
    opt: 8, // Dual countdown (2M): MR0 C2 C3 MR2 MR0 C1' C0' MR0 (4M; Basic opt: >9!)
    numRows: 3,
    numCols: 4,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: ['18', '12', '6', 'M 0', '18', '12', '6', '0', 'M 2', '8', '14', '20'],
    goal: ['M 0', '6', '12', '18', '0', '6', '12', '18', '20', '14', '8', 'M 2'],
  },
  {
    id: 'exp_mirror_swap_stairs',
    opt: 8, // Corpus swap_stairs (2M): R1' MC0 C1' MC2 MR3 R2' R1' MR0 (4M)
    numRows: 4,
    numCols: 3,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: ['M 1', '1', '1', '1', '1', '2', '1', '2', '2', '2', '2', 'M 2'],
    goal: ['M 2', '2', '2', '2', '2', '1', '2', '1', '1', '1', '1', 'M 1'],
  },
  {
    id: 'exp_mirror_triple_stripe',
    opt: 10, // Corpus triple_stripe (3M, every lane starts Mirror!): MR0 C0' MR1 C0' MR0 MC0 R0 MC1 R0 MC0 (6M)
    numRows: 3,
    numCols: 3,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: ['M 1', '1', '1', '2', 'M 2', '2', '3', '3', 'M 3'],
    goal: ['M 1', '2', '3', '1', 'M 2', '3', '1', '2', 'M 3'],
  },
  {
    id: 'exp_mirror_stratego',
    opt: 10, // Corpus stratego pips (2M): C0 C2 R0' MR3 C2' R0' C0' MR3 MR1 R0' (3M)
    numRows: 5,
    numCols: 3,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: [
      '0', '3', '2',
      '6', 'M 3', '8',
      '12', '3', '14',
      '18', 'M 3', '20',
      '24', '3', '26',
    ],
    goal: [
      '2', '3', '0',
      '8', 'M 3', '6',
      '14', '3', '12',
      '20', 'M 3', '18',
      '26', '3', '24',
    ],
  },
  {
    id: 'exp_mirror_pip_grid',
    opt: 10, // 3x3 Rainbow transpose (2M): R1' C1' R1' C1' MC2 MR0 MC0 MR2 R1' MR0 (5M)
    numRows: 3,
    numCols: 3,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: ['M 0', '6', '12', '1', '7', '13', '2', '8', 'M 14'],
    goal: ['M 0', '1', '2', '6', '7', '8', '12', '13', 'M 14'],
  },
];

export function getExperimentalContent(): {
  packs: PackData[];
  levels: Record<string, LevelData>;
} {
  // experimentalDrafts.json holds generated variations, scored with the C++ mitm solver
  const withDrafts = (handWritten: DraftLevelSpec[], prefix: string) => [
    ...handWritten,
    ...generatedDrafts.filter((d) => d.id.startsWith(prefix)),
  ];
  const heavy = buildExperimentalPack(
    'exp_heavy',
    'Heavy (Experimental)',
    'H',
    orderDrafts(withDrafts(HEAVY_SPECS, 'exp_heavy_'), ['exp_heavy_1', 'exp_heavy_2']),
  );
  const mirror = buildExperimentalPack(
    'exp_mirror',
    'Mirror (Experimental)',
    'M',
    orderDrafts(withDrafts(MIRROR_SPECS, 'exp_mirror_'), ['exp_mirror_1']),
  );
  return {
    packs: [heavy.pack, mirror.pack],
    levels: { ...heavy.levels, ...mirror.levels },
  };
}
