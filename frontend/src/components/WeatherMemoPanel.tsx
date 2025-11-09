"use client";

import { useEffect, useState, useCallback } from "react";
import { apiFetch, apiGetJson, apiPostJson } from "@/lib/apiFetch";
import { EditButton } from "@/components/EditButton";
import { DeleteButton } from "@/components/DeleteButton";

type Memo = {
  id: number;
  content: string;
  created_at?: string | null;
};

export function WeatherMemoPanel() {
  const [text, setText] = useState("");
  const [list, setList] = useState<Memo[]>([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const fetchList = useCallback(async () => {
    try {
      const data = await apiGetJson<Memo[]>("/memos?mine=1");
      setList(data);
      setErr("");
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
    }
  }, []);

  useEffect(() => {
    fetchList();
  }, [fetchList]);

  const createMemo = async () => {
    if (!text.trim()) return;
    setBusy(true);
    setErr("");
    try {
      await apiPostJson<Memo>("/memos", { content: text.trim() });
      setText("");
      await fetchList();
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  const onEditedOrDeleted = async () => {
    await fetchList();
  };

  return (
    <section className="space-y-4">
      <h2 className="text-xl font-bold">メモ</h2>

      {/* 作成カード */}
      <div className="card p-4">
        <label className="mb-2 block text-sm text-gray-600">新規メモ</label>
        <textarea
          className="input min-h-28"
          placeholder="メモ内容を入力"
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={2000}
        />
        <div className="mt-3 flex justify-end">
          <button
            onClick={createMemo}
            disabled={busy || !text.trim()}
            className="btn"
          >
            作成
          </button>
        </div>
        {err && (
          <p className="mt-3 text-sm text-red-600">
            HTTP 404 Not Found {err /* バックエンド未実装のとき */}
          </p>
        )}
      </div>

      {/* 一覧カード */}
      <div className="card overflow-hidden">
        <table className="table">
          <thead>
            <tr>
              <th className="w-[80px]">ID</th>
              <th>内容</th>
              <th className="w-[180px]">作成日時</th>
              <th className="w-[160px] text-right">操作</th>
            </tr>
          </thead>
          <tbody>
            {list.length === 0 ? (
              <tr>
                <td colSpan={4} className="p-8 text-center text-gray-500">
                  まだメモがありません
                </td>
              </tr>
            ) : (
              list.map((m) => (
                <tr key={m.id} className="align-top">
                  <td className="p-3 text-gray-600">{m.id}</td>
                  <td className="p-3 whitespace-pre-wrap">{m.content}</td>
                  <td className="p-3 text-gray-600">
                    {m.created_at
                      ? new Date(m.created_at).toLocaleString()
                      : "-"}
                  </td>
                  <td className="p-3">
                    <div className="flex justify-end gap-2">
                      <EditButton
                        memoId={m.id}
                        initial={m.content}
                        onDone={onEditedOrDeleted}
                      />
                      <DeleteButton memoId={m.id} onDone={onEditedOrDeleted} />
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
