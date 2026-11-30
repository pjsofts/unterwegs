import { checkPassword, setSession, clearSession, isAuthed } from "./_lib.js";

export default async function handler(req, res) {
  if (req.method === "GET") return res.status(200).json({ authed: isAuthed(req) });
  if (req.method === "DELETE") {
    clearSession(res);
    return res.status(200).json({ ok: true });
  }
  if (req.method !== "POST") return res.status(405).end();
  const ok = checkPassword(req.body?.password);
  if (!ok) {
    await new Promise((r) => setTimeout(r, 800)); // slow down guessing
    return res.status(401).json({ error: "wrong password" });
  }
  setSession(res);
  res.status(200).json({ ok: true });
}
