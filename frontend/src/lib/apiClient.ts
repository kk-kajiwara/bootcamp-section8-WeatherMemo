import { auth } from "./firebase";

export async function apiFetch(input: string, init: RequestInit = {}) {
  const user = auth.currentUser;
  const idToken = user ? await user.getIdToken() : null;

  const headers = new Headers(init.headers || {});
  if (idToken) headers.set("Authorization", `Bearer ${idToken}`);

  return fetch(
    (process.env.NEXT_PUBLIC_API_BASE ?? "http://localhost:8000") + input,
    {
      ...init,
      headers,
    },
  );
}
