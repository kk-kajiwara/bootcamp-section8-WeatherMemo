"use client";

import { auth, googleProvider } from "@/lib/firebase";
import {
  signInWithEmailAndPassword,
  signOut,
  signInWithPopup,
} from "firebase/auth";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Page() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const router = useRouter();

  const errMsg = (e: unknown) => (e instanceof Error ? e.message : String(e));

  const loginEmail = async () => {
    try {
      await signInWithEmailAndPassword(auth, email, password);
      setMsg("Emailでログイン成功");
      router.push("/weather"); // ← 成功後に /weather へ
    } catch (e: unknown) {
      setMsg(`失敗: ${errMsg(e)}`);
    }
  };

  const loginGoogle = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      setMsg("Googleでログイン成功");
      router.push("/weather"); // ← 成功後に /weather へ
    } catch (e: unknown) {
      setMsg(`失敗: ${errMsg(e)}`);
    }
  };

  const logout = async () => {
    await signOut(auth);
    setMsg("ログアウトしました");
  };

  return (
    <div className="min-h-[calc(100dvh-40px)] grid place-items-center p-6">
      <div className="w-full max-w-md space-y-6 rounded-2xl border p-6 shadow-sm bg-white">
        <h1 className="text-2xl font-bold">ログイン</h1>

        <div className="space-y-3">
          <label className="block">
            <span className="block text-sm text-gray-600">Email</span>
            <input
              className="mt-1 w-full rounded-lg border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="you@example.com"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>

          <label className="block">
            <span className="block text-sm text-gray-600">Password</span>
            <input
              className="mt-1 w-full rounded-lg border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="••••••••"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>

          <button
            className="w-full rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 active:translate-y-px"
            onClick={loginEmail}
          >
            Emailでログイン
          </button>
        </div>

        <div className="space-y-3">
          <button
            className="w-full rounded-lg border px-4 py-2 hover:bg-gray-50 active:translate-y-px"
            onClick={loginGoogle}
          >
            Googleでログイン
          </button>

          <button
            className="w-full rounded-lg border px-4 py-2 text-gray-600 hover:bg-gray-50 active:translate-y-px"
            onClick={logout}
          >
            ログアウト
          </button>
        </div>

        <p
          className={`min-h-6 text-sm ${
            msg.startsWith("失敗") ? "text-red-600" : "text-gray-600"
          }`}
        >
          {msg}
        </p>
      </div>
    </div>
  );
}
