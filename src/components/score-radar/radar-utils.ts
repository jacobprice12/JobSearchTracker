/**
 * Polar coordinate utilities for radar chart calculations
 */

export interface Point {
  x: number;
  y: number;
}

/**
 * Convert polar coordinates to Cartesian (SVG) coordinates
 * @param centerX - X coordinate of the chart center
 * @param centerY - Y coordinate of the chart center
 * @param radius - Distance from center
 * @param angleInDegrees - Angle in degrees (0 = top, clockwise)
 */
export function polarToCartesian(
  centerX: number,
  centerY: number,
  radius: number,
  angleInDegrees: number
): Point {
  // Convert to radians and offset by -90 degrees so 0 starts at top
  const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180;
  return {
    x: centerX + radius * Math.cos(angleInRadians),
    y: centerY + radius * Math.sin(angleInRadians),
  };
}

/**
 * Get the position of a data point on the radar chart
 * @param centerX - X coordinate of the chart center
 * @param centerY - Y coordinate of the chart center
 * @param maxRadius - Maximum radius of the chart
 * @param score - Score value (1-10)
 * @param index - Index of the data point (0-7 for 8 categories)
 * @param totalPoints - Total number of data points
 */
export function getPointPosition(
  centerX: number,
  centerY: number,
  maxRadius: number,
  score: number,
  index: number,
  totalPoints: number
): Point {
  const angleStep = 360 / totalPoints;
  const angle = index * angleStep;
  // Normalize score to radius (score 10 = maxRadius, score 1 = maxRadius * 0.1)
  const radius = (score / 10) * maxRadius;
  return polarToCartesian(centerX, centerY, radius, angle);
}

/**
 * Get the position for a label around the perimeter
 * @param centerX - X coordinate of the chart center
 * @param centerY - Y coordinate of the chart center
 * @param radius - Radius for label placement (slightly outside the chart)
 * @param index - Index of the label (0-7 for 8 categories)
 * @param totalPoints - Total number of labels
 */
export function getLabelPosition(
  centerX: number,
  centerY: number,
  radius: number,
  index: number,
  totalPoints: number
): Point {
  const angleStep = 360 / totalPoints;
  const angle = index * angleStep;
  return polarToCartesian(centerX, centerY, radius, angle);
}

/**
 * Get the text anchor based on the angle position
 * @param index - Index of the label
 * @param totalPoints - Total number of labels
 */
export function getTextAnchor(
  index: number,
  totalPoints: number
): "start" | "middle" | "end" {
  const angle = (index * 360) / totalPoints;
  // Right side
  if (angle > 30 && angle < 150) return "start";
  // Left side
  if (angle > 210 && angle < 330) return "end";
  // Top and bottom
  return "middle";
}

/**
 * Get vertical alignment based on the angle position
 * @param index - Index of the label
 * @param totalPoints - Total number of labels
 */
export function getDominantBaseline(
  index: number,
  totalPoints: number
): "hanging" | "middle" | "auto" {
  const angle = (index * 360) / totalPoints;
  // Top area
  if (angle < 60 || angle > 300) return "auto";
  // Bottom area
  if (angle > 120 && angle < 240) return "hanging";
  // Sides
  return "middle";
}

/**
 * Generate polygon points string for SVG
 * @param points - Array of Point objects
 */
export function pointsToPolygonString(points: Point[]): string {
  return points.map((p) => `${p.x},${p.y}`).join(" ");
}

/**
 * Get score opacity based on value - higher scores are more vivid
 * @param score - Score value (1-10)
 */
export function getScoreOpacity(score: number): number {
  // Map score 1-10 to opacity 0.5-1.0
  return 0.5 + (score / 10) * 0.5;
}
