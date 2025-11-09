// apps/frontend/src/lib/firebase.ts
import { initializeApp, getApps } from "firebase/app";
import type { Auth } from "firebase/auth";
import {
  getAuth,
  setPersistence,
  browserLocalPersistence,
  GoogleAuthProvider,
} from "firebase/auth";

// NEXT_PUBLIC_* は Next.js のビルド時に埋め込まれる
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY!,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN!,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID!,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET!,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID!,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID!,
};

// アプリ初期化（複数初期化を防止）
export const app = getApps().length
  ? getApps()[0]
  : initializeApp(firebaseConfig);

/**
 * Auth はブラウザ専用（window 依存）なので SSR では触らない。
 * サーバーで読み込まれても壊れないようにガードする。
 */
export const auth: Auth =
  typeof window !== "undefined"
    ? getAuth(app)
    : // サーバー側で誤って使われた場合はランタイムで落ちるより“型だけ満たす”ダミーを返す
      ({} as unknown as Auth);

// 永続化や言語設定も“ブラウザ時だけ”
if (typeof window !== "undefined") {
  setPersistence(auth, browserLocalPersistence).catch(() => {
    // Safari プライベート等で失敗しても致命ではない
  });
  auth.languageCode = "ja";
}

// Google サインイン（必要に応じてUI側で使用）
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

/* （参考・不要ならそのまま）
import { connectAuthEmulator } from "firebase/auth"
if (process.env.NEXT_PUBLIC_USE_AUTH_EMULATOR === "1" && typeof window !== "undefined") {
  connectAuthEmulator(auth, "http://localhost:9099")
}
*/
