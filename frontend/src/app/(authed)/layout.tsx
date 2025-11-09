// apps/frontend/src/app/(authed)/layout.tsx
"use client";

import { ReactNode } from "react";
import { useAuthGuard } from "@/hooks/useAuth";

export default function AuthedLayout({ children }: { children: ReactNode }) {
  const { loading } = useAuthGuard();
  if (loading) return <div className="p-6">認証状態を確認中...</div>;
  return <>{children}</>;
}
