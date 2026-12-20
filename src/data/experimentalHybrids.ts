interface HybridDraftSpec {
  displayId: string;
  id: string;
  opt: number;
  numRows: number;
  numCols: number;
  moveFactorySpec: string;
  initial: string[];
  goal: string[];
}

// Curated Heavy & Mirror hybrid prototypes covering all 15 clean pairs.
// Every puzzle is verified via C++ :mitm to differ in optimal length from both single-gimmick ablations.
export const HYBRID_EXPERIMENTAL_SPECS: HybridDraftSpec[] = [
  {
    displayId: 'AH1',
    id: 'exp_h_ah_icy_2H_2W',
    opt: 12, // AH (BASIC|BASIC|ARROWS+HEAVY): opt=12 vs X=10, Y=10
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'BASIC|BASIC|ARROWS+HEAVY',
    initial: ['W 1', '0', '0', 'H 0', '0', '2', '0', '0', '0', '0', '1', '0', 'H 0', '0', '0', 'W 2'],
    goal: ['W 2', '0', '0', 'H 0', '0', '1', '0', '0', '0', '0', '2', '0', 'H 0', '0', '0', 'W 1'],
  },
  {
    displayId: 'AH2',
    id: 'exp_h_ah_swap_rows_2V_4W',
    opt: 17, // AH (BASIC|BASIC|ARROWS+HEAVY): opt=17 vs X=8, Y=10
    numRows: 3,
    numCols: 3,
    moveFactorySpec: 'BASIC|BASIC|ARROWS+HEAVY',
    initial: ['W 0', 'W 0', '0', 'V 2', '2', 'V 2', '3', 'W 3', 'W 3'],
    goal: ['W 3', 'W 3', '3', 'V 2', '2', 'V 2', '0', 'W 0', 'W 0'],
  },
  {
    displayId: 'AM1',
    id: 'exp_h_am_quad_h_2M_2H',
    opt: 8, // AM (MIRROR|MIRROR|ARROWS): opt=8 vs X=7, Y=9
    numRows: 4,
    numCols: 3,
    moveFactorySpec: 'MIRROR|MIRROR|ARROWS',
    initial: ['H 0', '0', '0', '0', 'M 0', '0', '1', 'M 1', '1', '1', '1', 'H 1'],
    goal: ['H 0', '0', '0', '1', 'M 1', '1', '0', 'M 0', '0', '1', '1', 'H 1'],
  },
  {
    displayId: 'BH1',
    id: 'exp_h_bh_swap_corners_2x2_4W',
    opt: 9, // BH (BANDAGED|BANDAGED|HEAVY): opt=9 vs X=5, Y=8
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'BANDAGED|BANDAGED|HEAVY',
    initial: ['W 0', '0', '0', '0', '0', 'D R 2', 'D L 2', 'W 0', 'W 0', 'U R 2', 'U L 2', '0', '0', '0', '0', 'W 3'],
    goal: ['W 3', '0', '0', '0', '0', 'D R 2', 'D L 2', 'W 0', 'W 0', 'U R 2', 'U L 2', '0', '0', '0', '0', 'W 0'],
  },
  {
    displayId: 'CH1',
    id: 'exp_h_ch_ring_2W',
    opt: 5, // CH (CAROUSEL|CAROUSEL|HEAVY): opt=5 vs X=4, Y=6
    numRows: 4,
    numCols: 3,
    moveFactorySpec: 'CAROUSEL|CAROUSEL|HEAVY',
    initial: ['1', 'W 1', '1', '1', '3', '1', '1', 'W 1', '1', '3', '3', '3'],
    goal: ['1', '1', '3', '1', 'W 1', '3', '1', '1', '3', '1', 'W 1', '3'],
  },
  {
    displayId: 'CH2',
    id: 'exp_h_ch_rot180_2W',
    opt: 6, // CH (CAROUSEL|CAROUSEL|HEAVY): opt=6 vs X=5, Y=7
    numRows: 3,
    numCols: 3,
    moveFactorySpec: 'CAROUSEL|CAROUSEL|HEAVY',
    initial: ['W 3', '3', '0', '3', '3', '1', '0', '1', 'W 2'],
    goal: ['W 2', '1', '0', '1', '3', '3', '0', '3', 'W 3'],
  },
  {
    displayId: 'CM1',
    id: 'exp_h_cm_triple_M_C_2M',
    opt: 6, // CM (MIRROR|CAROUSEL|NONE): opt=6 vs X=5, Y=5
    numRows: 3,
    numCols: 3,
    moveFactorySpec: 'MIRROR|CAROUSEL|NONE',
    initial: ['M 1', '1', '1', '2', '2', '2', '3', '3', 'M 3'],
    goal: ['M 1', '2', '3', '1', '2', '3', '1', '2', 'M 3'],
  },
  {
    displayId: 'CM2',
    id: 'exp_h_cm_quad_h_M_C_2M',
    opt: 7, // CM (MIRROR|CAROUSEL|NONE): opt=7 vs X=>14, Y=6
    numRows: 4,
    numCols: 3,
    moveFactorySpec: 'MIRROR|CAROUSEL|NONE',
    initial: ['0', '0', '0', '0', 'M 0', '0', '1', 'M 1', '1', '1', '1', '1'],
    goal: ['0', '0', '0', '1', 'M 1', '1', '0', 'M 0', '0', '1', '1', '1'],
  },
  {
    displayId: 'DM1',
    id: 'exp_h_dm_swap_stairs_2M_2F',
    opt: 8, // DM (MIRROR|MIRROR|DYNAMIC): opt=8 vs X=7, Y=12
    numRows: 4,
    numCols: 3,
    moveFactorySpec: 'MIRROR|MIRROR|DYNAMIC',
    initial: ['F 1', '1', '1', '1', 'M 1', '2', '1', 'M 2', '2', '2', '2', 'F 2'],
    goal: ['F 2', '2', '2', '2', 'M 2', '1', '2', 'M 1', '1', '1', '1', 'F 1'],
  },
  {
    displayId: 'DM2',
    id: 'exp_h_dm_kbs_2M_3F',
    opt: 11, // DM (MIRROR|MIRROR|DYNAMIC): opt=11 vs X=8, Y=9
    numRows: 4,
    numCols: 3,
    moveFactorySpec: 'MIRROR|MIRROR|DYNAMIC',
    initial: ['M 0', '0', '0', '1', '1', '1', '2', '2', 'M 2', 'F 3', 'F 3', 'F 3'],
    goal: ['M 0', '1', '2', '0', '1', '2', '0', '1', 'M 2', 'F 3', 'F 3', 'F 3'],
  },
  {
    displayId: 'EH1',
    id: 'exp_h_eh_quad_h_2E_4W',
    opt: 13, // EH (BASIC|BASIC|ENABLER+HEAVY): opt=13 vs X=11, Y=9
    numRows: 4,
    numCols: 3,
    moveFactorySpec: 'BASIC|BASIC|ENABLER+HEAVY',
    initial: ['E 0', 'W 0', '0', '0', 'W 0', '0', '1', 'W 1', '1', '1', 'W 1', 'E 1'],
    goal: ['E 0', 'W 0', '0', '1', 'W 1', '1', '0', 'W 0', '0', '1', 'W 1', 'E 1'],
  },
  {
    displayId: 'EH2',
    id: 'exp_h_eh_rot180_1E_3W',
    opt: 15, // EH (BASIC|BASIC|ENABLER+HEAVY): opt=15 vs X=10, Y=8
    numRows: 3,
    numCols: 3,
    moveFactorySpec: 'BASIC|BASIC|ENABLER+HEAVY',
    initial: ['3', 'W 3', '0', 'W 3', 'E 3', '1', '0', 'W 1', '2'],
    goal: ['2', 'W 1', '0', '1', 'E 3', 'W 3', '0', 'W 3', '3'],
  },
  {
    displayId: 'EM1',
    id: 'exp_h_em_quad_h_2M_2E',
    opt: 9, // EM (MIRROR|MIRROR|ENABLER): opt=9 vs X=7, Y=11
    numRows: 4,
    numCols: 3,
    moveFactorySpec: 'MIRROR|MIRROR|ENABLER',
    initial: ['E 0', '0', '0', '0', 'M 0', '0', '1', 'M 1', '1', '1', '1', 'E 1'],
    goal: ['E 0', '0', '0', '1', 'M 1', '1', '0', 'M 0', '0', '1', '1', 'E 1'],
  },
  {
    displayId: 'EM2',
    id: 'exp_h_em_swap_stairs_2M_2E',
    opt: 10, // EM (MIRROR|MIRROR|ENABLER): opt=10 vs X=5, Y=12
    numRows: 4,
    numCols: 3,
    moveFactorySpec: 'MIRROR|MIRROR|ENABLER',
    initial: ['1', 'E 1', '1', '1', 'M 1', '2', '1', 'M 2', '2', '2', 'E 2', '2'],
    goal: ['2', 'E 2', '2', '2', 'M 2', '1', '2', 'M 1', '1', '1', 'E 1', '1'],
  },
  {
    displayId: 'EM3',
    id: 'exp_h_em_icy_2M_2E',
    opt: 13, // EM (MIRROR|MIRROR|ENABLER): opt=13 vs X=8, Y=11
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'MIRROR|MIRROR|ENABLER',
    initial: ['E 1', '0', '0', 'M 0', '0', '2', '0', '0', '0', '0', '1', '0', 'M 0', '0', '0', 'E 2'],
    goal: ['E 2', '0', '0', 'M 0', '0', '1', '0', '0', '0', '0', '2', '0', 'M 0', '0', '0', 'E 1'],
  },
  {
    displayId: 'GH1',
    id: 'exp_h_gh_rot180_2W',
    opt: 5, // GH (GEAR|GEAR|HEAVY): opt=5 vs X=4, Y=7
    numRows: 3,
    numCols: 3,
    moveFactorySpec: 'GEAR|GEAR|HEAVY',
    initial: ['W 3', '3', '0', '3', '3', '1', '0', '1', 'W 2'],
    goal: ['W 2', '1', '0', '1', '3', '3', '0', '3', 'W 3'],
  },
  {
    displayId: 'GH2',
    id: 'exp_h_gh_swap_stairs_2W',
    opt: 7, // GH (GEAR|GEAR|HEAVY): opt=7 vs X=5, Y=8
    numRows: 4,
    numCols: 3,
    moveFactorySpec: 'GEAR|GEAR|HEAVY',
    initial: ['1', 'W 1', '1', '1', '1', '2', '1', '2', '2', '2', 'W 2', '2'],
    goal: ['2', 'W 2', '2', '2', '2', '1', '2', '1', '1', '1', 'W 1', '1'],
  },
  {
    displayId: 'GM1',
    id: 'exp_h_gm_rot180_M_G_2M',
    opt: 7, // GM (MIRROR|GEAR|NONE): opt=7 vs X=5, Y=6
    numRows: 3,
    numCols: 3,
    moveFactorySpec: 'MIRROR|GEAR|NONE',
    initial: ['M 3', '3', '0', '3', '3', '1', '0', '1', 'M 2'],
    goal: ['M 2', '1', '0', '1', '3', '3', '0', '3', 'M 3'],
  },
  {
    displayId: 'GM2',
    id: 'exp_h_gm_swap_tri_M_G_4M',
    opt: 7, // GM (MIRROR|GEAR|NONE): opt=7 vs X=9, Y=8
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'MIRROR|GEAR|NONE',
    initial: ['M 0', '3', '3', '3', '2', 'M 0', '3', '3', '2', '2', 'M 0', '3', '2', '2', '2', 'M 0'],
    goal: ['M 0', '2', '2', '2', '3', 'M 0', '2', '2', '3', '3', 'M 0', '2', '3', '3', '3', 'M 0'],
  },
  {
    displayId: 'HL1',
    id: 'exp_h_hl_quad_h_2B_4W',
    opt: 10, // HL (LIGHTNING|LIGHTNING|HEAVY): opt=10 vs X=8, Y=9
    numRows: 4,
    numCols: 3,
    moveFactorySpec: 'LIGHTNING|LIGHTNING|HEAVY',
    initial: ['B 0', 'W 0', '0', '0', 'W 0', '0', '1', 'W 1', '1', '1', 'W 1', 'B 1'],
    goal: ['B 0', 'W 0', '0', '1', 'W 1', '1', '0', 'W 0', '0', '1', 'W 1', 'B 1'],
  },
  {
    displayId: 'HM1',
    id: 'exp_h_hm_swap_tri_4M_2W_flank',
    opt: 8, // HM (MIRROR|MIRROR|HEAVY): opt=8 vs X=7, Y=9
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'MIRROR|MIRROR|HEAVY',
    initial: ['M 0', '3', 'W 3', '3', '2', 'M 0', '3', '3', '2', '2', 'M 0', '3', '2', 'W 2', '2', 'M 0'],
    goal: ['M 0', '2', 'W 2', '2', '3', 'M 0', '2', '2', '3', '3', 'M 0', '2', '3', 'W 3', '3', 'M 0'],
  },
  {
    displayId: 'HM2',
    id: 'exp_h_hm_swap_rows_1M_4W_kh',
    opt: 9, // HM (MIRROR|MIRROR|HEAVY): opt=9 vs X=7, Y=10
    numRows: 3,
    numCols: 3,
    moveFactorySpec: 'MIRROR|MIRROR|HEAVY',
    initial: ['W 0', 'W 0', '0', '2', 'M 2', '2', '3', 'W 3', 'W 3'],
    goal: ['W 3', 'W 3', '3', '2', 'M 2', '2', '0', 'W 0', 'W 0'],
  },
  {
    displayId: 'HM3',
    id: 'exp_h_hm_kbs_2M_3W_bot',
    opt: 10, // HM (MIRROR|MIRROR|HEAVY): opt=10 vs X=8, Y=8
    numRows: 4,
    numCols: 3,
    moveFactorySpec: 'MIRROR|MIRROR|HEAVY',
    initial: ['M 0', '0', '0', '1', '1', '1', '2', '2', 'M 2', 'W 3', 'W 3', 'W 3'],
    goal: ['M 0', '1', '2', '0', '1', '2', '0', '1', 'M 2', 'W 3', 'W 3', 'W 3'],
  },
  {
    displayId: 'HM4',
    id: 'exp_h_hm_triple_1M_4W_edges',
    opt: 11, // HM (MIRROR|MIRROR|HEAVY): opt=11 vs X=6, Y=10
    numRows: 3,
    numCols: 3,
    moveFactorySpec: 'MIRROR|MIRROR|HEAVY',
    initial: ['1', 'W 1', '1', 'W 2', 'M 2', 'W 2', '3', 'W 3', '3'],
    goal: ['1', 'W 2', '3', 'W 1', 'M 2', 'W 3', '1', 'W 2', '3'],
  },
  {
    displayId: 'HM5',
    id: 'exp_h_hm_triple_2M_3W_cross',
    opt: 15, // HM (MIRROR|MIRROR|HEAVY): opt=15 vs X=10, Y=8
    numRows: 3,
    numCols: 3,
    moveFactorySpec: 'MIRROR|MIRROR|HEAVY',
    initial: ['M 1', 'W 1', '1', '2', 'W 2', '2', '3', 'W 3', 'M 3'],
    goal: ['M 1', '2', '3', 'W 1', 'W 2', 'W 3', '1', '2', 'M 3'],
  },
  {
    displayId: 'HW1',
    id: 'exp_h_hw_triple_W2_B_2W',
    opt: 6, // HW (WIDE 2|BASIC|HEAVY): opt=6 vs X=5, Y=5
    numRows: 3,
    numCols: 3,
    moveFactorySpec: 'WIDE 2|BASIC|HEAVY',
    initial: ['W 1', '1', '1', '2', '2', '2', '3', '3', 'W 3'],
    goal: ['W 1', '2', '3', '1', '2', '3', '1', '2', 'W 3'],
  },
  {
    displayId: 'HW2',
    id: 'exp_h_hw_swap_stairs_W2_B_2W',
    opt: 7, // HW (WIDE 2|BASIC|HEAVY): opt=7 vs X=6, Y=8
    numRows: 4,
    numCols: 3,
    moveFactorySpec: 'WIDE 2|BASIC|HEAVY',
    initial: ['1', 'W 1', '1', '1', '1', '2', '1', 'W 2', '2', '2', '2', '2'],
    goal: ['2', 'W 2', '2', '2', '2', '1', '2', 'W 1', '1', '1', '1', '1'],
  },
  {
    displayId: 'HW3',
    id: 'exp_h_hw_swap_tri_W2_W2_2W',
    opt: 9, // HW (WIDE 2|WIDE 2|HEAVY): opt=9 vs X=7, Y=10
    numRows: 4,
    numCols: 4,
    moveFactorySpec: 'WIDE 2|WIDE 2|HEAVY',
    initial: ['W 0', '3', '3', '3', '2', '0', '3', '3', '2', '2', 'W 0', '3', '2', '2', '2', '0'],
    goal: ['W 0', '2', '2', '2', '3', '0', '2', '2', '3', '3', 'W 0', '2', '3', '3', '3', '0'],
  },
  {
    displayId: 'MS1',
    id: 'exp_h_ms_kbs_2M_1F',
    opt: 11, // MS (MIRROR|MIRROR|STATIC): opt=11 vs X=8, Y=8
    numRows: 4,
    numCols: 3,
    moveFactorySpec: 'MIRROR|MIRROR|STATIC',
    initial: ['M 0', '0', '0', '1', '1', '1', '2', '2', 'M 2', '3', 'F 3', '3'],
    goal: ['M 0', '1', '2', '0', '1', '2', '0', '1', 'M 2', '3', 'F 3', '3'],
  },
  {
    displayId: 'MS2',
    id: 'exp_h_ms_triple_2M_1F',
    opt: 12, // MS (MIRROR|MIRROR|STATIC): opt=12 vs X=8, Y=6
    numRows: 3,
    numCols: 3,
    moveFactorySpec: 'MIRROR|MIRROR|STATIC',
    initial: ['M 1', '1', '1', '2', 'F 2', '2', '3', '3', 'M 3'],
    goal: ['M 1', '2', '3', '1', 'F 2', '3', '1', '2', 'M 3'],
  },
  {
    displayId: 'MW1',
    id: 'exp_h_mw_makecol_M_W2_2M',
    opt: 7, // MW (MIRROR|WIDE 2|NONE): opt=7 vs X=6, Y=6
    numRows: 4,
    numCols: 3,
    moveFactorySpec: 'MIRROR|WIDE 2|NONE',
    initial: ['M 2', '2', 'M 2', '1', '2', '1', '1', '0', '1', '0', '0', '0'],
    goal: ['M 2', '0', '1', '2', '0', '1', '2', '0', '1', 'M 2', '0', '1'],
  },
  {
    displayId: 'MW2',
    id: 'exp_h_mw_kbs_W2_M_3M',
    opt: 9, // MW (WIDE 2|MIRROR|NONE): opt=9 vs X=7, Y=8
    numRows: 4,
    numCols: 3,
    moveFactorySpec: 'WIDE 2|MIRROR|NONE',
    initial: ['0', '0', '0', '1', '1', '1', '2', '2', '2', 'M 3', 'M 3', 'M 3'],
    goal: ['0', '1', '2', '0', '1', '2', '0', '1', '2', 'M 3', 'M 3', 'M 3'],
  },
];
