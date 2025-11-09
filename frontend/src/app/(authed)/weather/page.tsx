"use client";

import type { ChipItem } from "@/components/ForecastChips";
import { Toast } from "@/components/Toast";
import { WeatherHero } from "@/components/WeatherHero";
import { WeatherMemoPanel } from "@/components/WeatherMemoPanel";
import { apiFetch } from "@/lib/apiFetch";
import { useEffect, useMemo, useState } from "react";

type WeatherRes = { summaryPika: string; summaryJa: string; location?: string };

function toPikaSpeech(text: string): string {
  const t = text.toLowerCase().trim();
  if (/(sun|clear)/.test(t)) return "ピカピカ〜♪ ピッピカチュウ！";
  if (/cloud/.test(t)) return "ピカ…ピ？（くもり〜）";
  if (/rain|shower|drizzle/.test(t)) return "ピカ…チュウ…（あめ…）";
  if (/snow/.test(t)) return "ピカピ！ピカ！（ゆき！）";
  if (/thunder|storm/.test(t)) return "ピカチュウ⚡️⚡️";
  return `ピカ？（${text}）`;
}

export default function WeatherPage() {
  const [data, setData] = useState<WeatherRes | null>(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const fetchWeather = async () => {
    setBusy(true);
    setErr("");
    try {
      const res = await apiFetch("/weather/today");
      if (!res.ok) throw new Error(`HTTP ${res.status} ${res.statusText}`);
      const json: WeatherRes = await res.json();
      setData(json);
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
      setData(null);
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    fetchWeather();
  }, []);

  const pika = useMemo(
    () => (data ? toPikaSpeech(data.summaryPika) : ""),
    [data],
  );
  const ja = data?.summaryJa ?? "";
  const location = data?.location ?? "";
  const items: ChipItem[] = [];

  return (
    /* ここが全画面ラッパー（背景用） */
    <div className="min-h-screen relative">
      {/* 背景画像レイヤー（画面全体に画像を敷く） */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: "url(/poke_sunny.jpg)",
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          filter: "brightness(0.95)",
        }}
        aria-hidden="true"
      />

      {/* オーバーレイ（画像が濃すぎ/薄すぎるときに読みやすくする） */}
      <div className="absolute inset-0 bg-black/15" aria-hidden="true" />

      {/* コンテンツ（上に乗る） */}
      <div className="relative z-10 mx-auto max-w-5xl p-4 space-y-8">
        {/* ヘッダー */}
        <header className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-white drop-shadow">
            ピカチュウ天気メモ
          </h1>
          <button
            onClick={fetchWeather}
            disabled={busy}
            className="rounded border px-3 py-1 text-sm bg-white/80 hover:bg-white/90 text-gray-700 disabled:opacity-50"
          >
            再取得
          </button>
        </header>

        {/* 天気ヒーロー */}
        {data && (
          <div data-testid="weather-card">
            <WeatherHero
              pika={pika}
              ja={ja}
              location={location}
              items={items}
            />
          </div>
        )}
        {!data && !err && (
          <div className="text-gray-200">読み込み中…（数秒お待ちください）</div>
        )}

        {/* メモ欄（元のまま） */}
        <WeatherMemoPanel />

        {/* エラートースト */}
        <Toast open={!!err} type="error" onClose={() => setErr("")}>
          取得に失敗しました：{err}
        </Toast>
      </div>
    </div>
  );
}
