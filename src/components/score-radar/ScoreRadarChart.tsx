"use client";

import { useState, useEffect, useMemo } from "react";
import { cn } from "@/lib/utils";
import {
  polarToCartesian,
  getPointPosition,
  getLabelPosition,
  getTextAnchor,
  getDominantBaseline,
  pointsToPolygonString,
  getScoreOpacity,
  type Point,
} from "./radar-utils";

export interface ScoreData {
  key: string;
  label: string;
  score: number;
  isEdited: boolean;
  editedAt?: number;
}

interface ScoreRadarChartProps {
  scores: ScoreData[];
  activeKey?: string | null;
  onActiveKeyChange?: (key: string | null) => void;
  onPointClick?: (key: string) => void;
}

// Chart dimensions
const SIZE = 340;
const CENTER = SIZE / 2;
const MAX_RADIUS = 100;
const LABEL_RADIUS = MAX_RADIUS + 35;
const GRID_LEVELS = [2, 4, 6, 8, 10];

export function ScoreRadarChart({
  scores,
  activeKey: externalActiveKey,
  onActiveKeyChange,
  onPointClick,
}: ScoreRadarChartProps) {
  const [internalHoveredKey, setInternalHoveredKey] = useState<string | null>(null);
  const [isAnimated, setIsAnimated] = useState(false);

  // Use external state if provided, fallback to internal
  const hoveredKey = externalActiveKey !== undefined ? externalActiveKey : internalHoveredKey;
  const setHoveredKey = (key: string | null) => {
    if (onActiveKeyChange) {
      onActiveKeyChange(key);
    } else {
      setInternalHoveredKey(key);
    }
  };

  // Trigger entry animation on mount
  useEffect(() => {
    const timer = setTimeout(() => setIsAnimated(true), 50);
    return () => clearTimeout(timer);
  }, []);

  const totalPoints = scores.length;

  // Calculate polygon points
  const polygonPoints = useMemo(() => {
    return scores.map((data, index) =>
      getPointPosition(CENTER, CENTER, MAX_RADIUS, data.score, index, totalPoints)
    );
  }, [scores, totalPoints]);

  // Calculate average score for display
  const avgScore = useMemo(() => {
    const sum = scores.reduce((acc, s) => acc + s.score, 0);
    return (sum / scores.length).toFixed(1);
  }, [scores]);

  return (
    <div className="flex flex-col items-center gap-4">
      <svg
        width={SIZE}
        height={SIZE}
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className="overflow-visible"
      >
        <defs>
          {/* Purple gradient for the fill */}
          <linearGradient id="radarFill" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.4" />
            <stop offset="100%" stopColor="var(--primary)" stopOpacity="0.2" />
          </linearGradient>
          {/* Glow filter */}
          <filter id="radarGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Background grid circles */}
        {GRID_LEVELS.map((level) => {
          const radius = (level / 10) * MAX_RADIUS;
          return (
            <circle
              key={level}
              cx={CENTER}
              cy={CENTER}
              r={radius}
              fill="none"
              stroke="currentColor"
              strokeOpacity={0.1}
              strokeWidth={1}
              className="text-foreground"
            />
          );
        })}

        {/* Axis lines from center to each point */}
        {scores.map((_, index) => {
          const endPoint = polarToCartesian(
            CENTER,
            CENTER,
            MAX_RADIUS,
            (index * 360) / totalPoints
          );
          return (
            <line
              key={index}
              x1={CENTER}
              y1={CENTER}
              x2={endPoint.x}
              y2={endPoint.y}
              stroke="currentColor"
              strokeOpacity={0.1}
              strokeWidth={1}
              className="text-foreground"
            />
          );
        })}

        {/* Data polygon */}
        <polygon
          points={pointsToPolygonString(polygonPoints)}
          fill="url(#radarFill)"
          stroke="var(--primary)"
          strokeWidth={2}
          strokeLinejoin="round"
          filter="url(#radarGlow)"
          className={cn(
            "transition-all duration-500 ease-out",
            isAnimated ? "opacity-100" : "opacity-0"
          )}
          style={{
            transformOrigin: `${CENTER}px ${CENTER}px`,
            transform: isAnimated ? "scale(1)" : "scale(0)",
          }}
        />

        {/* Interactive data points */}
        {scores.map((data, index) => {
          const point = polygonPoints[index];
          const opacity = getScoreOpacity(data.score);
          const isHovered = hoveredKey === data.key;

          return (
            <RadarPoint
              key={data.key}
              data={data}
              point={point}
              opacity={opacity}
              isHovered={isHovered}
              isAnimated={isAnimated}
              animationDelay={index * 50}
              onHover={(hovered) => setHoveredKey(hovered ? data.key : null)}
              onClick={() => onPointClick?.(data.key)}
            />
          );
        })}

        {/* Category labels */}
        {scores.map((data, index) => {
          const labelPos = getLabelPosition(CENTER, CENTER, LABEL_RADIUS, index, totalPoints);
          const textAnchor = getTextAnchor(index, totalPoints);
          const dominantBaseline = getDominantBaseline(index, totalPoints);
          const isHovered = hoveredKey === data.key;

          return (
            <g
              key={data.key}
              className="cursor-pointer"
              onMouseEnter={() => setHoveredKey(data.key)}
              onMouseLeave={() => setHoveredKey(null)}
              onClick={() => onPointClick?.(data.key)}
            >
              <text
                x={labelPos.x}
                y={labelPos.y}
                textAnchor={textAnchor}
                dominantBaseline={dominantBaseline}
                className={cn(
                  "text-xs font-semibold tracking-tight fill-current transition-all duration-200 select-none",
                  isHovered ? "text-foreground" : "text-muted-foreground/80"
                )}
              >
                {formatLabel(data.label)}
              </text>
            </g>
          );
        })}

        {/* Center score display - shows hovered/selected category or average */}
        {(() => {
          const activeScore = hoveredKey ? scores.find(s => s.key === hoveredKey) : null;
          if (activeScore) {
            return (
              <>
                <text
                  x={CENTER}
                  y={CENTER - 16}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  className="text-[11px] uppercase tracking-widest fill-current text-muted-foreground transition-opacity"
                >
                  {formatLabel(activeScore.label)}
                </text>
                <text
                  x={CENTER}
                  y={CENTER + 10}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  className="text-3xl font-bold fill-current text-foreground font-mono tabular-nums"
                >
                  {activeScore.score}/10
                </text>
              </>
            );
          }
          return (
            <>
              <text
                x={CENTER}
                y={CENTER - 6}
                textAnchor="middle"
                dominantBaseline="middle"
                className="text-3xl font-bold fill-current text-foreground font-mono tabular-nums"
              >
                {avgScore}
              </text>
              <text
                x={CENTER}
                y={CENTER + 18}
                textAnchor="middle"
                dominantBaseline="middle"
                className="text-[11px] uppercase tracking-widest fill-current text-muted-foreground"
              >
                average
              </text>
            </>
          );
        })()}
      </svg>

      {/* Legend for edited scores */}
      {scores.some((s) => s.isEdited) && (
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-[var(--score-edited)] ring-2 ring-[var(--score-edited)]/30" />
            Manually edited
          </span>
        </div>
      )}
    </div>
  );
}

