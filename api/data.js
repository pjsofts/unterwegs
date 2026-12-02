import { isAuthed, readMonth, updateMonth, MONTH_RE, DATE_RE } from "./_lib.js";
import { getPlan } from "./_plan.js";

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (!isAuthed(req)) return res.status(401).json({ error: "login required" });

  try {
    if (req.method === "GET") {
      const months = String(req.query.months || "")
        .split(",")
        .filter((m) => MONTH_RE.test(m))
        .slice(0, 16);
      const out = {};
      await Promise.all(months.map(async (m) => (out[m] = (await readMonth(m)).data)));
      return res.status(200).json({ months: out, plan: getPlan() });
    }

    if (req.method === "POST") {
      const { date, entry, month, milestones } = req.body || {};
      if (date && DATE_RE.test(date) && entry && typeof entry === "object") {
        const m = date.slice(0, 7);
        // `coach` is written outside the app (by the coach), never by the client: keep the stored one.
        const { coach: _ignored, ...rest } = entry;
        await updateMonth(m, (d) => { const coach = d.days[date]?.coach; d.days[date] = { ...rest, ...(coach ? { coach } : {}), updatedAt: new Date().toISOString() }; }, `log ${date}`);
        return res.status(200).json({ ok: true });
      }
      const { week, todos } = req.body || {};
      if (week && DATE_RE.test(week) && Array.isArray(todos)) {
        const clean = todos.slice(0, 200).map((t) => ({
          id: String(t.id || "").slice(0, 40),
          text: String(t.text || "").slice(0, 300),
          day: Number.isInteger(t.day) && t.day >= 0 && t.day <= 6 ? t.day : null,
          cat: String(t.cat || "").slice(0, 20) || null,
          done: !!t.done,
          ...(t.from ? { from: String(t.from).slice(0, 10) } : {}),
        })).filter((t) => t.id && t.text);
        await updateMonth(week.slice(0, 7), (d) => { d.weeks ||= {}; d.weeks[week] = { todos: clean }; }, `todos ${week}`);
        return res.status(200).json({ ok: true });
      }
      if (month && MONTH_RE.test(month) && milestones && typeof milestones === "object") {
        await updateMonth(month, (d) => { d.milestones = milestones; }, `milestones ${month}`);
        return res.status(200).json({ ok: true });
      }
      return res.status(400).json({ error: "bad request" });
    }

    res.status(405).end();
  } catch (e) {
    console.error(e);
    res.status(502).json({ error: String(e.message || e) });
  }
}
