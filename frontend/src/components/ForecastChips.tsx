"use client";

import { WeatherIcon } from "@/components/WeatherIcon";

export type ChipItem = {
  dayLabel: string; // "今日" / "明日" / "3日後"
  kind:
    | "sunny"
    | "cloudy"
    | "rain"
    | "thunder"
    | "snow"
    | "sun-cloud"
    | "rain-cloud";
  hi?: number; // 最高
  lo?: number; // 最低
  pop?: number; // 降水確率(%)
};

export function ForecastChips({
  items = [] as ReadonlyArray<ChipItem>,
}: {
  items?: ReadonlyArray<ChipItem>;
}) {
  return (
    <div className="overflow-x-auto">
      <div className="flex min-w-max gap-3">
        {items.map((it, i) => (
          <div
            key={i}
            className="w-[112px] shrink-0 rounded-2xl border bg-white p-3 text-center shadow-sm ring-1 ring-black/5 hover:shadow-md transition"
            data-testid="forecast-chip"
          >
            <div className="mb-1 text-[11px] font-medium text-gray-600">
              {it.dayLabel}
            </div>

            <div className="mb-1 flex items-center justify-center">
              <WeatherIcon kind={it.kind} className="h-6 w-6 text-gray-700" />
            </div>

            <div className="text-[12px]">
              {it.hi !== undefined && (
                <span className="font-semibold text-red-600">{it.hi}°</span>
              )}
              {it.lo !== undefined && (
                <span className="ml-1 text-blue-600">{it.lo}°</span>
              )}
            </div>

            {it.pop !== undefined && (
              <div className="mt-0.5 text-[11px] text-gray-500">{it.pop}%</div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
