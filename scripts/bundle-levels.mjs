import fs from 'node:fs';
import path from 'node:path';

const ANDROID_ASSETS =
  process.argv[2] ||
  process.env.LOOPING_DICE_ASSETS ||
  path.resolve('../LoopingDice/app/src/main/assets');
const OUTPUT_PATH = path.resolve('src/data/campaign.json');

// Exact pack ordering from LevelMetadata.kt
const PACK_ORDER = [
  'intro',
  'wide_0',
  'dynamic_0',
  'bandaged_0',
  'carousel_0',
  'arrows_0',
  'lightning_0',
  'gear_0',
  'enabler_0',
  'static_0',
  'wide_1',
  'dynamic_1',
  'bandaged_1',
  'carousel_1',
  'arrows_1',
  'lightning_1',
  'gear_1',
  'enabler_1',
  'static_1',
  'hybrid_0',
  'wide_2',
  'dynamic_2',
  'bandaged_2',
  'carousel_2',
  'arrows_2',
  'lightning_2',
  'gear_2',
  'enabler_2',
  'static_2',
  'hybrid_1',
  'hybrid_2',
];

const packs = [];
const levels = {};

for (const packSlug of PACK_ORDER) {
  const packPath = path.join(ANDROID_ASSETS, 'packs', `${packSlug}.txt`);
  const raw = fs.readFileSync(packPath, 'utf8');
  const lines = raw.split(/\r?\n/);
  const title = lines[0].trim();
  const levelIds = [];

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    const parts = line.split(' ');
    if (parts.length < 5) {
      throw new Error(`Invalid pack entry in ${packSlug}.txt: "${line}"`);
    }
    const [displayId, canonicalId, fourStarStr, threeStarStr, twoStarStr] = parts;
    const fourStar = Number.parseInt(fourStarStr, 10);
    const threeStar = Number.parseInt(threeStarStr, 10);
    const twoStar = Number.parseInt(twoStarStr, 10);

    if (Number.isNaN(fourStar) || Number.isNaN(threeStar) || Number.isNaN(twoStar)) {
      throw new Error(`Invalid par scores in ${packSlug}.txt: "${line}"`);
    }

    const levelPath = path.join(ANDROID_ASSETS, 'levels', `${canonicalId}.txt`);
    const levelRaw = fs.readFileSync(levelPath, 'utf8');
    const levelLines = levelRaw.split(/\r?\n/);

    const numRows = Number.parseInt(levelLines[0].trim(), 10);
    const numCols = Number.parseInt(levelLines[1].trim(), 10);
    const moveFactorySpec = levelLines[2].trim();
    const rawInitial = levelLines[3].trim().split(',');
    const rawGoal = levelLines[4].trim().split(',');
    const tutorialText = (levelLines[5] ?? '').trim();

    const expectedLen = numRows * numCols;
    if (rawInitial.length < expectedLen || rawGoal.length < expectedLen) {
      throw new Error(
        `Board too short in ${canonicalId}.txt: expected ${expectedLen}, got initial=${rawInitial.length} goal=${rawGoal.length}`,
      );
    }

    // Compact tuple format: [displayId, fourStar, threeStar, twoStar, numRows, numCols, spec, initialCsv, goalCsv, tutorialText?]
    const entry = [
      displayId,
      fourStar,
      threeStar,
      twoStar,
      numRows,
      numCols,
      moveFactorySpec,
      rawInitial.slice(0, expectedLen).join(','),
      rawGoal.slice(0, expectedLen).join(','),
    ];
    if (tutorialText) {
      entry.push(tutorialText);
    }

    levels[canonicalId] = entry;
    levelIds.push(canonicalId);
  }

  packs.push({
    slug: packSlug,
    title,
    levelIds,
  });
}

fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
fs.writeFileSync(OUTPUT_PATH, JSON.stringify({ packs, levels }));

const totalLevels = Object.keys(levels).length;
const sizeKb = (fs.statSync(OUTPUT_PATH).size / 1024).toFixed(1);
console.log(`Bundled ${packs.length} packs and ${totalLevels} levels into ${OUTPUT_PATH} (${sizeKb} KB)`);
