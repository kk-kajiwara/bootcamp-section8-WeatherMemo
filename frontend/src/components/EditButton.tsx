"use client";

import { useState } from "react";
import { apiFetch } from "@/lib/apiFetch";

type Props = {
  memoId: number;
  initial: string;
  onDone: () => void;
};

export function EditButton({ memoId, initial, onDone }: Props) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const save = async () => {
    if (!text.trim()) return;
    setBusy(true);
    setErr("");
    try {
      const res = await apiFetch(`/memos/${memoId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: text.trim() }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status} ${await res.text()}`);
      setOpen(false);
      onDone();
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <button
        className="rounded border px-3 py-1 text-sm hover:bg-gray-50"
        onClick={() => setOpen(true)}
      >
        編集
      </button>

      {open && (
        <div className="fixed inset-0 grid place-items-center bg-black/30 z-50">
          <div className="bg-white w-[min(92vw,420px)] rounded-xl shadow p-4 space-y-3">
            <h2 className="font-semibold text-lg">メモを編集</h2>
            <textarea
              className="w-full border rounded p-2 min-h-28"
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={2000}
            />
            {err && <p className="text-sm text-red-600">{err}</p>}
            <div className="flex justify-end gap-2">
              <button
                className="rounded border px-3 py-1"
                onClick={() => setOpen(false)}
                disabled={busy}
              >
                キャンセル
              </button>
              <button
                className="rounded bg-blue-600 text-white px-3 py-1 disabled:opacity-50"
                onClick={save}
                disabled={busy || !text.trim()}
              >
                保存
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
