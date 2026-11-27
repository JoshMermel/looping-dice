import { LevelData, PackData } from './campaign';

interface DraftLevelSpec {
  id: string;
  displayId: string;
  opt: number;
  numRows: number;
  numCols: number;
  moveFactorySpec: string;
  initial: string[];
  goal: string[];
  tutorialText?: string;
}

function buildExperimentalPack(
  slug: string,
  title: string,
  specs: DraftLevelSpec[],
): { pack: PackData; levels: Record<string, LevelData> } {
  const levels: Record<string, LevelData> = {};
  const levelIds = specs.map((s) => s.id);

  for (let i = 0; i < specs.length; i++) {
    const s = specs[i];
    levels[s.id] = {
      id: s.id,
      displayId: s.displayId,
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
    displayId: 'HV1',
    opt: 4, // R0 C1' R0' R1' (Basic opt: 3)
    numRows: 3,
    numCols: 3,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: ['2', '2', '0', '0', 'W 4', 'W 4', '0', '0', '0'],
    goal: ['W 4', '2', '0', '0', 'W 4', '0', '0', '2', '0'],
    tutorialText: 'heavy_overview_helptext',
  },
  {
    id: 'exp_heavy_2',
    displayId: 'HV2',
    opt: 5, // R1 C0' R0' C1' R2'
    numRows: 3,
    numCols: 3,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: ['W 4', 'W 4', '2', '2', '0', '2', '0', '0', '2'],
    goal: ['W 4', '2', '2', '0', '0', '0', '2', '2', 'W 4'],
    tutorialText: 'heavy_parking_helptext',
  },
  {
    id: 'exp_heavy_3',
    displayId: 'HV3',
    opt: 5, // R1' C2 R2 C2 R1
    numRows: 3,
    numCols: 3,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: ['W 4', '0', 'W 4', '0', 'W 4', '0', '2', '2', '2'],
    goal: ['W 4', '0', '2', '2', 'W 4', '0', '0', '2', 'W 4'],
  },
  {
    id: 'exp_heavy_4',
    displayId: 'HV4',
    opt: 7, // R1 R2' C1' R2' C1' R0' C0 (Basic opt: 3!)
    numRows: 3,
    numCols: 3,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: ['3', 'W 0', 'W 2', '2', '3', '0', '2', '3', '0'],
    goal: ['W 0', 'W 2', '3', '0', '2', '3', '0', '2', '3'],
  },
  {
    id: 'exp_heavy_5',
    displayId: 'HV5',
    opt: 7, // R0 R0 R1 R2' C0' R1 C1 (Basic opt: 6)
    numRows: 3,
    numCols: 4,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: ['0', '3', '0', 'W 4', '0', '0', '3', 'W 4', '0', '3', '0', 'W 4'],
    goal: ['W 4', '0', '0', '3', '3', 'W 4', '0', '0', '0', '3', 'W 4', '0'],
  },
  {
    id: 'exp_heavy_6',
    displayId: 'HV6',
    opt: 6, // C2 R2' C1' R1 R1 R2' (5 weights on 4x4, 4 jammed lanes; Basic opt: 4)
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
    displayId: 'HV7',
    opt: 6, // R1' R3' C0 R0 R0 R1 (3 jammed lanes; Basic opt: 4)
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
    id: 'exp_heavy_8',
    displayId: 'HV8',
    opt: 8, // R0 R1' R2 C0 C1' C2' R2 C1'
    numRows: 3,
    numCols: 3,
    moveFactorySpec: 'BASIC|BASIC|HEAVY',
    initial: ['W 2', '0', '0', '2', '3', '0', '2', '2', 'W 0'],
    goal: ['W 0', '2', '2', '0', '3', '2', '0', '0', 'W 2'],
  },
];

const MIRROR_SPECS: DraftLevelSpec[] = [
  {
    id: 'exp_mirror_1',
    displayId: 'MR1',
    opt: 4, // MR0 C2 R1' C2'
    numRows: 3,
    numCols: 3,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: ['2', '0', 'M 0', '0', '2', '2', '3', '3', '3'],
    goal: ['M 0', '0', '0', '2', '2', '2', '3', '3', '3'],
    tutorialText: 'mirror_overview_helptext',
  },
  {
    id: 'exp_mirror_2',
    displayId: 'MR2',
    opt: 5, // MR0 R2' C1' R1' C2'
    numRows: 3,
    numCols: 3,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: ['3', '2', 'M 2', '0', '0', '3', '0', '2', '2'],
    goal: ['M 2', '0', '0', '2', '3', '0', '2', '2', '3'],
    tutorialText: 'mirror_reposition_helptext',
  },
  {
    id: 'exp_mirror_3',
    displayId: 'MR3',
    opt: 6, // R0 R0 R1 R1 MR2 MC0
    numRows: 3,
    numCols: 4,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: ['2', '2', '0', '0', '2', '2', '0', '0', '2', '2', '0', 'M 0'],
    goal: ['M 0', '0', '2', '2', '0', '0', '2', '2', '0', '0', '2', '2'],
  },
  {
    id: 'exp_mirror_4',
    displayId: 'MR4',
    opt: 7, // MR0 C1 C3 R1' C1' C3' R1
    numRows: 3,
    numCols: 4,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: ['18', '12', '6', 'M 2', '18', '12', '6', '0', '0', '6', '12', '18'],
    goal: ['M 2', '6', '12', '18', '0', '6', '12', '18', '0', '6', '12', '18'],
  },
  {
    id: 'exp_mirror_5',
    displayId: 'MR5',
    opt: 6, // MR0 R1 R1 R2 R2 R3'
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: [
      '1', '3', '2', 'M 0',
      '3', '1', '0', '2',
      '3', '1', '0', '2',
      '1', '0', '2', '3',
    ],
    goal: [
      'M 0', '2', '3', '1',
      '0', '2', '3', '1',
      '0', '2', '3', '1',
      '0', '2', '3', '1',
    ],
  },
  {
    id: 'exp_mirror_6',
    displayId: 'MR6',
    opt: 6, // MR0 MR3 MC0 R1' R2' MC0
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
    id: 'exp_mirror_7',
    displayId: 'MR7',
    opt: 7, // C0 R1 C0 MR0 R1 R2 R2
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: [
      '0', '2', '2', 'M 3',
      '2', '2', '2', '0',
      '2', '2', '2', '0',
      '0', '2', '2', 'M 3',
    ],
    goal: [
      'M 3', '2', '2', '2',
      '2', '0', '0', '2',
      '2', '0', '0', '2',
      '2', '2', '2', 'M 3',
    ],
  },
  {
    id: 'exp_mirror_8',
    displayId: 'MR8',
    opt: 8, // MR0 R1 R1 R2 R2 MR3 MC0 MC3
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'MIRROR|MIRROR|NONE',
    initial: [
      'M 2', '2', '0', '0',
      '2', '2', '0', '0',
      '2', '2', '0', '0',
      '2', '2', '0', 'M 0',
    ],
    goal: [
      'M 0', '0', '2', '2',
      '0', '0', '2', '2',
      '0', '0', '2', '2',
      '0', '0', '2', 'M 2',
    ],
  },
];

export function getExperimentalContent(): {
  packs: PackData[];
  levels: Record<string, LevelData>;
} {
  const heavy = buildExperimentalPack('exp_heavy', 'Heavy (Experimental)', HEAVY_SPECS);
  const mirror = buildExperimentalPack('exp_mirror', 'Mirror (Experimental)', MIRROR_SPECS);
  return {
    packs: [heavy.pack, mirror.pack],
    levels: { ...heavy.levels, ...mirror.levels },
  };
}
