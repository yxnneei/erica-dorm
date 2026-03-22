import type {
  RoommateProfile,
  WakeTime,
  SleepTime,
  CleaningFreq,
  NoiseSensitivity,
} from "@/types";

const WAKE_ORDER: WakeTime[] = ["before_7", "7_to_9", "after_9"];
const SLEEP_ORDER: SleepTime[] = ["before_22", "22_to_24", "after_24"];
const CLEANING_ORDER: CleaningFreq[] = [
  "daily",
  "twice_weekly",
  "weekly",
  "sometimes",
];
const NOISE_ORDER: NoiseSensitivity[] = ["very", "normal", "not"];

function adjacentScore(
  order: string[],
  a: string,
  b: string,
  fullScore: number,
  partialScore: number,
): number {
  if (a === b) return fullScore;
  const diff = Math.abs(order.indexOf(a) - order.indexOf(b));
  return diff === 1 ? partialScore : 0;
}

const MBTI_COMPATIBLE: Record<string, string[]> = {
  INTJ: ["ENFP", "ENTP"],
  INTP: ["ENTJ", "ENFJ"],
  ENTJ: ["INTP", "INFP"],
  ENTP: ["INTJ", "INFJ"],
  INFJ: ["ENTP", "ENFP"],
  INFP: ["ENTJ", "ENFJ"],
  ENFJ: ["INFP", "INTP"],
  ENFP: ["INTJ", "INFJ"],
  ISTJ: ["ESFP", "ESTP"],
  ISFJ: ["ESFP", "ESTP"],
  ESTJ: ["ISFP", "ISTP"],
  ESFJ: ["ISFP", "ISTP"],
  ISTP: ["ESFJ", "ESTJ"],
  ISFP: ["ESFJ", "ESTJ"],
  ESTP: ["ISFJ", "ISTJ"],
  ESFP: ["ISFJ", "ISTJ"],
};

export function calculateCompatibility(
  a: RoommateProfile,
  b: RoommateProfile,
): number {
  let score = 0;

  // sleep_time 25pt (완전일치) / 10pt (인접)
  if (a.sleep_time && b.sleep_time) {
    score += adjacentScore(SLEEP_ORDER, a.sleep_time, b.sleep_time, 25, 10);
  }

  // wake_time 20pt / 8pt
  if (a.wake_time && b.wake_time) {
    score += adjacentScore(WAKE_ORDER, a.wake_time, b.wake_time, 20, 8);
  }

  // shower_time 15pt (완전일치만)
  if (a.shower_time && b.shower_time && a.shower_time === b.shower_time) {
    score += 15;
  }

  // cleaning_freq 15pt / 7pt
  if (a.cleaning_freq && b.cleaning_freq) {
    score += adjacentScore(
      CLEANING_ORDER,
      a.cleaning_freq,
      b.cleaning_freq,
      15,
      7,
    );
  }

  // noise_sensitivity 15pt / 7pt
  if (a.noise_sensitivity && b.noise_sensitivity) {
    score += adjacentScore(
      NOISE_ORDER,
      a.noise_sensitivity,
      b.noise_sensitivity,
      15,
      7,
    );
  }

  // smoking 10pt (완전일치만)
  if (a.smoking === b.smoking) {
    score += 10;
  }

  // MBTI 보너스 최대 5pt
  if (a.mbti && b.mbti) {
    const compatible =
      MBTI_COMPATIBLE[a.mbti]?.includes(b.mbti) ||
      MBTI_COMPATIBLE[b.mbti]?.includes(a.mbti);
    if (compatible) score += 5;
  }

  return score;
}

export function hasSmokingMismatch(
  a: RoommateProfile,
  b: RoommateProfile,
): boolean {
  return a.smoking !== b.smoking;
}

export const MAX_SCORE = 25 + 20 + 15 + 15 + 15 + 10 + 5; // 105
