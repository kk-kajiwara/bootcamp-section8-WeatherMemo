"use client";

import { apiFetch } from "@/lib/apiFetch";
import { useState } from "react";

type Props = {
  memoId: number;
  onDone: () => void;
};

export function DeleteButton({ memoId, onDone }: Props) {
  const [busy, setBusy] = useState(false);

  const del = async () => {
    if (!confirm("このメモを削除しますか？")) return;
    setBusy(true);
    try {
      const res = await apiFetch(`/memos/${memoId}`, { method: "DELETE" });
      if (!res.ok) {
        const t = await res.text().catch(() => "");
        throw new Error(`HTTP ${res.status} ${res.statusText} ${t}`);
      }
      onDone();
    } catch (e) {
      alert(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      className="rounded border px-3 py-1 text-sm hover:bg-gray-50 disabled:opacity-60"
      onClick={del}
      disabled={busy}
    >
      削除
    </button>
  );
}
