import rawCampaign from './campaign.json';
import {
  getExperimentalContent,
  getHeavyCampaignAdditions,
  getMirrorCampaignAdditions,
} from './experimental';

export interface LevelData {
  id: string;
  displayId: string;
  packTitle: string;
  packSlug: string;
  fourStar: number;
  threeStar: number;
  twoStar: number;
  next: string | null;
  numRows: number;
  numCols: number;
  moveFactorySpec: string;
  initial: string[];
  goal: string[];
  tutorialText: string;
}

export interface PackData {
  slug: string;
  title: string;
  levelIds: string[];
}

export interface CampaignData {
  packs: PackData[];
  levels: Record<string, LevelData>;
}

type CompactLevelTuple = [
  displayId: string,
  fourStar: number,
  threeStar: number,
  twoStar: number,
  numRows: number,
  numCols: number,
  moveFactorySpec: string,
  initialCsv: string,
  goalCsv: string,
  tutorialText?: string,
];

interface CompactCampaignJson {
  packs: PackData[];
  levels: Record<string, CompactLevelTuple>;
}

function hydrateCampaign(raw: CompactCampaignJson): CampaignData {
  const levels: Record<string, LevelData> = {};
  for (const pack of raw.packs) {
    for (let i = 0; i < pack.levelIds.length; i++) {
      const id = pack.levelIds[i];
      const tuple = raw.levels[id];
      if (!tuple) continue;
      levels[id] = {
        id,
        displayId: tuple[0],
        packTitle: pack.title,
        packSlug: pack.slug,
        fourStar: tuple[1],
        threeStar: tuple[2],
        twoStar: tuple[3],
        next: i + 1 < pack.levelIds.length ? pack.levelIds[i + 1] : null,
        numRows: tuple[4],
        numCols: tuple[5],
        moveFactorySpec: tuple[6],
        initial: tuple[7].split(','),
        goal: tuple[8].split(','),
        tutorialText: tuple[9] ?? '',
      };
    }
  }
  const heavy = getHeavyCampaignAdditions();
  const mirror = getMirrorCampaignAdditions();
  const exp = getExperimentalContent();
  const allLevels: Record<string, LevelData> = {
    ...levels,
    ...heavy.levels,
    ...mirror.levels,
    ...exp.levels,
  };

  const packs: PackData[] = [];
  for (const rawPack of raw.packs) {
    if (rawPack.slug === 'hybrid_2') {
      // Insert Heavy's (H36) and Mirror's (M35) Grandmaster levels in alphabetical displayId order
      const levelIds = [...rawPack.levelIds];
      for (const gmLevel of [heavy.grandmasterLevel, mirror.grandmasterLevel]) {
        const insertAt = levelIds.findIndex(
          (id) => (allLevels[id]?.displayId ?? '').localeCompare(gmLevel.displayId) > 0,
        );
        if (insertAt === -1) {
          levelIds.push(gmLevel.id);
        } else {
          levelIds.splice(insertAt, 0, gmLevel.id);
        }
      }
      for (let i = 0; i < levelIds.length; i++) {
        const lv = allLevels[levelIds[i]];
        if (lv) {
          lv.next = i + 1 < levelIds.length ? levelIds[i + 1] : null;
        }
      }
      packs.push({ ...rawPack, levelIds });
    } else {
      packs.push(rawPack);
    }

    if (rawPack.slug === 'static_0') {
      packs.push(heavy.beginner, mirror.beginner);
    } else if (rawPack.slug === 'static_1') {
      packs.push(heavy.intermediate, mirror.intermediate);
    } else if (rawPack.slug === 'static_2') {
      packs.push(heavy.advanced, mirror.advanced);
    }
  }

  return {
    packs: [...packs, ...exp.packs],
    levels: allLevels,
  };
}

export const campaign: CampaignData = hydrateCampaign(
  rawCampaign as unknown as CompactCampaignJson,
);

const levelsByDisplayId = new Map<string, LevelData>();
for (const level of Object.values(campaign.levels)) {
  levelsByDisplayId.set(level.displayId.toLowerCase(), level);
}

export function getLevelData(id: string): LevelData | null {
  return campaign.levels[id] ?? null;
}

export function getLevelByDisplayId(displayId: string): LevelData | null {
  return levelsByDisplayId.get(displayId.toLowerCase()) ?? null;
}

/** Resolves a URL parameter to a level, preferring player-facing displayId with legacy id fallback. */
export function resolveLevelParam(param: string): LevelData | null {
  return getLevelByDisplayId(param) ?? getLevelData(param);
}

export function getPackBySlug(slug: string): PackData | null {
  return campaign.packs.find((p) => p.slug === slug) ?? null;
}
