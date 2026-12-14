import type { CSSProperties } from "react";

// Small wreath beside the brand, with twinkling lights. Shown only in the Christmas season.
export function ChristmasWreath() {
  const leaves = Array.from({ length: 12 }, (_, i) => (i * 360) / 12);
  const lights = [
    { x: 16, y: 4.5, color: "#f4d27a", delay: "0s" },
    { x: 26.5, y: 11, color: "#ff6b6b", delay: "0.6s" },
    { x: 25, y: 23, color: "#f4d27a", delay: "1.2s" },
    { x: 7, y: 23, color: "#ff6b6b", delay: "1.8s" },
    { x: 5.5, y: 11, color: "#f4d27a", delay: "2.4s" },
  ];
  return (
    <svg viewBox="0 0 32 32" role="img" aria-label="Feliz Natal" className="christmas-wreath h-8 w-8 shrink-0">
      <title>Feliz Natal</title>
      {leaves.map((angle) => (
        <ellipse
          key={angle}
          cx="16"
          cy="5.5"
          rx="3.2"
          ry="2"
          fill={angle % 60 === 0 ? "#2f8f4e" : "#1f6e3a"}
          transform={`rotate(${angle} 16 16)`}
        />
      ))}
      {lights.map((light) => (
        <circle
          key={`${light.x}-${light.y}`}
          cx={light.x}
          cy={light.y}
          r="1.3"
          fill={light.color}
          className="christmas-light"
          style={{ animationDelay: light.delay }}
        />
      ))}
      {/* Bow */}
      <path d="M16 26.5 12.2 24.2c-.8-.5-.8 3.6 0 3.2Z" fill="#d93b3b" />
      <path d="M16 26.5 19.8 24.2c.8-.5.8 3.6 0 3.2Z" fill="#d93b3b" />
      <path d="M15.4 27 14 31h1.4l.6-2 .6 2H18l-1.4-4Z" fill="#b82e2e" />
      <circle cx="16" cy="26.5" r="1.2" fill="#f05252" />
    </svg>
  );
}

// A few slow snowflakes drifting across the sidebar header. Decorative only: it never captures clicks.
const SNOWFLAKES = [
  { left: "6%", size: 3, duration: "9s", delay: "0s" },
  { left: "18%", size: 2, duration: "12s", delay: "3s" },
  { left: "31%", size: 3, duration: "10s", delay: "6s" },
  { left: "44%", size: 2, duration: "13s", delay: "1.5s" },
  { left: "57%", size: 3, duration: "11s", delay: "4.5s" },
  { left: "70%", size: 2, duration: "9.5s", delay: "7s" },
  { left: "82%", size: 3, duration: "12.5s", delay: "2s" },
  { left: "93%", size: 2, duration: "10.5s", delay: "5.5s" },
];

export function ChristmasSnow() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {SNOWFLAKES.map((flake) => (
        <span
          key={flake.left}
          className="christmas-snowflake"
          style={
            {
              left: flake.left,
              width: flake.size,
              height: flake.size,
              animationDuration: flake.duration,
              animationDelay: flake.delay,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
