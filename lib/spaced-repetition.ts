// SM-2 inspired algorithm (invisible to user)

export interface ReviewItem {
  challengeId: string;
  questId: string;
  worldId: string;
  easeFactor: number; // 1.3 to 2.5
  interval: number; // days until next review
  nextReview: string; // ISO date
  repetitions: number;
  lastQuality: number; // 0-5
}

export function calculateNextReview(
  item: ReviewItem,
  quality: number // 0 = wrong, 3 = hard but correct, 5 = easy
): ReviewItem {
  let { easeFactor, interval, repetitions } = item;

  if (quality < 3) {
    // Wrong answer: reset
    repetitions = 0;
    interval = 1;
  } else {
    repetitions += 1;
    if (repetitions === 1) interval = 1;
    else if (repetitions === 2) interval = 3;
    else interval = Math.round(interval * easeFactor);
  }

  easeFactor = Math.max(
    1.3,
    easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))
  );

  const nextDate = new Date();
  nextDate.setDate(nextDate.getDate() + interval);

  return {
    ...item,
    easeFactor,
    interval,
    nextReview: nextDate.toISOString().split("T")[0],
    repetitions,
    lastQuality: quality,
  };
}

export function getDueItems(items: ReviewItem[]): ReviewItem[] {
  const today = new Date().toISOString().split("T")[0];
  return items.filter((item) => item.nextReview <= today);
}

export function createReviewItem(
  challengeId: string,
  questId: string,
  worldId: string
): ReviewItem {
  return {
    challengeId,
    questId,
    worldId,
    easeFactor: 2.5,
    interval: 0,
    nextReview: new Date().toISOString().split("T")[0],
    repetitions: 0,
    lastQuality: 0,
  };
}
