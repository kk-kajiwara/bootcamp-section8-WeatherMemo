"use client";

/** WMO weather_code を表示カテゴリに正規化 */
export function normalizeWmo(code: number): IconKind {
  if (code === 0) return "sunny"; // Clear sky
  if ([1, 2, 3].includes(code)) return "cloud-sun"; // Mainly clear / partly / overcast
  if ([45, 48].includes(code)) return "fog";
  if ([51, 53, 55, 56, 57].includes(code)) return "drizzle";
  if ([61, 63, 65, 66, 67].includes(code)) return "rain";
  if ([71, 73, 75, 77].includes(code)) return "snow";
  if ([80, 81, 82].includes(code)) return "shower";
  if ([85, 86].includes(code)) return "snow-shower";
  if ([95, 96, 99].includes(code)) return "thunder";
  return "cloud";
}

export type IconKind =
  | "sunny"
  | "cloud"
  | "cloud-sun"
  | "fog"
  | "drizzle"
  | "rain"
  | "shower"
  | "snow"
  | "snow-shower"
  | "thunder";

/** シンプルSVG。Tailwindの text-* で色が付く */
export function OMIcon({
  code,
  className = "w-6 h-6",
}: {
  code: number;
  className?: string;
}) {
  const kind = normalizeWmo(code);
  const c = "stroke-current fill-none";
  switch (kind) {
    case "sunny":
      return (
        <svg viewBox="0 0 24 24" className={className}>
          <circle cx="12" cy="12" r="4" className={c} />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((d) => (
            <line
              key={d}
              x1="12"
              y1="2"
              x2="12"
              y2="5"
              transform={`rotate(${d} 12 12)`}
              className={c}
            />
          ))}
        </svg>
      );
    case "cloud":
      return (
        <svg viewBox="0 0 24 24" className={className}>
          <path
            d="M7 16h10a3 3 0 0 0 0-6 5 5 0 0 0-9.5 1.5A3.5 3.5 0 0 0 7 16Z"
            className={c}
          />
        </svg>
      );
    case "cloud-sun":
      return (
        <svg viewBox="0 0 24 24" className={className}>
          <circle cx="6" cy="7" r="2.2" className={c} />
          <path
            d="M6 2v2M6 10v2M1 7h2M9 7h2M3.8 3.8l1.4 1.4M3.8 10.2l1.4-1.4"
            className={c}
          />
          <path d="M8 17h9a3 3 0 0 0 0-6 5 5 0 0 0-9 1.6" className={c} />
        </svg>
      );
    case "fog":
      return (
        <svg viewBox="0 0 24 24" className={className}>
          <path d="M4 9h16M3 12h18M5 15h14" className={c} />
        </svg>
      );
    case "drizzle":
      return (
        <svg viewBox="0 0 24 24" className={className}>
          <path
            d="M7 14h10a3 3 0 0 0 0-6 5 5 0 0 0-9.5 1.5A3.5 3.5 0 0 0 7 14Z"
            className={c}
          />
          <path d="M9 16l-1 3M13 16l-1 3M17 16l-1 3" className={c} />
        </svg>
      );
    case "rain":
    case "shower":
      return (
        <svg viewBox="0 0 24 24" className={className}>
          <path
            d="M7 13h10a3 3 0 0 0 0-6 5 5 0 0 0-9.5 1.5A3.5 3.5 0 0 0 7 13Z"
            className={c}
          />
          <path d="M8 16l-1.2 3M12 16l-1.2 3M16 16l-1.2 3" className={c} />
        </svg>
      );
    case "snow":
    case "snow-shower":
      return (
        <svg viewBox="0 0 24 24" className={className}>
          <path
            d="M7 13h10a3 3 0 0 0 0-6 5 5 0 0 0-9.5 1.5A3.5 3.5 0 0 0 7 13Z"
            className={c}
          />
          <path
            d="M9 16l1 1M12 16l1 1M15 16l1 1M10.5 18l1 1M13.5 18l1 1"
            className={c}
          />
        </svg>
      );
    case "thunder":
      return (
        <svg viewBox="0 0 24 24" className={className}>
          <path
            d="M7 13h10a3 3 0 0 0 0-6 5 5 0 0 0-9.5 1.5A3.5 3.5 0 0 0 7 13Z"
            className={c}
          />
          <path d="M12 15l-3 6 6-5h-3l3-6" className={c} />
        </svg>
      );
  }
}
