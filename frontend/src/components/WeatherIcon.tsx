// apps/frontend/src/components/WeatherIcon.tsx
"use client";

/**
 * シンプルな天気アイコン（Tailwind の text-* で色が付く）
 * 使い方:
 *   <WeatherIcon kind="sunny" className="h-5 w-5" />
 */
type Kind =
  | "sunny"
  | "cloudy"
  | "rain"
  | "thunder"
  | "snow"
  | "sun-cloud"
  | "rain-cloud";

export function WeatherIcon({
  kind,
  className = "h-5 w-5",
}: {
  kind: Kind;
  className?: string;
}) {
  const common = "stroke-current fill-none";
  switch (kind) {
    case "sunny":
      return (
        <svg viewBox="0 0 24 24" className={className}>
          <circle cx="12" cy="12" r="4" className={common} />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((d) => (
            <line
              key={d}
              x1="12"
              y1="2"
              x2="12"
              y2="5"
              transform={`rotate(${d} 12 12)`}
              className={common}
            />
          ))}
        </svg>
      );
    case "cloudy":
      return (
        <svg viewBox="0 0 24 24" className={className}>
          <path
            d="M7 16h10a3 3 0 0 0 0-6 5 5 0 0 0-9.7-1.7A4 4 0 0 0 7 16Z"
            className={common}
          />
        </svg>
      );
    case "sun-cloud":
      return (
        <svg viewBox="0 0 24 24" className={className}>
          <circle cx="6" cy="8" r="2.5" className={common} />
          <path
            d="M6 3v2M6 11v2M1 8h2M9 8h2M3.8 4.8l1.4 1.4M3.8 11.2l1.4-1.4"
            className={common}
          />
          <path
            d="M8 17h9a3 3 0 0 0 0-6 5 5 0 0 0-9.2-1.6"
            className={common}
          />
        </svg>
      );
    case "rain":
      return (
        <svg viewBox="0 0 24 24" className={className}>
          <path
            d="M7 15h10a3 3 0 0 0 0-6 5 5 0 0 0-9.7-1.7A4 4 0 0 0 7 15Z"
            className={common}
          />
          <path d="M9 17l-1 3M13 17l-1 3M17 17l-1 3" className={common} />
        </svg>
      );
    case "rain-cloud":
      return (
        <svg viewBox="0 0 24 24" className={className}>
          <path
            d="M7 14h10a3 3 0 0 0 0-6 5 5 0 0 0-9.7-1.7A4 4 0 0 0 7 14Z"
            className={common}
          />
          <path d="M8 16l-1 3M12 16l-1 3M16 16l-1 3" className={common} />
        </svg>
      );
    case "thunder":
      return (
        <svg viewBox="0 0 24 24" className={className}>
          <path
            d="M7 14h10a3 3 0 0 0 0-6 5 5 0 0 0-9.7-1.7A4 4 0 0 0 7 14Z"
            className={common}
          />
          <path d="M12 15l-3 6 6-5h-3l3-6" className={common} />
        </svg>
      );
    case "snow":
      return (
        <svg viewBox="0 0 24 24" className={className}>
          <path
            d="M7 14h10a3 3 0 0 0 0-6 5 5 0 0 0-9.7-1.7A4 4 0 0 0 7 14Z"
            className={common}
          />
          <path
            d="M10 17l1 1M12 17l1 1M14 17l1 1M11 19l1 1M13 19l1 1"
            className={common}
          />
        </svg>
      );
  }
}
