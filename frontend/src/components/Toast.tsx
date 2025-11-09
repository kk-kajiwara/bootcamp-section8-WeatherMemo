"use client";

import { ReactNode, useEffect } from "react";

export function Toast({
  open,
  type = "success",
  children,
  onClose,
}: {
  open: boolean;
  type?: "success" | "error";
  children: ReactNode;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => onClose(), 2200);
    return () => clearTimeout(t);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-4 right-4 px-4 py-2 rounded shadow text-white ${
        type === "success" ? "bg-green-600" : "bg-red-600"
      }`}
    >
      {children}
    </div>
  );
}