// Radar point component with hover functionality
interface RadarPointProps {
  data: ScoreData;
  point: Point;
  opacity: number;
  isHovered: boolean;
  isAnimated: boolean;
  animationDelay: number;
  onHover: (hovered: boolean) => void;
  onClick?: () => void;
}

function RadarPoint({
  data,
  point,
  opacity,
  isHovered,
  isAnimated,
  animationDelay,
  onHover,
  onClick,
}: RadarPointProps) {
  const baseRadius = 6;
  const hoverRadius = 8;
  const currentRadius = isHovered ? hoverRadius : baseRadius;

  // Edit indicator ring
  const showEditRing = data.isEdited;

  return (
    <g>
      {/* Edit indicator ring */}
      {showEditRing && (
        <circle
          cx={point.x}
          cy={point.y}
          r={currentRadius + 4}
          fill="none"
          stroke="var(--score-edited)"
          strokeWidth={2}
          strokeOpacity={0.6}
          className={cn(
            "transition-all duration-300",
            isAnimated ? "opacity-100" : "opacity-0"
          )}
          style={{
            transitionDelay: `${animationDelay}ms`,
          }}
        />
      )}

      {/* Main point circle - uses primary purple with opacity based on score */}
      <circle
        cx={point.x}
        cy={point.y}
        r={currentRadius}
        fill="var(--primary)"
        fillOpacity={opacity}
        stroke="var(--primary)"
        strokeWidth={2}
        className={cn(
          "cursor-pointer transition-all duration-150 hover:drop-shadow-lg",
          isAnimated ? "opacity-100" : "opacity-0"
        )}
        style={{
          transitionDelay: isAnimated ? "0ms" : `${animationDelay}ms`,
          transform: isAnimated ? "scale(1)" : "scale(0)",
          transformOrigin: `${point.x}px ${point.y}px`,
        }}
        onMouseEnter={() => onHover(true)}
        onMouseLeave={() => onHover(false)}
        onClick={() => onClick?.()}
      />
    </g>
  );
}

// Format long labels to be more compact
function formatLabel(label: string): string {
  // Shorten common patterns
  const shortenMap: Record<string, string> = {
    "Role Type & Autonomy": "Role & Autonomy",
    "Work Location": "Location",
    "Compensation": "Compensation",
    "Pace & Culture": "Culture",
    "Technical Nature": "Technical",
    "AI-Forward Signals": "AI Signals",
    "Schedule & Travel": "Schedule",
    "Red Flags": "Red Flags",
  };
  return shortenMap[label] || label;
}
