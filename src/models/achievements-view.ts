export interface AchievementRowView {
  name: string;
  unlocked: boolean;
  unethical: boolean;
  title: string;
  description: string;
  hasStar: boolean;
  starUnlocked: boolean;
  starDescription: string;
}

export interface AchievementsPanelView {
  header: string;
  completedStars: number;
  totalStars: number;
  rows: AchievementRowView[];
}

export interface FurColorAndVariety {
  color?: string;
  variety?: string;
}

export interface BadgeRowView {
  name: string;
  unlocked: boolean;
  title: string;
  description: string;
  /** Set only for the fantasticFurColor badge while unlocked. */
  furColor?: FurColorAndVariety;
}

export interface BadgesPanelView {
  header: string;
  rows: BadgeRowView[];
}
