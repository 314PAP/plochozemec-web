export type AmbientNpcRole = 'sloj' | 'radio' | 'surveyor' | 'baker' | 'watcher' | 'chronicler';

export interface AmbientNpcSpec {
  role: AmbientNpcRole;
  nameCz: string;
  nameEn: string;
  bubbleCz: string;
  bubbleEn: string;
  xRatio: number;
  accent: string;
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
  bossNameCz?: string;
  bossNameEn?: string;
  startSignCz: string;
  startSignEn: string;
  checkpointSignCz?: string;
  checkpointSignEn?: string;
  bossSignCz?: string;
  bossSignEn?: string;
  npc?: AmbientNpcSpec;
  checkpointFactCz: string;
  checkpointFactEn: string;
}
