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

// Curated aesthetic Pillar prototype pack (PX1–PX55):
// PX1–PX26: initial calm/symmetric batch (opt 1–10).
// PX27–PX55: expanded medium, hard, and Grandmaster batch (opt 5–14), introducing
// 4x4 & 5x5 Pinwheel pillars, 5x5 Diagonal & Window showcases, and classic named patterns.
// Every level is verified strictly pillar-necessary (pillar_opt < noPillar_opt, nearly all noP = inf).
export const PILLAR_EXPERIMENTAL_SPECS: PrototypeDraftSpec[] = [
  {
    id: 'exp_pillar_s1_intro',
    opt: 1, // S1 intro layout: 1 swipe tunnels yellow <-> blue straight past two pillars (noP: 6)
    numRows: 4,
    numCols: 2,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: ['P', '0', '1', '0', 'P', '0', '2', '0'],
    goal: ['P', '0', '2', '0', 'P', '0', '1', '0'],
    tutorialText: 'pillar_overview_helptext',
  },
  {
    id: 'exp_pillar_s18_big_empty',
    opt: 2, // S18: calm yellow 4x4, 1 corner pillar, 2 gems tunnel cleanly into place (noP: 6)
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: [
      '1', '1', '1', '3',
      '1', '1', '1', '1',
      '1', '1', '1', '1',
      '2', '1', '1', 'P',
    ],
    goal: [
      '1', '1', '1', '1',
      '1', '1', '1', '1',
      '1', '1', '1', '3',
      '1', '1', '2', 'P',
    ],
  },
  {
    id: 'exp_pillar_horseshoe_swap',
    opt: 2, // S2 horseshoe: swap green & yellow across the 2x2 pillar block (noP: 9)
    numRows: 4,
    numCols: 3,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: ['3', '3', '2', 'P', 'P', '2', 'P', 'P', '2', '1', '1', '2'],
    goal: ['1', '1', '2', 'P', 'P', '2', 'P', 'P', '2', '3', '3', '2'],
  },
  {
    id: 'exp_pillar_s9_pinwheel',
    opt: 3, // S9 thin_pinwheel: 1 center pillar turns an 11-move solve into a 3-move tunnel
    numRows: 5,
    numCols: 3,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: ['2', '0', '2', '2', '0', '2', '0', 'P', '3', '2', '3', '2', '2', '3', '2'],
    goal: ['2', '3', '2', '2', '3', '2', '3', 'P', '0', '2', '0', '2', '2', '0', '2'],
  },
  {
    id: 'exp_pillar_heist_ring_5x5',
    opt: 3, // Heist 5x5: smuggle 1 blue gem straight through a symmetric 4-pillar vault (noP: inf)
    numRows: 5,
    numCols: 5,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: [
      '2', '3', '3', '3', '3',
      '3', '3', 'P', '3', '3',
      '3', 'P', '3', 'P', '3',
      '3', '3', 'P', '3', '3',
      '3', '3', '3', '3', '3',
    ],
    goal: [
      '3', '3', '3', '3', '3',
      '3', '3', 'P', '3', '3',
      '3', 'P', '2', 'P', '3',
      '3', '3', 'P', '3', '3',
      '3', '3', '3', '3', '3',
    ],
  },
  {
    id: 'exp_pillar_tower_swap',
    opt: 3, // Tunnel yellow straight up through two stacked center pillars
    numRows: 4,
    numCols: 3,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: ['0', '0', '0', '0', 'P', '0', '0', 'P', '0', '1', '2', '3'],
    goal: ['0', '1', '0', '0', 'P', '0', '0', 'P', '0', '3', '2', '0'],
  },
  {
    id: 'exp_pillar_heist_vault_2gems',
    opt: 4, // Heist 4x4: smuggle red & blue into the symmetric pillar vault (noP: 6)
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: [
      '0', '3', '3', '2',
      '3', 'P', 'P', '3',
      '3', '3', '3', '3',
      '3', 'P', 'P', '3',
    ],
    goal: [
      '3', '3', '3', '3',
      '3', 'P', 'P', '3',
      '3', '2', '0', '3',
      '3', 'P', 'P', '3',
    ],
  },
  {
    id: 'exp_pillar_swap_4_corners',
    opt: 4, // 3x3 center pillar: rotate the 4 corner gems 90 deg (noP: 6)
    numRows: 3,
    numCols: 3,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: ['0', '1', '2', '1', 'P', '1', '3', '1', '0'],
    goal: ['3', '1', '0', '1', 'P', '1', '0', '1', '2'],
  },
  {
    id: 'exp_pillar_diag_3_gems',
    opt: 4, // Classic diag (W6/G5) with 2 symmetric pillars (noP: inf)
    numRows: 3,
    numCols: 3,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: ['0', '2', '3', 'P', '1', '1', '1', '1', 'P'],
    goal: ['1', '1', '3', 'P', '0', '1', '2', '1', 'P'],
  },
  {
    id: 'exp_pillar_preserve_col',
    opt: 4, // G10 preserve_column: only the 2 opposite corners swap (noP: 7)
    numRows: 4,
    numCols: 3,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: ['0', '3', '2', 'P', '3', '2', '2', '3', 'P', '2', '3', '1'],
    goal: ['1', '3', '2', 'P', '3', '2', '2', '3', 'P', '2', '3', '0'],
  },
  {
    id: 'exp_pillar_wall_swap_2',
    opt: 4, // Calm blue 5x3 split by a solid P-P-P bar: swap 2 gems across the wall (noP: inf)
    numRows: 5,
    numCols: 3,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: ['2', '2', '2', '2', '1', '2', 'P', 'P', 'P', '2', '3', '2', '2', '2', '2'],
    goal: ['2', '2', '2', '2', '3', '2', 'P', 'P', 'P', '2', '1', '2', '2', '2', '2'],
  },
  {
    id: 'exp_pillar_cross_rot90',
    opt: 4, // Bold 5x5 Pillar Cross on calm red: rotate 4 inner gems 90 deg (noP: inf)
    numRows: 5,
    numCols: 5,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: [
      '0', '0', 'P', '0', '0',
      '0', '1', 'P', '2', '0',
      'P', 'P', 'P', 'P', 'P',
      '0', '3', 'P', '1', '0',
      '0', '0', 'P', '0', '0',
    ],
    goal: [
      '0', '0', 'P', '0', '0',
      '0', '3', 'P', '1', '0',
      'P', 'P', 'P', 'P', 'P',
      '0', '1', 'P', '2', '0',
      '0', '0', 'P', '0', '0',
    ],
  },
  {
    id: 'exp_pillar_peas_pod',
    opt: 5, // Peas in a Pod 4x4: only 1 <-> 3 swap inside the symmetric pillar pod (noP: 7)
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: [
      '2', '2', '2', '2',
      '0', 'P', 'P', '0',
      '0', '1', '3', '0',
      '0', 'P', 'P', '0',
    ],
    goal: [
      '2', '2', '2', '2',
      '0', 'P', 'P', '0',
      '0', '3', '1', '0',
      '0', 'P', 'P', '0',
    ],
  },
  {
    id: 'exp_pillar_cross_peas',
    opt: 5, // 5x5 Pillar Cross Peas in a Pod: only 1 <-> 3 swap across the center arm (noP: inf)
    numRows: 5,
    numCols: 5,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: [
      '2', '2', 'P', '2', '2',
      '2', '1', 'P', '3', '2',
      'P', 'P', 'P', 'P', 'P',
      '0', '0', 'P', '0', '0',
      '0', '0', 'P', '0', '0',
    ],
    goal: [
      '2', '2', 'P', '2', '2',
      '2', '3', 'P', '1', '2',
      'P', 'P', 'P', 'P', 'P',
      '0', '0', 'P', '0', '0',
      '0', '0', 'P', '0', '0',
    ],
  },
  {
    id: 'exp_pillar_just_2_center',
    opt: 5, // Minimalist calm red 4x4 with 2 diagonal center pillars: swap just 2 inner gems (noP: inf)
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: [
      '0', '0', '0', '0',
      '0', 'P', '1', '0',
      '0', '2', 'P', '0',
      '0', '0', '0', '0',
    ],
    goal: [
      '0', '0', '0', '0',
      '0', 'P', '2', '0',
      '0', '1', 'P', '0',
      '0', '0', '0', '0',
    ],
  },
  {
    id: 'exp_pillar_burger',
    opt: 5, // S23 upside_down_burger: 4 corner pillars cut the 10-move solve in half
    numRows: 4,
    numCols: 3,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: ['P', '1', 'P', '0', '0', '0', '3', '3', '3', 'P', '1', 'P'],
    goal: ['P', '1', 'P', '3', '3', '3', '0', '0', '0', 'P', '1', 'P'],
  },
  {
    id: 'exp_pillar_wide_middle',
    opt: 5, // S29 wide_middle: calm blue 5x5 with 4 corner pillars, green plus -> X (noP: 6)
    numRows: 5,
    numCols: 5,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: [
      'P', '2', '2', '2', 'P',
      '2', '2', '3', '2', '2',
      '2', '3', '3', '3', '2',
      '2', '2', '3', '2', '2',
      'P', '2', '2', '2', 'P',
    ],
    goal: [
      'P', '2', '2', '2', 'P',
      '2', '3', '2', '3', '2',
      '2', '2', '3', '2', '2',
      '2', '3', '2', '3', '2',
      'P', '2', '2', '2', 'P',
    ],
  },
  {
    id: 'exp_pillar_dominoes_a',
    opt: 5, // Dominoes 5x2 with 2 symmetric corner pillars (noP: inf)
    numRows: 5,
    numCols: 2,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: ['P', '0', '1', '1', '2', '2', '1', '1', '0', 'P'],
    goal: ['P', '0', '0', '2', '1', '1', '2', '1', '1', 'P'],
  },
  {
    id: 'exp_pillar_dominoes_swap',
    opt: 6, // Symmetric 5x2 dominoes swap between yellow & blue (diff=4, noP: inf)
    numRows: 5,
    numCols: 2,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: ['0', '0', '1', 'P', '2', '2', 'P', '1', '0', '0'],
    goal: ['0', '0', '2', 'P', '1', '1', 'P', '2', '0', '0'],
  },
  {
    id: 'exp_pillar_icy_river_4x4',
    opt: 6, // Calm red 4x4 icy_river with 4 anti-diagonal pillars (diff=4, noP: inf)
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: [
      '1', '0', '0', 'P',
      '0', '2', 'P', '0',
      '0', 'P', '1', '0',
      'P', '0', '0', '2',
    ],
    goal: [
      '2', '0', '0', 'P',
      '0', '1', 'P', '0',
      '0', 'P', '2', '0',
      'P', '0', '0', '1',
    ],
  },
  {
    id: 'exp_pillar_icy_river_5x5',
    opt: 7, // Grand 5x5 icy_river with anti-diagonal pillar line (diff=4, noP: inf)
    numRows: 5,
    numCols: 5,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: [
      '1', '0', '0', '0', 'P',
      '0', '2', '0', 'P', '0',
      '0', '0', 'P', '0', '0',
      '0', 'P', '0', '1', '0',
      'P', '0', '0', '0', '2',
    ],
    goal: [
      '2', '0', '0', '0', 'P',
      '0', '1', '0', 'P', '0',
      '0', '0', 'P', '0', '0',
      '0', 'P', '0', '2', '0',
      'P', '0', '0', '0', '1',
    ],
  },
  {
    id: 'exp_pillar_four_gems_ring',
    opt: 7, // Calm red 4x4 with 2x2 center pillar: swap 2 pairs of hugging gems (diff=4, noP: 8)
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: [
      '0', '1', '0', '0',
      '0', 'P', 'P', '2',
      '2', 'P', 'P', '0',
      '0', '0', '1', '0',
    ],
    goal: [
      '0', '2', '0', '0',
      '0', 'P', 'P', '1',
      '1', 'P', 'P', '0',
      '0', '0', '2', '0',
    ],
  },
  {
    id: 'exp_pillar_swap_sides',
    opt: 8, // S21 swap_sides: calm green 5x4 with 4 corner pillars, swap the 2 side strips (noP: 9)
    numRows: 5,
    numCols: 4,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: [
      'P', '3', '3', 'P',
      '1', '3', '3', '0',
      '1', '3', '3', '0',
      '1', '3', '3', '0',
      'P', '3', '3', 'P',
    ],
    goal: [
      'P', '3', '3', 'P',
      '0', '3', '3', '1',
      '0', '3', '3', '1',
      '0', '3', '3', '1',
      'P', '3', '3', 'P',
    ],
  },
  {
    id: 'exp_pillar_spread_4_gems',
    opt: 8, // Calm green 5x5 with 5-pillar X: expand 4 red gems out to the 4 corners (noP: inf)
    numRows: 5,
    numCols: 5,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: [
      '3', '3', '3', '3', '3',
      '3', 'P', '0', 'P', '3',
      '3', '0', 'P', '0', '3',
      '3', 'P', '0', 'P', '3',
      '3', '3', '3', '3', '3',
    ],
    goal: [
      '0', '3', '3', '3', '0',
      '3', 'P', '3', 'P', '3',
      '3', '3', 'P', '3', '3',
      '3', 'P', '3', 'P', '3',
      '0', '3', '3', '3', '0',
    ],
  },
  {
    id: 'exp_pillar_diag_swap_tri',
    opt: 8, // Clean 2-color 4x4 swap_triangles across 4 diagonal pillars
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
    id: 'exp_pillar_two_fish',
    opt: 10, // Iconic 5x5 two_fish (W33/C24/EW3) with 4 symmetric pillar eyes (noP: 11)
    numRows: 5,
    numCols: 5,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: [
      '2', '2', '0', '0', '0',
      '2', 'P', '2', 'P', '0',
      '0', '2', '0', '2', '0',
      '0', 'P', '2', 'P', '2',
      '0', '0', '0', '2', '2',
    ],
    goal: [
      '0', '0', '2', '2', '2',
      '0', 'P', '0', 'P', '2',
      '2', '0', '0', '0', '2',
      '2', 'P', '0', 'P', '0',
      '2', '2', '2', '0', '0',
    ],
  },
  // --- Expanded Batch: Medium (PX27–PX37), Hard (PX38–PX49), Grandmaster (PX50–PX55) ---
  {
    id: 'exp_pillar_pin4_swap_2',
    opt: 5, // 4x4 Pinwheel intro: calm green, only 2 inner gems swap (diff=2, noP: inf)
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: [
      '3', 'P', '3', '3',
      '3', '0', '1', 'P',
      'P', '2', '0', '3',
      '3', '3', 'P', '3',
    ],
    goal: [
      '3', 'P', '3', '3',
      '3', '0', '2', 'P',
      'P', '1', '0', '3',
      '3', '3', 'P', '3',
    ],
  },
  {
    id: 'exp_pillar_pin5_plus_to_x',
    opt: 5, // 5x5 Pinwheel: calm blue, green plus turns into green X (noP: inf)
    numRows: 5,
    numCols: 5,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: [
      '2', 'P', '2', '2', '2',
      '2', '2', '3', '2', 'P',
      '2', '3', 'P', '3', '2',
      'P', '2', '3', '2', '2',
      '2', '2', '2', 'P', '2',
    ],
    goal: [
      '2', 'P', '2', '2', '2',
      '2', '3', '2', '3', 'P',
      '2', '2', 'P', '2', '2',
      'P', '3', '2', '3', '2',
      '2', '2', '2', 'P', '2',
    ],
  },
  {
    id: 'exp_pillar_dia5_ring_rot90',
    opt: 6, // 5x5 4-pillar diamond vault: rotate 4 hugging gems 90 deg (diff=4, noP: inf)
    numRows: 5,
    numCols: 5,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: [
      '2', '2', '0', '2', '2',
      '2', '1', 'P', '3', '2',
      '0', 'P', '2', 'P', '0',
      '2', '3', 'P', '1', '2',
      '2', '2', '0', '2', '2',
    ],
    goal: [
      '2', '2', '0', '2', '2',
      '2', '3', 'P', '1', '2',
      '0', 'P', '2', 'P', '0',
      '2', '1', 'P', '3', '2',
      '2', '2', '0', '2', '2',
    ],
  },
  {
    id: 'exp_pillar_pin4_corners_rot90',
    opt: 6, // 4x4 Pinwheel: calm red/green core, swap yellow & blue corners (diff=4, noP: inf)
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: [
      '1', 'P', '0', '2',
      '0', '3', '3', 'P',
      'P', '3', '3', '0',
      '2', '0', 'P', '1',
    ],
    goal: [
      '2', 'P', '0', '1',
      '0', '3', '3', 'P',
      'P', '3', '3', '0',
      '1', '0', 'P', '2',
    ],
  },
  {
    id: 'exp_pillar_3x3_diag_swap',
    opt: 7, // 3x3 3-pillar diagonal (all 2-cycles!): transpose the two triangles (noP: inf)
    numRows: 3,
    numCols: 3,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: ['P', '0', '1', '2', 'P', '0', '3', '2', 'P'],
    goal: ['P', '2', '3', '0', 'P', '2', '1', '0', 'P'],
  },
  {
    id: 'exp_pillar_roundabout_5x3',
    opt: 7, // 5x3 Roundabout with 5 pillars: blue & green arcs straighten into side columns (noP: inf)
    numRows: 5,
    numCols: 3,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: ['P', '2', 'P', '2', '0', '2', '0', 'P', '0', '3', '0', '3', 'P', '3', 'P'],
    goal: ['P', '0', 'P', '2', '0', '3', '2', 'P', '3', '2', '0', '3', 'P', '0', 'P'],
  },
  {
    id: 'exp_pillar_4x3_swap_stairs',
    opt: 7, // 4x3 Swap Stairs: pure 2-color staircase invert across 2 corner pillars (noP: inf)
    numRows: 4,
    numCols: 3,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: ['P', '0', '0', '1', '0', '0', '1', '1', '0', '1', '1', 'P'],
    goal: ['P', '1', '1', '0', '1', '1', '0', '0', '1', '0', '0', 'P'],
  },
  {
    id: 'exp_pillar_4x3_burger_deluxe',
    opt: 8, // 4x3 Burger Deluxe: swap BOTH patties AND yellow/blue buns (noP: 10)
    numRows: 4,
    numCols: 3,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: ['P', '1', 'P', '0', '0', '0', '3', '3', '3', 'P', '2', 'P'],
    goal: ['P', '2', 'P', '3', '3', '3', '0', '0', '0', 'P', '1', 'P'],
  },
  {
    id: 'exp_pillar_5x3_staircase',
    opt: 8, // 5x3 Staircase: pure 2-color blue/yellow invert across 3 diagonal pillars (noP: inf)
    numRows: 5,
    numCols: 3,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: ['P', '2', '2', '1', '2', '2', '1', 'P', '2', '1', '1', '2', '1', '1', 'P'],
    goal: ['P', '1', '1', '2', '1', '1', '2', 'P', '1', '2', '2', '1', '2', '2', 'P'],
  },
  {
    id: 'exp_pillar_pin4_compact_corners',
    opt: 8, // 4x4 Pinwheel: pure 2-color, expand 2x2 red core out to the 4 corners (noP: inf)
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: [
      '2', 'P', '2', '2',
      '2', '0', '0', 'P',
      'P', '0', '0', '2',
      '2', '2', 'P', '2',
    ],
    goal: [
      '0', 'P', '2', '0',
      '2', '2', '2', 'P',
      'P', '2', '2', '2',
      '0', '2', 'P', '0',
    ],
  },
  {
    id: 'exp_pillar_4x3_not_equals',
    opt: 8, // 4x3 Not Equals: invert top/bottom bars & middle pair across 2 side pillars (noP: inf)
    numRows: 4,
    numCols: 3,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: ['0', '0', '0', 'P', '1', '2', '2', '1', 'P', '3', '3', '3'],
    goal: ['3', '3', '3', 'P', '2', '1', '1', '2', 'P', '0', '0', '0'],
  },
  {
    id: 'exp_pillar_4x3_keep_bottom',
    opt: 9, // 4x3 Keep Bottom Stripe: preserve green base while transposing across 3 pillars (noP: inf)
    numRows: 4,
    numCols: 3,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: ['P', '0', '0', '1', 'P', '1', '2', '2', 'P', '3', '3', '3'],
    goal: ['P', '1', '2', '0', 'P', '2', '0', '1', 'P', '3', '3', '3'],
  },
  {
    id: 'exp_pillar_k2s_4x4_diag',
    opt: 9, // 4x4 Keep Two Stripes: preserve green L-frame while transposing inner stripes (noP: inf)
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: [
      '3', 'P', '0', '0',
      '3', '1', 'P', '1',
      '3', '2', '2', 'P',
      '3', '3', '3', '3',
    ],
    goal: [
      '3', 'P', '1', '2',
      '3', '0', 'P', '2',
      '3', '0', '1', 'P',
      '3', '3', '3', '3',
    ],
  },
  {
    id: 'exp_pillar_diag4_L_wings',
    opt: 9, // 4x4 Diagonal 4-pillar: calm blue, yellow & red corner L-wings swap (diff=6, noP: inf)
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: [
      'P', '2', '1', '1',
      '2', 'P', '2', '1',
      '0', '2', 'P', '2',
      '0', '0', '2', 'P',
    ],
    goal: [
      'P', '2', '0', '0',
      '2', 'P', '2', '0',
      '1', '2', 'P', '2',
      '1', '1', '2', 'P',
    ],
  },
  {
    id: 'exp_pillar_cross5_inner_outer',
    opt: 9, // 5x5 Pillar Cross: calm green, swap blue outer & yellow inner corners (9-move palindrome, noP: inf)
    numRows: 5,
    numCols: 5,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: [
      '2', '3', 'P', '3', '2',
      '3', '1', 'P', '1', '3',
      'P', 'P', 'P', 'P', 'P',
      '3', '1', 'P', '1', '3',
      '2', '3', 'P', '3', '2',
    ],
    goal: [
      '1', '3', 'P', '3', '1',
      '3', '2', 'P', '2', '3',
      'P', 'P', 'P', 'P', 'P',
      '3', '2', 'P', '2', '3',
      '1', '3', 'P', '3', '1',
    ],
  },
  {
    id: 'exp_pillar_5x4_6p_swap_bars',
    opt: 9, // 5x4 6-pillar Vault: swap yellow & blue bars across center pillars (9-move palindrome, noP: inf)
    numRows: 5,
    numCols: 4,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: [
      'P', '0', '0', 'P',
      '1', '1', '1', '1',
      '3', 'P', 'P', '3',
      '2', '2', '2', '2',
      'P', '0', '0', 'P',
    ],
    goal: [
      'P', '0', '0', 'P',
      '2', '2', '2', '2',
      '3', 'P', 'P', '3',
      '1', '1', '1', '1',
      'P', '0', '0', 'P',
    ],
  },
  {
    id: 'exp_pillar_quad_stripe_2p',
    opt: 9, // 4x4 Quad Stripe: classic 4-stripe transpose with 2 center-diagonal pillars (noP: inf)
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: [
      '0', '0', '0', '0',
      '1', 'P', '1', '1',
      '2', '2', 'P', '2',
      '3', '3', '3', '3',
    ],
    goal: [
      '0', '1', '2', '3',
      '0', 'P', '2', '3',
      '0', '1', 'P', '3',
      '0', '1', '2', '3',
    ],
  },
  {
    id: 'exp_pillar_pin4_inner_outer',
    opt: 10, // 4x4 Pinwheel: calm red, swap 4 yellow corners with 2x2 blue center (diff=8, noP: inf)
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: [
      '1', 'P', '0', '1',
      '0', '2', '2', 'P',
      'P', '2', '2', '0',
      '1', '0', 'P', '1',
    ],
    goal: [
      '2', 'P', '0', '2',
      '0', '1', '1', 'P',
      'P', '1', '1', '0',
      '2', '0', 'P', '2',
    ],
  },
  {
    id: 'exp_pillar_diag5_corner_L',
    opt: 10, // 5x5 Anti-Diagonal 5-pillar: calm red, only 2 corner L-wings swap (diff=6, noP: inf)
    numRows: 5,
    numCols: 5,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: [
      '1', '1', '0', '0', 'P',
      '1', '0', '0', 'P', '0',
      '0', '0', 'P', '0', '0',
      '0', 'P', '0', '0', '2',
      'P', '0', '0', '2', '2',
    ],
    goal: [
      '2', '2', '0', '0', 'P',
      '2', '0', '0', 'P', '0',
      '0', '0', 'P', '0', '0',
      '0', 'P', '0', '0', '1',
      'P', '0', '0', '1', '1',
    ],
  },
  {
    id: 'exp_pillar_win5_plus_to_corners',
    opt: 10, // 5x5 5-pillar X: pure 2-color, red cross explodes into 4 red corner-bars (noP: inf)
    numRows: 5,
    numCols: 5,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: [
      '2', '2', '0', '2', '2',
      '2', 'P', '0', 'P', '2',
      '0', '0', 'P', '0', '0',
      '2', 'P', '0', 'P', '2',
      '2', '2', '0', '2', '2',
    ],
    goal: [
      '0', '0', '2', '0', '0',
      '2', 'P', '2', 'P', '2',
      '2', '2', 'P', '2', '2',
      '2', 'P', '2', 'P', '2',
      '0', '0', '2', '0', '0',
    ],
  },
  {
    id: 'exp_pillar_pin5_big_corners_rot90',
    opt: 10, // 5x5 Pinwheel: calm 3 colors, red & green big corners rotate 90 deg (noP: inf)
    numRows: 5,
    numCols: 5,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: [
      '0', 'P', '2', '3', '3',
      '0', '0', '2', '3', 'P',
      '2', '2', 'P', '2', '2',
      'P', '3', '2', '0', '0',
      '3', '3', '2', 'P', '0',
    ],
    goal: [
      '3', 'P', '2', '0', '0',
      '3', '3', '2', '0', 'P',
      '2', '2', 'P', '2', '2',
      'P', '0', '2', '3', '3',
      '0', '0', '2', 'P', '3',
    ],
  },
  {
    id: 'exp_pillar_mid2_quad_swap',
    opt: 11, // 4x4 2-pillar Diagonal Mirror: calm 3 colors, blue & green 2x2 blocks swap (diff=8, noP: inf)
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: [
      '0', '0', '2', '2',
      '0', 'P', '2', '2',
      '3', '3', 'P', '0',
      '3', '3', '0', '0',
    ],
    goal: [
      '0', '0', '3', '3',
      '0', 'P', '3', '3',
      '2', '2', 'P', '0',
      '2', '2', '0', '0',
    ],
  },
  {
    id: 'exp_pillar_pin5_half_flip',
    opt: 11, // 5x5 Pinwheel: pure 2-color yin-yang half-board 180 flip (noP: inf)
    numRows: 5,
    numCols: 5,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: [
      '0', 'P', '0', '0', '0',
      '0', '0', '0', '0', 'P',
      '0', '0', 'P', '2', '2',
      'P', '2', '2', '2', '2',
      '2', '2', '2', 'P', '2',
    ],
    goal: [
      '2', 'P', '2', '2', '2',
      '2', '2', '2', '2', 'P',
      '2', '2', 'P', '0', '0',
      'P', '0', '0', '0', '0',
      '0', '0', '0', 'P', '0',
    ],
  },
  {
    id: 'exp_pillar_diag5_big_tri',
    opt: 12, // 5x5 Grand Swap Triangles: pure 2-color red & blue triangles swap across 5 pillars (noP: inf)
    numRows: 5,
    numCols: 5,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: [
      '0', '0', '0', '0', 'P',
      '0', '0', '0', 'P', '2',
      '0', '0', 'P', '2', '2',
      '0', 'P', '2', '2', '2',
      'P', '2', '2', '2', '2',
    ],
    goal: [
      '2', '2', '2', '2', 'P',
      '2', '2', '2', 'P', '0',
      '2', '2', 'P', '0', '0',
      '2', 'P', '0', '0', '0',
      'P', '0', '0', '0', '0',
    ],
  },
  {
    id: 'exp_pillar_pin5_inner_outer',
    opt: 12, // 5x5 Pinwheel: calm blue, 4 red outer corners swap with 4 yellow inner gems (diff=8, noP: inf)
    numRows: 5,
    numCols: 5,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: [
      '0', 'P', '2', '2', '0',
      '2', '1', '2', '1', 'P',
      '2', '2', 'P', '2', '2',
      'P', '1', '2', '1', '2',
      '0', '2', '2', 'P', '0',
    ],
    goal: [
      '1', 'P', '2', '2', '1',
      '2', '0', '2', '0', 'P',
      '2', '2', 'P', '2', '2',
      'P', '0', '2', '0', '2',
      '1', '2', '2', 'P', '1',
    ],
  },
  {
    id: 'exp_pillar_pin5_swap_2_corners',
    opt: 12, // 5x5 Pinwheel Grandmaster: only yellow & green corners swap — diff=6, opt=12, noP: inf!
    numRows: 5,
    numCols: 5,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: [
      '0', 'P', '2', '1', '1',
      '0', '0', '2', '1', 'P',
      '2', '2', 'P', '2', '2',
      'P', '3', '2', '0', '0',
      '3', '3', '2', 'P', '0',
    ],
    goal: [
      '0', 'P', '2', '3', '3',
      '0', '0', '2', '3', 'P',
      '2', '2', 'P', '2', '2',
      'P', '1', '2', '0', '0',
      '1', '1', '2', 'P', '0',
    ],
  },
  {
    id: 'exp_pillar_pin4_ai_180',
    opt: 12, // 4x4 Pinwheel AI 180: classic 4 quadrants rotate 180 deg across 4 pinwheel pillars (noP: inf)
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: [
      '0', 'P', '1', '1',
      '0', '0', '1', 'P',
      'P', '2', '3', '3',
      '2', '2', 'P', '3',
    ],
    goal: [
      '3', 'P', '2', '2',
      '3', '3', '2', 'P',
      'P', '1', '0', '0',
      '1', '1', 'P', '0',
    ],
  },
  {
    id: 'exp_pillar_diag5_tri_corners',
    opt: 13, // 5x5 Grand Swap Triangles + Gems: swap green/blue triangles & yellow/red corners (noP: inf)
    numRows: 5,
    numCols: 5,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: [
      '1', '3', '3', '3', 'P',
      '3', '3', '3', 'P', '2',
      '3', '3', 'P', '2', '2',
      '3', 'P', '2', '2', '2',
      'P', '2', '2', '2', '0',
    ],
    goal: [
      '0', '2', '2', '2', 'P',
      '2', '2', '2', 'P', '3',
      '2', '2', 'P', '3', '3',
      '2', 'P', '3', '3', '3',
      'P', '3', '3', '3', '1',
    ],
  },
  {
    id: 'exp_pillar_mid2_ai_180',
    opt: 14, // 4x4 AI 180 Grandmaster: classic 4 quadrants rotate 180 deg around 2 center pillars (noP: inf)
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: [
      '0', '0', '1', '1',
      '0', 'P', '1', '1',
      '2', '2', 'P', '3',
      '2', '2', '3', '3',
    ],
    goal: [
      '3', '3', '2', '2',
      '3', 'P', '2', '2',
      '1', '1', 'P', '0',
      '1', '1', '0', '0',
    ],
  },
];
