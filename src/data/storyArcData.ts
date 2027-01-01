import { STORY_BONUS_BOSSES } from './storyArcBonus';
import { STORY_WORLDS_1_TO_8 } from './storyArcWorlds1to8';
import { STORY_WORLDS_9_TO_16 } from './storyArcWorlds9to16';
import { WorldStoryScript } from './storyTypes';

export type {
  AmbientNpcRole,
  AmbientNpcSpec,
  StoryCollectibleSpec,
  WorldStoryScript,
} from './storyTypes';

export const ALL_WORLD_STORIES: WorldStoryScript[] = [
  ...STORY_WORLDS_1_TO_8,
  ...STORY_WORLDS_9_TO_16,
  ...STORY_BONUS_BOSSES,
];

const STORY_MAP = new Map<string, WorldStoryScript>(
  ALL_WORLD_STORIES.map((s) => [s.levelId, s])
);

export function getStoryForLevel(levelId: string): WorldStoryScript | undefined {
  return STORY_MAP.get(levelId);
}
