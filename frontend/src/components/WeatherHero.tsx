"use client";

import { ForecastChips, type ChipItem } from "@/components/ForecastChips";
import Image from "next/image";

// 日本語訳からアイコンを決める
function getWeatherIconJa(ja: string): string {
  if (ja.includes("晴")) return "☀️";
  if (ja.includes("雨")) return "🌧️";
  if (ja.includes("曇")) return "☁️";
  if (ja.includes("雪")) return "❄️";
  if (ja.includes("雷")) return "⚡️";
  return "🌈";
}

export function WeatherHero({
  pika, // 例: "ピカピカ〜♪ ピッピカチュウ！"
  ja, // 例: "晴れ"
  location, // 例: "東京"（任意）
  items,
  avatarSrc = "/mascot.png",
}: {
  pika: string;
  ja: string;
  location?: string;
  items: ReadonlyArray<ChipItem>;
  avatarSrc?: string;
}) {
  const icon = getWeatherIconJa(ja);

  return (
    <div className="card p-5 md:p-6">
      {/* 縦に：上＝吹き出し、下＝ピカチュウ */}
      <div className="flex flex-col items-center gap-8">
        {/* 吹き出し（下向きしっぽ → ピカチュウを指す） */}
        <div className="speech speech-xl speech--bottom w-full max-w-3xl">
          {/* ピカチュウ語（少し小さめ） */}
          <div className="flex items-center gap-2 text-[26px] md:text-[30px] font-semibold text-slate-700">
            <span className="text-yellow-500" aria-hidden>
              ⚡
            </span>
            <span>{pika}</span>
          </div>

          {/* 日本語訳：左に「要約：」 */}
          <div className="mt-3 flex items-end gap-4">
            <span className="flex items-center gap-2 text-[16px] md:text-[18px] font-medium text-slate-500 translate-y-1">
              <span
                className="inline-block h-3 w-3 rounded-sm bg-sky-500"
                aria-hidden
              />
              <span>要約：</span>
            </span>
            <div className="flex items-center gap-3 text-[42px] md:text-[52px] font-extrabold text-slate-900">
              <span>{icon}</span>
              <span>{ja}</span>
            </div>
          </div>

          {/* 地域（任意） */}
          {location && (
            <div className="mt-2 text-sm text-gray-500">地域：{location}</div>
          )}

          <h3 className="mt-6 mb-2 text-sm font-medium text-gray-500">
            今日からの天気
          </h3>
          <ForecastChips items={items} />
        </div>

        {/* ピカチュウ（吹き出しの下） */}
        <div className="flex justify-center">
          <Image
            src={avatarSrc}
            alt="ピカチュウ"
            width={360}
            height={360}
            priority
            className="w-[220px] md:w-[280px] lg:w-[360px] h-auto drop-shadow-[0_22px_38px_rgba(0,0,0,.20)] select-none"
          />
        </div>
      </div>
    </div>
  );
}
