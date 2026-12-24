export type ThemeMode = 'light' | 'dark';

/** Sentinel star threshold for Infinity levels (which have no par move limit). */
export const UNLIMITED_MOVES = 1_000_000;

export function pluralizedMoves(num: number): string {
  return num === 1 ? '1 move' : `${num} moves`;
}

function pluralizedRows(num: number): string {
  return num === 1 ? '1 row' : `${num} rows`;
}

function pluralizedCols(num: number): string {
  return num === 1 ? '1 col' : `${num} cols`;
}

export function starString(numStars: number): string {
  switch (numStars) {
    case 4:
      return '🏆🏆🏆';
    case 3:
      return '★★★';
    case 2:
      return '★★☆';
    case 1:
      return '★☆☆';
    default:
      return '☆☆☆';
  }
}

export function computeStars(
  highscore: number | null,
  fourStar: number,
  threeStar: number,
  twoStar: number,
): number {
  if (highscore === null) return 0;
  if (highscore <= fourStar) return 4;
  if (highscore <= threeStar) return 3;
  if (highscore <= twoStar) return 2;
  return 1;
}

export const MOVE_EFFECT_HELP: Record<
  string,
  { row: string; col: string; both: string }
> = {
  BANDAGED: {
    row: 'Horizontal moves are bandaged moves',
    col: 'Vertical moves are bandaged moves',
    both: 'Blocks connected by a bond always move together and will cause extra rows/columns to be dragged',
  },
  BASIC: {
    row: 'Horizontal moves affect a single row',
    col: 'Vertical moves affect a single column',
    both: 'Horizontal and vertical moves affect a single row/col',
  },
  CAROUSEL: {
    row: 'Horizontal moves are carousel moves',
    col: 'Vertical moves are carousel moves',
    both: 'Horizontal and vertical moves are carousel moves',
  },
  GEAR: {
    row: 'Horizontal moves are gear moves',
    col: 'Vertical moves are gear moves',
    both: 'Horizontal and vertical moves are gear moves',
  },
  LIGHTNING: {
    row: 'Horizontal moves which include a lightning bolt travel twice as far',
    col: 'Vertical moves which include a lightning bolt travel twice as far',
    both: 'Horizontal and vertical moves which include a lightning bolt travel twice as far',
  },
  MIRROR: {
    row: 'Horizontal moves which include a mirror die reverse the row',
    col: 'Vertical moves which include a mirror die reverse the column',
    both: 'Moves containing a mirror die reverse the order of that row or column',
  },
  PILLAR: {
    row: 'Horizontal moves tunnel straight through pillar tiles',
    col: 'Vertical moves tunnel straight through pillar tiles',
    both: 'Pillar tiles stay in place while other dice tunnel straight through them',
  },
};

export function wideMoveEffectHelp(depth: number): {
  row: string;
  col: string;
  both: string;
} {
  return {
    row: `Horizontal moves affect ${pluralizedRows(depth)}`,
    col: `Vertical moves affect ${pluralizedCols(depth)}`,
    both: `Vertical and horizontal moves have depth ${depth}`,
  };
}

export function validatorHelpText(
  validatorId: string,
  theme: ThemeMode = 'light',
): string {
  const fixedColor = theme === 'dark' ? 'white' : 'black';
  switch (validatorId) {
    case 'ARROWS':
      return 'Dice containing arrows can only move in some directions';
    case 'DYNAMIC':
      return `Moves cannot push ${fixedColor} dice off the edge of the board`;
    case 'ENABLER':
      return 'Moves must contain a gold die';
    case 'STATIC':
      return `${fixedColor} dice prevent moves`;
    case 'HEAVY':
      return 'A row or column with 2 or more heavy dice cannot move';
    default:
      return '';
  }
}

