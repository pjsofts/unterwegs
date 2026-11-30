// Tells the page which mode this deployment runs in.
// server: password login, data stored in a private GitHub repo (needs APP_PASSWORD etc.)
// local:  no backend at all, every visitor's data stays in their own browser
export default function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.status(200).json({ mode: process.env.APP_PASSWORD ? "server" : "local" });
}
