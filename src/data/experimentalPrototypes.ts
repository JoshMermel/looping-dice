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

// Curated Pillar prototype pack (PX1–PX45):
// - PX1–PX29: Keepers & potential picks from earlier rounds.
// - PX30–PX39: Keepers from dense-pillar architectures (Bridge, Figure-8, Switchyard, Ladder, Arena, Airlock, Big-X).
// - PX40–PX45: 6 follow-up variants (Ladder gates/endpoints, tip-forcing Diamond Arena designs, Big-X diagonal transpose).
export const PILLAR_EXPERIMENTAL_SPECS: PrototypeDraftSpec[] = [
  // =========================================================================
  // KEEPERS & POTENTIAL (PX1–PX29)
  // =========================================================================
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
    id: 'exp_pillar_diag_3_gems',
    opt: 4, // Classic diag (W6/G5) with 2 pillars (noP: inf)
    numRows: 3,
    numCols: 3,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: ['0', '2', '3', 'P', '1', '1', '1', '1', 'P'],
    goal: ['1', '1', '3', 'P', '0', '1', '2', '1', 'P'],
  },
  {
    id: 'exp_pillar_pin4_swap_2',
    opt: 5, // Calm green 4x4, only 2 inner gems swap (diff=2, noP: inf)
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
    id: 'exp_pillar_box4_coupled_bar',
    opt: 5, // 4x4 2x2 center pillar: tunnel green bar & flip corners simultaneously (noP: 10, gray: 8)
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: [
      '1', '3', '3', '2',
      '0', 'P', 'P', '0',
      '0', 'P', 'P', '0',
      '2', '0', '0', '1',
    ],
    goal: [
      '2', '0', '0', '1',
      '0', 'P', 'P', '0',
      '0', 'P', 'P', '0',
      '1', '3', '3', '2',
    ],
  },
  {
    id: 'exp_pillar_burger_swap_sides',
    opt: 5, // 4x3 4-corner pillars: swap side pairs via R1 C0 R1 C2' R1 (diff=4, noP: 8, gray: 7)
    numRows: 4,
    numCols: 3,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: ['P', '2', 'P', '1', '0', '3', '1', '0', '3', 'P', '2', 'P'],
    goal: ['P', '2', 'P', '3', '0', '1', '3', '0', '1', 'P', '2', 'P'],
  },
  {
    id: 'exp_pillar_mid2_coupled_2',
    opt: 5, // 4x4 2 center-diag pillars: flip yellow corners & swap inner pair simultaneously (noP: inf, gray: 8)
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: [
      '1', '0', '0', '0',
      '0', 'P', '2', '0',
      '0', '3', 'P', '0',
      '0', '0', '0', '1',
    ],
    goal: [
      '0', '0', '0', '1',
      '0', 'P', '3', '0',
      '0', '2', 'P', '0',
      '1', '0', '0', '0',
    ],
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
    opt: 6, // Calm red/green core, swap yellow & blue corners (diff=4, 8 easy / 6 tricky, noP: inf)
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
    id: 'exp_pillar_win4_inner_edges',
    opt: 6, // 5x5 4-eye window: calm blue, only the 4 inner gems between eyes swap (diff=4, noP: 8, gray: 8)
    numRows: 5,
    numCols: 5,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: [
      '2', '2', '2', '2', '2',
      '2', 'P', '0', 'P', '2',
      '2', '1', '2', '1', '2',
      '2', 'P', '0', 'P', '2',
      '2', '2', '2', '2', '2',
    ],
    goal: [
      '2', '2', '2', '2', '2',
      '2', 'P', '1', 'P', '2',
      '2', '0', '2', '0', '2',
      '2', 'P', '1', 'P', '2',
      '2', '2', '2', '2', '2',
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
    id: 'exp_pillar_4x3_burger_deluxe',
    opt: 8, // 4x3 Burger Deluxe: swap BOTH patties AND yellow/blue buns (noP: 10)
    numRows: 4,
    numCols: 3,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: ['P', '1', 'P', '0', '0', '0', '3', '3', '3', 'P', '2', 'P'],
    goal: ['P', '2', 'P', '3', '3', '3', '0', '0', '0', 'P', '1', 'P'],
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
    opt: 9, // 4x4 Keep Two Stripes: preserve green L-frame while transposing inner stripes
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
    id: 'exp_pillar_5x4_6p_swap_bars',
    opt: 9, // 5x4 6-pillar Vault: swap yellow & blue bars across center pillars (noP: inf)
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
    id: 'exp_pillar_5x3_burger_triple',
    opt: 9, // 5x3 Triple-Decker Burger Deluxe: swap buns & red/green patties around blue middle (noP: 12, gray: 11)
    numRows: 5,
    numCols: 3,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: ['P', '1', 'P', '0', '0', '0', '2', '2', '2', '3', '3', '3', 'P', '2', 'P'],
    goal: ['P', '2', 'P', '3', '3', '3', '2', '2', '2', '0', '0', '0', 'P', '1', 'P'],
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
  {
    id: 'exp_pillar_win5_corners_plus',
    opt: 10, // 5x5 5-pillar X: calm green, 4 yellow corners swap with 4 red inner gems (diff=8, noP: inf, gray: >12)
    numRows: 5,
    numCols: 5,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: [
      '1', '3', '3', '3', '1',
      '3', 'P', '0', 'P', '3',
      '3', '0', 'P', '0', '3',
      '3', 'P', '0', 'P', '3',
      '1', '3', '3', '3', '1',
    ],
    goal: [
      '0', '3', '3', '3', '0',
      '3', 'P', '1', 'P', '3',
      '3', '1', 'P', '1', '3',
      '3', 'P', '1', 'P', '3',
      '0', '3', '3', '3', '0',
    ],
  },

  // =========================================================================
  // DENSE-PILLAR KEEPERS & FOLLOW-UPS (PX30–PX45)
  // =========================================================================
  {
    id: 'exp_pillar_bridge8_2gems',
    opt: 6, // 5x4 Twin-Track Bridge (8 pillars): swap blue 2-pip & 4-pip across the R2 bridge (diff=2, noP: inf)
    numRows: 5,
    numCols: 4,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: [
      'P', '8', '0', 'P',
      '0', 'P', 'P', '0',
      '0', '0', '0', '0',
      '0', 'P', 'P', '20',
      'P', '0', '0', 'P',
    ],
    goal: [
      'P', '20', '0', 'P',
      '0', 'P', 'P', '0',
      '0', '0', '0', '0',
      '0', 'P', 'P', '8',
      'P', '0', '0', 'P',
    ],
  },
  {
    id: 'exp_pillar_fig8_2gems',
    opt: 6, // 5x5 Figure-8 Twin Loops (10 pillars): swap 2 opposite corner gems across the two kissing loops (diff=2, noP: inf)
    numRows: 5,
    numCols: 5,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: [
      '1', '2', '2', 'P', 'P',
      '2', 'P', '2', 'P', 'P',
      '2', '2', '3', '2', '2',
      'P', 'P', '2', 'P', '2',
      'P', 'P', '2', '2', '0',
    ],
    goal: [
      '0', '2', '2', 'P', 'P',
      '2', 'P', '2', 'P', 'P',
      '2', '2', '3', '2', '2',
      'P', 'P', '2', 'P', '2',
      'P', 'P', '2', '2', '1',
    ],
  },
  {
    id: 'exp_pillar_switch15_reverse',
    opt: 6, // 5x5 S-Track Switchyard (16 pillars, ONLY 3 legal lanes: R0, C2, R4!): reverse both terminal pairs (noP: inf)
    numRows: 5,
    numCols: 5,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: [
      '1', '2', '0', 'P', 'P',
      'P', 'P', '0', 'P', 'P',
      'P', 'P', '3', 'P', 'P',
      'P', 'P', '0', 'P', 'P',
      'P', 'P', '0', '1', '2',
    ],
    goal: [
      '2', '1', '0', 'P', 'P',
      'P', 'P', '0', 'P', 'P',
      'P', 'P', '3', 'P', 'P',
      'P', 'P', '0', 'P', 'P',
      'P', 'P', '0', '2', '1',
    ],
  },
  {
    id: 'exp_pillar_bridge8_flip_halves',
    opt: 9, // 5x4 Twin-Track Bridge (8 pillars): flip yellow top half with blue bottom half across the red bridge (noP: inf, gray: >12)
    numRows: 5,
    numCols: 4,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: [
      'P', '1', '1', 'P',
      '1', 'P', 'P', '1',
      '0', '0', '0', '0',
      '2', 'P', 'P', '2',
      'P', '2', '2', 'P',
    ],
    goal: [
      'P', '2', '2', 'P',
      '2', 'P', 'P', '2',
      '0', '0', '0', '0',
      '1', 'P', 'P', '1',
      'P', '1', '1', 'P',
    ],
  },
  {
    id: 'exp_pillar_ladder10_swap',
    opt: 9, // 5x5 Staggered Ladder (12 pillars, 6 legal lanes): swap yellow top & green bottom tracks via single-cell gates (noP: inf, gray: >12)
    numRows: 5,
    numCols: 5,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: [
      '1', '1', '1', '1', 'P',
      'P', '0', 'P', 'P', 'P',
      'P', '2', '2', '2', 'P',
      'P', 'P', 'P', '0', 'P',
      'P', '3', '3', '3', '3',
    ],
    goal: [
      '3', '3', '3', '3', 'P',
      'P', '0', 'P', 'P', 'P',
      'P', '2', '2', '2', 'P',
      'P', 'P', 'P', '0', 'P',
      'P', '1', '1', '1', '1',
    ],
  },
  {
    id: 'exp_pillar_arena13_4quad',
    opt: 11, // 5x5 Diamond Arena (13 pillars, 6 lanes): rotate all 4 colored quadrants 90 deg (noP: inf, gray: >12)
    numRows: 5,
    numCols: 5,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: [
      'P', 'P', '0', 'P', 'P',
      'P', '0', '1', '1', 'P',
      '3', '0', 'P', '2', '1',
      'P', '3', '3', '2', 'P',
      'P', 'P', '2', 'P', 'P',
    ],
    goal: [
      'P', 'P', '3', 'P', 'P',
      'P', '3', '0', '0', 'P',
      '2', '3', 'P', '1', '0',
      'P', '2', '2', '1', 'P',
      'P', 'P', '1', 'P', 'P',
    ],
  },
  {
    id: 'exp_pillar_airlock10_smuggle',
    opt: 12, // 5x5 Airlock Checkerboard (10 pillars): calm green, smuggle 4 inner-world gems out to the 4 outer corners (noP: inf, gray: >12)
    numRows: 5,
    numCols: 5,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: [
      '3', 'P', '3', 'P', '3',
      'P', '1', '3', '2', 'P',
      '3', 'P', '3', 'P', '3',
      'P', '2', '3', '1', 'P',
      '3', 'P', '3', 'P', '3',
    ],
    goal: [
      '1', 'P', '3', 'P', '2',
      'P', '3', '3', '3', 'P',
      '3', 'P', '3', 'P', '3',
      'P', '3', '3', '3', 'P',
      '2', 'P', '3', 'P', '1',
    ],
  },
  {
    id: 'exp_pillar_bigx9_rot90',
    opt: 12, // 5x5 9-Pillar Big-X Lattice: rotate all 4 colored wedges 90 deg around the giant X (noP: inf, gray: >12)
    numRows: 5,
    numCols: 5,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: [
      'P', '0', '0', '0', 'P',
      '1', 'P', '0', 'P', '2',
      '1', '1', 'P', '2', '2',
      '1', 'P', '3', 'P', '2',
      'P', '3', '3', '3', 'P',
    ],
    goal: [
      'P', '1', '1', '1', 'P',
      '3', 'P', '1', 'P', '0',
      '3', '3', 'P', '0', '0',
      '3', 'P', '2', 'P', '0',
      'P', '2', '2', '2', 'P',
    ],
  },
  {
    id: 'exp_pillar_bridge8_swap_rails',
    opt: 14, // 5x4 Twin-Track Bridge (8 pillars): pure 2-color full swap of outer red rails & inner blue rails through R2 (noP: inf, gray: >12)
    numRows: 5,
    numCols: 4,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: [
      'P', '2', '2', 'P',
      '0', 'P', 'P', '0',
      '0', '2', '2', '0',
      '0', 'P', 'P', '0',
      'P', '2', '2', 'P',
    ],
    goal: [
      'P', '0', '0', 'P',
      '2', 'P', 'P', '2',
      '2', '0', '0', '2',
      '2', 'P', 'P', '2',
      'P', '0', '0', 'P',
    ],
  },
  {
    id: 'exp_pillar_airlock10_2worlds',
    opt: 14, // 5x5 Airlock Checkerboard (10 pillars): swap 4 outer-world yellow gems with 4 inner-world blue gems (diff=8, noP: inf, gray: >12)
    numRows: 5,
    numCols: 5,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: [
      '1', 'P', '0', 'P', '1',
      'P', '2', '0', '2', 'P',
      '0', 'P', '0', 'P', '0',
      'P', '2', '0', '2', 'P',
      '1', 'P', '0', 'P', '1',
    ],
    goal: [
      '2', 'P', '0', 'P', '2',
      'P', '1', '0', '1', 'P',
      '0', 'P', '0', 'P', '0',
      'P', '1', '0', '1', 'P',
      '2', 'P', '0', 'P', '2',
    ],
  },
  // --- New Follow-Up Variants (PX40–PX45) ---
  {
    id: 'exp_pillar_ladder10_swap_gates',
    opt: 6, // 5x5 Staggered Ladder: swap ONLY the 2 single-cell gate dice while keeping all 3 tracks intact (diff=2, noP: inf)
    numRows: 5,
    numCols: 5,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: [
      '1', '1', '1', '1', 'P',
      'P', '0', 'P', 'P', 'P',
      'P', '2', '2', '2', 'P',
      'P', 'P', 'P', '3', 'P',
      'P', '1', '1', '1', '1',
    ],
    goal: [
      '1', '1', '1', '1', 'P',
      'P', '3', 'P', 'P', 'P',
      'P', '2', '2', '2', 'P',
      'P', 'P', 'P', '0', 'P',
      'P', '1', '1', '1', '1',
    ],
  },
  {
    id: 'exp_pillar_arena13_caps',
    opt: 7, // 5x5 Diamond Arena (13 pillars): fixed PX31 — yellow & green extend into N/S tips so C2 tunneling is required (noR2C2: inf)
    numRows: 5,
    numCols: 5,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: [
      'P', 'P', '1', 'P', 'P',
      'P', '1', '1', '1', 'P',
      '2', '2', 'P', '2', '2',
      'P', '3', '3', '3', 'P',
      'P', 'P', '3', 'P', 'P',
    ],
    goal: [
      'P', 'P', '3', 'P', 'P',
      'P', '3', '3', '3', 'P',
      '2', '2', 'P', '2', '2',
      'P', '1', '1', '1', 'P',
      'P', 'P', '1', 'P', 'P',
    ],
  },
  {
    id: 'exp_pillar_ladder10_locked_ends',
    opt: 7, // 5x5 Staggered Ladder: swap ONLY the 2 locked-column endpoints (0,0) <-> (4,4) (diff=2, noP: inf)
    numRows: 5,
    numCols: 5,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: [
      '1', '2', '2', '2', 'P',
      'P', '0', 'P', 'P', 'P',
      'P', '2', '2', '2', 'P',
      'P', 'P', 'P', '0', 'P',
      'P', '2', '2', '2', '3',
    ],
    goal: [
      '3', '2', '2', '2', 'P',
      'P', '0', 'P', 'P', 'P',
      'P', '2', '2', '2', 'P',
      'P', 'P', 'P', '0', 'P',
      'P', '2', '2', '2', '1',
    ],
  },
  {
    id: 'exp_pillar_arena13_corners_tips',
    opt: 8, // 5x5 Diamond Arena (13 pillars): pure 2-color, 4 yellow inner corners expand out to the 4 cardinal tips (noR2C2: inf)
    numRows: 5,
    numCols: 5,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: [
      'P', 'P', '2', 'P', 'P',
      'P', '1', '2', '1', 'P',
      '2', '2', 'P', '2', '2',
      'P', '1', '2', '1', 'P',
      'P', 'P', '2', 'P', 'P',
    ],
    goal: [
      'P', 'P', '1', 'P', 'P',
      'P', '2', '2', '2', 'P',
      '1', '2', 'P', '2', '1',
      'P', '2', '2', '2', 'P',
      'P', 'P', '1', 'P', 'P',
    ],
  },
  {
    id: 'exp_pillar_bigx9_transpose',
    opt: 14, // 5x5 9-Pillar Big-X Lattice Grandmaster: diagonal transpose (top <-> left, bottom <-> right; noP: inf)
    numRows: 5,
    numCols: 5,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: [
      'P', '0', '0', '0', 'P',
      '1', 'P', '0', 'P', '2',
      '1', '1', 'P', '2', '2',
      '1', 'P', '3', 'P', '2',
      'P', '3', '3', '3', 'P',
    ],
    goal: [
      'P', '1', '1', '1', 'P',
      '0', 'P', '1', 'P', '3',
      '0', '0', 'P', '3', '3',
      '0', 'P', '2', 'P', '3',
      'P', '2', '2', '2', 'P',
    ],
  },
  {
    id: 'exp_pillar_arena13_ns_ew',
    opt: 14, // 5x5 Diamond Arena Grandmaster: yellow N/S vertical arms swap with green E/W horizontal arms (14-move palindrome, noR2C2: inf)
    numRows: 5,
    numCols: 5,
    moveFactorySpec: 'PILLAR|PILLAR|NONE',
    initial: [
      'P', 'P', '1', 'P', 'P',
      'P', '2', '1', '2', 'P',
      '3', '3', 'P', '3', '3',
      'P', '2', '1', '2', 'P',
      'P', 'P', '1', 'P', 'P',
    ],
    goal: [
      'P', 'P', '3', 'P', 'P',
      'P', '2', '3', '2', 'P',
      '1', '1', 'P', '1', '1',
      'P', '2', '3', '2', 'P',
      'P', 'P', '3', 'P', 'P',
    ],
  },
];
