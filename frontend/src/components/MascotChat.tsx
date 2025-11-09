"use client";

import Image from "next/image";

type SizeToken = "sm" | "md" | "lg" | "xl";
type Side = "left" | "right";

/** 吹き出し（しっぽ付き）＋アバター。ピカ語＋日本語訳を並べて表示 */
export function MascotChat({
  pika,
  ja,
  avatarSrc = "/mascot.png",
  alt = "ピカチュウ",
  size = "lg",
  side = "left",
}: {
  pika: string;
  ja: string;
  avatarSrc?: string;
  alt?: string;
  size?: SizeToken;
  side?: Side; // 右側に置きたいときは "right"
}) {
  const avatarSize =
    size === "xl" ? 96 : size === "lg" ? 80 : size === "md" ? 64 : 48;
  const gap = size === "xl" ? "gap-4" : size === "lg" ? "gap-3" : "gap-2";

  // 吹き出し内のタイポグラフィ
  const pikaClass =
    "font-semibold leading-tight text-yellow-700 flex items-center gap-1";
  const jaClass = "mt-1 text-[0.95em] text-gray-600";

  return (
    <div
      className={[
        "flex items-start",
        gap,
        side === "right" ? "justify-end" : "justify-start",
      ].join(" ")}
    >
      {/* 左側アバター */}
      {side === "left" && (
        <div
          className="rounded-2xl ring-1 ring-black/10 overflow-hidden bg-yellow-50 shrink-0"
          style={{ width: avatarSize, height: avatarSize }}
        >
          <Image
            src={avatarSrc}
            width={avatarSize}
            height={avatarSize}
            alt={alt}
          />
        </div>
      )}

      {/* 吹き出し本体 */}
      <div
        className={`bubble ${side === "left" ? "bubble--left" : "bubble--right"} max-w-[min(720px,90vw)]`}
      >
        <p className={pikaClass} data-testid="summary-pika">
          <span aria-hidden>⚡</span>
          {pika}
        </p>
        <p className={jaClass} data-testid="summary-ja">
          {ja}
        </p>
      </div>

      {/* 右側アバター */}
      {side === "right" && (
        <div
          className="rounded-2xl ring-1 ring-black/10 overflow-hidden bg-yellow-50 shrink-0"
          style={{ width: avatarSize, height: avatarSize }}
        >
          <Image
            src={avatarSrc}
            width={avatarSize}
            height={avatarSize}
            alt={alt}
          />
        </div>
      )}
    </div>
  );
}
