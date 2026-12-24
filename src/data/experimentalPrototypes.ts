interface PrototypeDraftSpec {
  id: string;
  opt: number;
  numRows: number;
  numCols: number;
  moveFactorySpec: string;
  initial: string[];
  goal: string[];
  tutorialText?: string;
}

// Experimental Pillar prototype pack (PX1–PX34):
// Stationary pillar arches stay fixed while other dice in the lane tunnel straight through them.
// Covers single pillars, diagonals, knight's-move 3-cycles, 2x2 center blocks, corner pillars,
// H-walls, and locked horizontal stone gates ([P, x, P]).
export const PILLAR_EXPERIMENTAL_SPECS: PrototypeDraftSpec[] = [
  {
    id: 'exp_pillar_intro_leap',
    opt: 1, // 1-move aha! Swiping Row 1 leaps blue <-> green through the center pillar
    numRows: 3,
    numCols: 3,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: ['0', '0', '0', '2', 'P', '3', '0', '0', '0'],
    goal: ['0', '0', '0', '3', 'P', '2', '0', '0', '0'],
    tutorialText: 'pillar_overview_helptext',
  },
  {
    id: 'exp_pillar_tower_swap',
    opt: 3, // Tunnel yellow straight up through two stacked pillars
    numRows: 4,
    numCols: 3,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: ['0', '0', '0', '0', 'P', '0', '0', 'P', '0', '1', '2', '3'],
    goal: ['0', '1', '0', '0', 'P', '0', '0', 'P', '0', '3', '2', '0'],
  },
  {
    id: 'exp_pillar_stack_up',
    opt: 3, // 4x2 staggered pillars lock rows 1 & 2 horizontally while cols tunnel through
    numRows: 4,
    numCols: 2,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: ['0', '1', '2', 'P', 'P', '3', '0', '1'],
    goal: ['0', '0', '1', 'P', 'P', '1', '2', '3'],
  },
  {
    id: 'exp_pillar_diag_rot180',
    opt: 3, // 3 diagonal pillars turn every row & col into a 2-cycle swap
    numRows: 3,
    numCols: 3,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: ['P', '1', '2', '0', 'P', '2', '0', '1', 'P'],
    goal: ['P', '2', '1', '2', 'P', '0', '1', '0', 'P'],
  },
  {
    id: 'exp_pillar_center_corners',
    opt: 4, // Center pillar creates 2-cycles on Row 1 and Col 1
    numRows: 3,
    numCols: 3,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: ['0', '1', '2', '1', 'P', '1', '3', '1', '0'],
    goal: ['2', '1', '0', '1', 'P', '1', '0', '1', '3'],
  },
  {
    id: 'exp_pillar_paperclip',
    opt: 4, // Paperclip with 3 center-spine pillars
    numRows: 5,
    numCols: 3,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: ['0', '0', '3', '0', 'P', '2', '3', 'P', '3', '2', 'P', '0', '3', '0', '0'],
    goal: ['0', '0', '3', '0', 'P', '3', '2', 'P', '2', '3', 'P', '0', '3', '0', '0'],
  },
  {
    id: 'exp_pillar_side_gates',
    opt: 4, // Double stone gates [P,x,P] lock middle rows horizontally while side cols swap
    numRows: 4,
    numCols: 3,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: ['0', '1', '2', 'P', '0', 'P', 'P', '2', 'P', '2', '1', '0'],
    goal: ['2', '1', '0', 'P', '2', 'P', 'P', '0', 'P', '0', '1', '2'],
  },
  {
    id: 'exp_pillar_gate_swap',
    opt: 5, // Single stone gate [P,2,P]: detour 1 & 3 into a side column to leapfrog the gate
    numRows: 3,
    numCols: 3,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: ['0', '1', '0', 'P', '2', 'P', '0', '3', '0'],
    goal: ['0', '3', '0', 'P', '2', 'P', '0', '1', '0'],
  },
  {
    id: 'exp_pillar_gate_swap_rows',
    opt: 5, // Swap entire top & bottom rows while preserving the center gate die
    numRows: 3,
    numCols: 3,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: ['1', '1', '1', 'P', '2', 'P', '3', '3', '3'],
    goal: ['3', '3', '3', 'P', '2', 'P', '1', '1', '1'],
  },
  {
    id: 'exp_pillar_L_rot',
    opt: 5, // Top-left [P,P] locks Row 0 horizontally while Cols 0 & 1 become swaps
    numRows: 3,
    numCols: 3,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: ['P', 'P', '0', '1', '2', '3', '1', '2', '3'],
    goal: ['P', 'P', '3', '2', '1', '0', '2', '1', '3'],
  },
  {
    id: 'exp_pillar_swap_inner',
    opt: 5, // Tunnel two inner gems past diagonal pillars on 4x4
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: [
      '0', '0', '0', '0',
      '0', '1', 'P', '0',
      '0', 'P', '2', '0',
      '0', '0', '0', '0',
    ],
    goal: [
      '0', '0', '0', '0',
      '0', '2', 'P', '0',
      '0', 'P', '1', '0',
      '0', '0', '0', '0',
    ],
  },
  {
    id: 'exp_pillar_swap_stairs',
    opt: 5, // Classic swap_stairs with two center pillars
    numRows: 4,
    numCols: 3,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: ['1', '1', '1', '1', 'P', '2', '1', 'P', '2', '2', '2', '2'],
    goal: ['2', '2', '2', '2', 'P', '1', '2', 'P', '1', '1', '1', '1'],
  },
  {
    id: 'exp_pillar_quad_hstripe',
    opt: 5, // Quad horizontal stripe with two center pillars
    numRows: 4,
    numCols: 3,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: ['0', '0', '0', '0', 'P', '0', '1', 'P', '1', '1', '1', '1'],
    goal: ['0', '0', '0', '1', 'P', '1', '0', 'P', '0', '1', '1', '1'],
  },
  {
    id: 'exp_pillar_pinwheel_gates',
    opt: 5, // Pinwheel with double stone gates
    numRows: 5,
    numCols: 3,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: ['2', '0', '2', 'P', '0', 'P', '0', '2', '3', 'P', '3', 'P', '2', '3', '2'],
    goal: ['2', '3', '2', 'P', '3', 'P', '3', '2', '0', 'P', '0', 'P', '2', '0', '2'],
  },
  {
    id: 'exp_pillar_diag_stripes',
    opt: 6, // Two diagonal corner pillars on 3x3 stripes
    numRows: 3,
    numCols: 3,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: ['P', '0', '0', '1', '1', '1', '2', '2', 'P'],
    goal: ['P', '1', '2', '0', '1', '2', '0', '1', 'P'],
  },
  {
    id: 'exp_pillar_3p_diag_stripes',
    opt: 6, // Three diagonal pillars on 3x3 stripes (every lane is a 2-cycle)
    numRows: 3,
    numCols: 3,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: ['P', '0', '0', '1', 'P', '1', '2', '2', 'P'],
    goal: ['P', '1', '2', '0', 'P', '2', '0', '1', 'P'],
  },
  {
    id: 'exp_pillar_zig_5x2',
    opt: 6, // 5x2 with 3 staggered pillars locking rows 0, 2, 4 horizontally
    numRows: 5,
    numCols: 2,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: ['0', 'P', '1', '2', 'P', '3', '2', '1', '0', 'P'],
    goal: ['3', 'P', '2', '1', 'P', '0', '1', '2', '0', 'P'],
  },
  {
    id: 'exp_pillar_inner_rot90',
    opt: 6, // 2x2 center pillar block: middle lanes become edge-to-edge swaps
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: [
      '0', '0', '0', '0',
      '0', 'P', 'P', '0',
      '2', 'P', 'P', '2',
      '2', '2', '2', '2',
    ],
    goal: [
      '0', '0', '2', '2',
      '0', 'P', 'P', '2',
      '0', 'P', 'P', '2',
      '0', '0', '2', '2',
    ],
  },
  {
    id: 'exp_pillar_stratego_gates',
    opt: 6, // Stratego with double stone gates
    numRows: 5,
    numCols: 3,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: ['0', '3', '2', 'P', '3', 'P', '0', '3', '2', 'P', '3', 'P', '0', '3', '2'],
    goal: ['2', '3', '0', 'P', '3', 'P', '2', '3', '0', 'P', '3', 'P', '2', '3', '0'],
  },
  {
    id: 'exp_pillar_knight_stripes',
    opt: 7, // 4 knight's-move pillars: every row and col becomes a 3-cycle!
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: [
      '0', 'P', '0', '0',
      '1', '1', '1', 'P',
      'P', '2', '2', '2',
      '3', '3', 'P', '3',
    ],
    goal: [
      '0', 'P', '2', '3',
      '0', '1', '2', 'P',
      'P', '1', '2', '3',
      '0', '1', 'P', '3',
    ],
  },
  {
    id: 'exp_pillar_twin_gates',
    opt: 7, // Twin staggered 3-pillar stone walls locking rows 1 & 2 horizontally
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: [
      '0', '1', '2', '3',
      'P', '0', 'P', 'P',
      'P', 'P', '3', 'P',
      '3', '2', '1', '0',
    ],
    goal: [
      '3', '2', '1', '0',
      'P', '3', 'P', 'P',
      'P', 'P', '0', 'P',
      '0', '1', '2', '3',
    ],
  },
  {
    id: 'exp_pillar_cross_gates_5x3',
    opt: 7, // 5-pillar cross gate on 5x3
    numRows: 5,
    numCols: 3,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: ['0', '0', '0', 'P', '1', 'P', '2', 'P', '2', 'P', '3', 'P', '0', '0', '0'],
    goal: ['0', '0', '0', 'P', '3', 'P', '0', 'P', '0', 'P', '1', 'P', '2', '0', '2'],
  },
  {
    id: 'exp_pillar_gate_mid_swap',
    opt: 8, // Stacked gates [P,1,P] / [P,2,P]: swap top/bottom rows & middle gate dice
    numRows: 4,
    numCols: 3,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: ['0', '0', '0', 'P', '1', 'P', 'P', '2', 'P', '3', '3', '3'],
    goal: ['3', '3', '3', 'P', '2', 'P', 'P', '1', 'P', '0', '0', '0'],
  },
  {
    id: 'exp_pillar_corners_stripes',
    opt: 8, // 4 corner pillars: outer lanes become 2-cycles; transpose stripes
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: [
      'P', '0', '0', 'P',
      '1', '1', '1', '1',
      '2', '2', '2', '2',
      'P', '3', '3', 'P',
    ],
    goal: [
      'P', '1', '2', 'P',
      '0', '1', '2', '3',
      '0', '1', '2', '3',
      'P', '1', '2', 'P',
    ],
  },
  {
    id: 'exp_pillar_diag_quad_stripe',
    opt: 8, // 4 diagonal pillars on quad_stripe (symmetric 8-move transpose!)
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: [
      'P', '0', '0', '0',
      '1', 'P', '1', '1',
      '2', '2', 'P', '2',
      '3', '3', '3', 'P',
    ],
    goal: [
      'P', '1', '2', '3',
      '0', 'P', '2', '3',
      '0', '1', 'P', '3',
      '0', '1', '2', 'P',
    ],
  },
  {
    id: 'exp_pillar_inner_stripes',
    opt: 8, // 2x2 center pillar: transpose stripes around the center block
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: [
      '0', '0', '0', '0',
      '1', 'P', 'P', '1',
      '2', 'P', 'P', '2',
      '3', '3', '3', '3',
    ],
    goal: [
      '0', '1', '2', '3',
      '0', 'P', 'P', '3',
      '0', 'P', 'P', '3',
      '0', '1', '2', '3',
    ],
  },
  {
    id: 'exp_pillar_diag_swap_tri',
    opt: 8, // 4 diagonal pillars: swap_triangles with 3-cycles everywhere
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: [
      'P', '3', '3', '3',
      '2', 'P', '3', '3',
      '2', '2', 'P', '3',
      '2', '2', '2', 'P',
    ],
    goal: [
      'P', '2', '2', '2',
      '3', 'P', '2', '2',
      '3', '3', 'P', '2',
      '3', '3', '3', 'P',
    ],
  },
  {
    id: 'exp_pillar_stratego_2p',
    opt: 8, // Stratego with 2 center-column pillars
    numRows: 5,
    numCols: 3,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: ['0', '3', '2', '0', 'P', '2', '0', '3', '2', '0', 'P', '2', '0', '3', '2'],
    goal: ['2', '3', '0', '2', 'P', '0', '2', '3', '0', '2', 'P', '0', '2', '3', '0'],
  },
  {
    id: 'exp_pillar_keep_bot_3p',
    opt: 9, // keep_bottom_stripe with 3 diagonal pillars
    numRows: 4,
    numCols: 3,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: ['P', '0', '0', '1', 'P', '1', '2', '2', 'P', '3', '3', '3'],
    goal: ['P', '1', '2', '0', 'P', '2', '0', '1', 'P', '3', '3', '3'],
  },
  {
    id: 'exp_pillar_knight_swap_tri',
    opt: 9, // 4 knight's-move pillars on swap_triangles
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: [
      '0', 'P', '3', '3',
      '2', '0', '3', 'P',
      'P', '2', '0', '3',
      '2', '2', 'P', '0',
    ],
    goal: [
      '0', 'P', '2', '2',
      '3', '0', '2', 'P',
      'P', '3', '0', '2',
      '3', '3', 'P', '0',
    ],
  },
  {
    id: 'exp_pillar_quad_rot90',
    opt: 9, // Rotate 4 colored quadrants 90 deg around the 2x2 center pillar
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: [
      '0', '0', '1', '1',
      '0', 'P', 'P', '1',
      '2', 'P', 'P', '3',
      '2', '2', '3', '3',
    ],
    goal: [
      '2', '2', '0', '0',
      '2', 'P', 'P', '0',
      '3', 'P', 'P', '1',
      '3', '3', '1', '1',
    ],
  },
  {
    id: 'exp_pillar_corners_quads_90',
    opt: 9, // Rotate 4 colored quadrants 90 deg with 4 corner pillars
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: [
      'P', '0', '1', 'P',
      '0', '0', '1', '1',
      '2', '2', '3', '3',
      'P', '2', '3', 'P',
    ],
    goal: [
      'P', '2', '0', 'P',
      '2', '2', '0', '0',
      '3', '3', '1', '1',
      'P', '3', '1', 'P',
    ],
  },
  {
    id: 'exp_pillar_cross_quads',
    opt: 12, // 180-deg flip of all 4 quadrants around the 2x2 center pillar
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: [
      '0', '0', '1', '1',
      '0', 'P', 'P', '1',
      '2', 'P', 'P', '3',
      '2', '2', '3', '3',
    ],
    goal: [
      '3', '3', '2', '2',
      '3', 'P', 'P', '2',
      '1', 'P', 'P', '0',
      '1', '1', '0', '0',
    ],
  },
  {
    id: 'exp_pillar_H_wall_swap',
    opt: 12, // 180-deg flip of 4 quadrants with H-wall side pillars
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: [
      '0', '0', '1', '1',
      'P', '0', '1', 'P',
      'P', '2', '3', 'P',
      '2', '2', '3', '3',
    ],
    goal: [
      '3', '3', '2', '2',
      'P', '3', '2', 'P',
      'P', '1', '0', 'P',
      '1', '1', '0', '0',
    ],
  },
];
