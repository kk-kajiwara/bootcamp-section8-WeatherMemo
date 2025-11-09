"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/apiFetch";
import { Toast } from "@/components/Toast";
import { EditButton } from "@/components/EditButton";
import { DeleteButton } from "@/components/DeleteButton";

type Memo = {
  id: number;
  content: string;
  owner_id: number;
  created_at: string; // ISO
};

const FF_KEY = "enable_memo_ud"; // Feature Flag の保存キー

export default function MemosPage() {
  const [list, setList] = useState<Memo[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [okToast, setOkToast] = useState("");
  const [errToast, setErrToast] = useState("");
  const [ff, setFf] = useState<boolean>(() => {
    if (typeof window === "undefined") return true;
    const v = localStorage.getItem(FF_KEY);
    return v ? v === "1" : true; // 既定は ON
  });

  const fetchList = async () => {
    try {
      const res = await apiFetch("/memos?mine=1");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data: Memo[] = await res.json();
      setList(data);
    } catch (e) {
      setErrToast(
        "メモ一覧の取得に失敗しました：" +
          (e instanceof Error ? e.message : String(e)),
      );
    }
  };

  useEffect(() => {
    fetchList();
  }, []);

  const createMemo = async () => {
    if (!text.trim()) return;
    setBusy(true);
    try {
      const res = await apiFetch("/memos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: text.trim() }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status} ${await res.text()}`);
      setText("");
      await fetchList();
      setOkToast("作成しました");
    } catch (e) {
      setErrToast(
        "作成に失敗：" + (e instanceof Error ? e.message : String(e)),
      );
    } finally {
      setBusy(false);
    }
  };

  const onUpdated = async () => {
    await fetchList();
    setOkToast("更新しました");
  };

  const onDeleted = async () => {
    await fetchList();
    setOkToast("削除しました");
  };

  const toggleFlag = () => {
    const next = !ff;
    setFf(next);
    if (typeof window !== "undefined") {
      localStorage.setItem(FF_KEY, next ? "1" : "0");
    }
  };

  return (
    <div className="mx-auto max-w-3xl p-4 space-y-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">メモ</h1>
        <button
          onClick={toggleFlag}
          className="text-sm rounded border px-3 py-1 hover:bg-gray-50"
          aria-pressed={ff}
          title="更新/削除UIをON/OFF（Feature Flag）"
        >
          更新/削除UI: {ff ? "ON" : "OFF"}
        </button>
      </header>

      {/* 作成フォーム */}
      <section className="space-y-2">
        <label className="block text-sm text-gray-500">新規メモ</label>
        <textarea
          className="w-full min-h-24 rounded border p-2"
          value={text}
          maxLength={2000}
          placeholder="メモ内容を入力"
          onChange={(e) => setText(e.target.value)}
        />
        <div className="flex justify-end">
          <button
            className="rounded bg-blue-600 text-white px-4 py-2 disabled:opacity-50"
            onClick={createMemo}
            disabled={busy || !text.trim()}
          >
            作成
          </button>
        </div>
      </section>

      {/* 一覧 */}
      <section className="rounded-xl border bg-white shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-3 py-2 text-left">ID</th>
              <th className="px-3 py-2 text-left">内容</th>
              <th className="px-3 py-2 text-left w-40">作成日時</th>
              <th className="px-3 py-2 text-right w-40">操作</th>
            </tr>
          </thead>
          <tbody>
            {list.map((m) => (
              <tr key={m.id} className="border-t">
                <td className="px-3 py-2 align-top">{m.id}</td>
                <td className="px-3 py-2 align-top whitespace-pre-wrap">
                  {m.content}
                </td>
                <td className="px-3 py-2 align-top">
                  {new Date(m.created_at).toLocaleString()}
                </td>
                <td className="px-3 py-2 align-top">
                  <div className="flex justify-end gap-2">
                    {ff && (
                      <>
                        <EditButton
                          memoId={m.id}
                          initial={m.content}
                          onDone={onUpdated}
                        />
                        <DeleteButton memoId={m.id} onDone={onDeleted} />
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {list.length === 0 && (
              <tr>
                <td className="px-3 py-8 text-center text-gray-500" colSpan={4}>
                  まだメモがありません
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </section>

      {/* Toast */}
      <Toast open={!!okToast} type="success" onClose={() => setOkToast("")}>
        {okToast}
      </Toast>
      <Toast open={!!errToast} type="error" onClose={() => setErrToast("")}>
        {errToast}
      </Toast>
    </div>
  );
}
