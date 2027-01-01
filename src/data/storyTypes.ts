export type StoryEpistemicTag = 'obs' | 'model' | 'text' | 'belief' | 'story';

export interface StoryDialogueLine {
  speakerCz: string;
  speakerEn: string;
  portrait: string;
  accent: string;
  textCz: string;
  textEn: string;
  tag?: StoryEpistemicTag;
}

export interface StoryCollectibleSpec {
  id: string;
  icon: string;
  nameCz: string;
  nameEn: string;
  factCz: string;
  factEn: string;
}

export interface WorldStoryScript {
  levelId: string;
  chapterCz: string;
  chapterEn: string;
  collectible: StoryCollectibleSpec;
  enemyLabelCz?: string;
  enemyLabelEn?: string;
  bossNameCz?: string;
  bossNameEn?: string;
  startLines: StoryDialogueLine[];
  bossIntroLines?: StoryDialogueLine[];
  endLines: StoryDialogueLine[];
  checkpointFactCz: string;
  checkpointFactEn: string;
}
