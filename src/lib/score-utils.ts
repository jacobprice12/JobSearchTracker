export interface ScoreConfig {
  text: string;
  stroke: string;
}

/**
 * Get configuration for score visualization based on 0-100 scale.
 * Includes colors for text and stroke (SVG).
 */
export function getScoreConfig(score: number): ScoreConfig {
  if (score >= 70) {
    return {
      text: "text-emerald-400",
      stroke: "stroke-emerald-400",
    };
  }
  if (score >= 50) {
    return {
      text: "text-amber-400",
      stroke: "stroke-amber-400",
    };
  }
  if (score >= 30) {
    return {
      text: "text-orange-400",
      stroke: "stroke-orange-400",
    };
  }
  return {
    text: "text-red-400",
    stroke: "stroke-red-400",
  };
}