export function getTutorialText(
  id: string,
  theme: ThemeMode = 'light',
): string {
  if (!id) return '';
  const fixedColor = theme === 'dark' ? 'white' : 'black';
  const map: Record<string, string> = {
    vertical_swipe_helptext:
      'Swipe vertically to match the Goal pattern',
    horizontal_swipe_helptext: 'Swipe horizontally to rearrange a row',
    three_dots_helptext:
      'Use the toolbar buttons to view level stats, reset, copy your solution, or share a link',
    intro_size_helptext: 'Puzzles come in many shapes and colors',
    mix_horiz_vert_helptext:
      'Dice that fall off the edge of the board reappear on the other side',
    end_intro_helptext:
      'This ends the intro. Feel free to skip around and try all the different game modes :)',
    arrows_overview:
      'In Arrows mode, some dice are limited to moving in certain directions',
    bandaged_overview_helptext:
      'In "Bandaged" mode, dice can be joined together',
    bandaged_transitive_helptext:
      'Dice that are joined by bonds can never be separated',
    carousel_overview_helptext:
      'C levels move pairs of rows/columns in a carousel',
    carousel_directionality_helptext:
      'Horizontal moves join with their row below. Vertical moves join with the column to their right',
    carousel_preview_helptext:
      'Start a swipe/drag without releasing to see where each die will move',
    dynamic_overview_helptext: `In "Dynamic Blocking" mode, ${fixedColor} dice cannot wrap around the edge of the board`,
    enabler_overview_helptext:
      'In "Enabler" mode, moves must contain the gold die',
    enabler_multiplicity_helptext:
      'Some levels will have more enabler dice than others',
    gear_overview_helptext:
      'In "Gear" mode, the next row/column moves in the opposite direction of your swipe',
    gear_directionality_helptext:
      'The extra move is always to the right for columns, and always below for rows',
    lightning_overview_helptext:
      'In "Lightning" mode, dice with lightning bolts make moves travel twice as far',
    static_overview_helptext: 'In "Static Cells" mode, some dice cannot move',
    static_depth_helptext:
      'Some Static Cells levels are like Wide mode, where more than one row/col moves at a time',
    wide_overview_helptext:
      'In "Wide" mode, you will move several rows/columns at a time',
    wide_variety_helptext:
      'The number of rows/columns that move varies from level to level',
    wide_three_dots_reminder_helptext:
      'If you want to double check the rules, click the help (?) button in the top bar',
    wide_within_level_variance_helptext:
      "On this level, horizontal moves affect 3 rows but vertical moves only affect 2 columns. These numbers often won't match each other.",
    wide_preview_helptext:
      'Start a swipe/drag without releasing to see a preview of which dice will move',
    hybrid_explain_ac:
      'In AC, dice can only move in the direction of their arrows',
    hybrid_explain_be:
      'In BE, moves are valid if an Enabler die is used in any part of the move',
    hybrid_explain_ce:
      'In CE, moves are valid if an Enabler die is used in any part of the move',
    hybrid_explain_cg:
      'In CG, row moves are always one kind of move and column moves are the other type',
    hybrid_explain_cw:
      'In CW, row moves are always one kind of move and column moves are the other type',
    hybrid_explain_dl: `In DL, moves cannot push ${fixedColor} dice off the edge of the board`,
    hybrid_explain_eg:
      'In EG, moves are valid if an Enabler die is used in any part of the move',
    hybrid_explain_es: 'In ES, locked dice block enabler dice',
    hybrid_explain_ew:
      'In EW, moves are valid if an Enabler die is used in any part of the move',
    hybrid_explain_gw:
      'In GW, row moves are always one kind of move and column moves are the other type',
    heavy_overview_helptext:
      'In "Heavy" mode, rows/columns with 2 or more heavy dice are too heavy to move',
    heavy_parking_helptext:
      'Move heavy dice one at a time and park them in separate lanes to keep paths open',
    mirror_overview_helptext:
      'In "Mirror" mode, swiping a row or column containing a mirror die reverses its order',
    mirror_reposition_helptext:
      'Use normal rows and columns to move the mirror die into the lane you want to flip',
    pillar_overview_helptext:
      'In "Pillar" mode, pillar arches never move — sliding a row or column sends the other dice tunneling right through them',
  };
  return map[id] ?? id;
}
