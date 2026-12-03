# Unterwegs

*German for "on the way".*

A warm, private daily dashboard for people on a long road: a new job, a new country, a marathon, a healthier body, a skill that takes a year. It's built around one idea:

> **Plan for the tired version of you. The floor counts.**

**[Try the live demo →](https://unterwegs-gray.vercel.app)** No sign-up. Everything stays in your browser.

![The Today page: a sunrise sky, your road from start to goal, and today's streak](docs/hero.jpg)

---

## Why another tracker?

Most plans are written for your best day. Then a bad week comes (stress, illness, family, grief, a dark mood), you miss three days, feel like you failed, and the plan dies.

Unterwegs assumes those days will come and builds the plan around them. Every morning you answer one question, *how's my energy?*, and pick one of three kinds of day:

| | Day type | When | What "done" means |
|---|---|---|---|
| ☀️ | **Full send** (green) | energy 4–5 | the full day you planned |
| 🌅 | **Steady** (yellow) | energy 3 | one deep block plus the basics |
| 🌙 | **Recovery** (red) | energy 1–2 | **the floor**: a 10-minute walk, 5 minutes of your skill, one real meal, bed on time |

A recovery day done properly **counts as a win and keeps your streak alive**. Two recovery days in a row get a gentle nudge to change one thing. Lots of them in two weeks get a kind suggestion to see a doctor and talk to someone. The aim is to make it easier to keep going, not to make you feel guilty.

## Features

- **Today**
  - **Morning check-in:** pick the day type, then energy and mood from 1 to 5.
  - **Mission checklist:** changes with the day type, with a progress ring and confetti when it's done.
  - **Deep work:** tap one-hour blocks to fill them, toward a daily target set per day type.
  - **Meals:** tap once for on plan, twice for off plan. No judgement, just data.
  - **Not today:** a daily checklist of habits you're avoiding. It doesn't affect your streak.
  - **Numbers you care about:** pages read, learning minutes, weight, anything you define.
  - **Workouts and a daily note.**
  - **Day timeline:** shows where you should be right now.
  - **Momentum:** current and best streak, days done this month, plus a 30-day colour strip you can tap to fill in past days.
- **Week**
  - **To-do list:** items can have a day and a colour tag. Edit inline, carry unfinished items over from last week, or fill the week from your standard template in one click.
  - **Day by day:** a card for each day of the week.
  - **Week in numbers:** compared with last week.
  - **Weekly review:** a 30-minute review with the same four questions every week.
- **Journey**
  - **Road:** your path from start to goal, with stations and a glowing *you are here* marker.
  - **Phases** and long-term **targets** with progress bars.
  - **Heatmap:** every day of the road.
  - **Monthly milestones** to tick off.
- **Rules:** your own playbook for bad days, food on tired days, priorities, and protecting your attention.
- **Mood:**
  - **Sky:** follows the time of day, and the sun actually rises and sets.
  - **Daily line:** a rotating mantra.
  - **Feel:** calm, warm colours throughout.

| Today | Week | Journey |
|---|---|---|
| ![Mission checklist](docs/today.jpg) | ![Weekly to-do list](docs/week.jpg) | ![Phases and targets](docs/journey.jpg) |

## Two ways to run it

### 1. Local mode: just use it

Open the [demo](https://unterwegs-gray.vercel.app), or any deployment without server settings, and start.

- Your plan and your log are saved **in your browser** (`localStorage`). Nothing is sent anywhere.
- **⚙ Settings** lets you set your name, where you start, where you're headed, and your dates. You can also edit the full plan as JSON.
- Use **Export backup** regularly. Clearing your browser data clears your log. **Import backup** moves your data to another browser or device.

### 2. Server mode: your own private instance

Best if you want the same log on your phone and laptop and a real backup.

- You log in with a password.
- Your log is stored as plain JSON files in a **private GitHub repo** that you own.
- Your plan lives in `config/plan.js`.

**Setup (about 10 minutes):**

1. **Fork** this repo (or click the button below).
   [![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/pjsofts/unterwegs&project-name=unterwegs&env=APP_PASSWORD,SESSION_SECRET,GITHUB_TOKEN,DATA_REPO&envDescription=Leave%20empty%20for%20local%20mode.%20See%20.env.example.)
2. **Create a private repo** for your data, e.g. `you/life-log`. Add a README so it isn't empty.
3. **Create a fine-grained GitHub token** at [github.com/settings/personal-access-tokens/new](https://github.com/settings/personal-access-tokens/new):
   - Repository access: **Only select repositories** → `you/life-log`
   - Permissions → **Contents: Read and write**
4. **Set the environment variables** in your Vercel project (see [`.env.example`](.env.example)):

   | Variable | Value |
   |---|---|
   | `APP_PASSWORD` | the password you'll type to open the dashboard |
   | `SESSION_SECRET` | a long random string: `openssl rand -base64 32` |
   | `GITHUB_TOKEN` | the token from step 3 |
   | `DATA_REPO` | `you/life-log` |
   | `DATA_BRANCH` | optional, defaults to `main` |

5. **Write your plan** in `config/plan.js`. Copy `plan.example.json` into it as a JS object and set fixed `start` and `target` dates.
6. **Deploy**, using `vercel deploy --prod` or a push if Git is connected.

If `APP_PASSWORD` is not set, the deployment runs in local mode. That's how the public demo works.

## Your plan

Everything personal lives in one plan object. In local mode you edit it under **⚙ Settings → Your plan**. In server mode it's `config/plan.js`. Start from [`plan.example.json`](plan.example.json). Every field is optional unless noted.

| Field | What it does |
|---|---|
| `name` | Used in the greeting: *Good morning, Sam.* |
| `journey` | `{ "from": "Today", "to": "Lisbon" }`, the two ends of your road |
| `start`, `target` | `YYYY-MM-DD`. In local mode they default to today and a year from today. |
| `review`, `reviewAfterDays` | A fixed review date, or days after `start` (the example uses 90). Shown as a countdown. |
| `weekStartsOn` | `0` = Sunday … `6` = Saturday. The day before it is your weekly review day. |
| `types` **(required)** | The three day types: `green`, `yellow`, `red`, each with `label`, `tag`, `hint` and a `done` message |
| `checks` **(required)** | The checklist. Each item has a `key`, a `label`, and a text per type. Set a type to `null` to leave it out that day. `{b1}`, `{b2}` and `{body}` are replaced with today's row from `week`. |
| `week` | One row per weekday (`"0"`–`"6"`): `name`, `b1`, `b2`, `body`, `fixed` |
| `dayTemplate` | Timeline for green and yellow days: `{ time, title, sub, skip: ["yellow"] }`. `sub` can be a string or `{ "green": …, "yellow": … }`. |
| `floor` | Timeline for red days: the minimum routine |
| `deepTarget` | Deep-work hours per type, e.g. `{ "green": 6, "yellow": 3, "red": 0 }`. Leave it out to hide the deep-work blocks. |
| `meals` | `[{ key, label, em }]`. Leave it empty to hide meals. |
| `avoid` | Habits to avoid, ticked off each day you stay clear of them: `[{ key, label }]`. Leave it out to hide the card. |
| `numbers` | Things you count: `{ key, label, short, step, avg?, lowerIsBetter?, highlight? }`. `avg` averages instead of summing (good for weight). `focus` is the deep-work number. |
| `workouts` | `[{ key, em }]` chips |
| `todoCats` | Tag names for weekly to-dos (colours are assigned automatically) |
| `weekTemplate` | To-dos for the *Add the plan for this week* button: `{ text, day, cat }`. `day` is a weekday number or `null` for any time. |
| `weekSeeds` | One-off to-dos for specific weeks, keyed by the week's first day |
| `stations` | Points on the road: `{ label, sub, date }` or `{ label, sub, at: 0.5 }` (a fraction of the way). `major: true` keeps the label visible on phones. |
| `phases` | `{ name, text, from, to }` with dates, or `fromAt` and `toAt` as fractions |
| `months` | Monthly milestones: `{ "2027-03": { "theme": "…", "deep": "…", "milestones": ["…"] } }` |
| `monthTemplate` | Milestones for months that have no entry in `months` |
| `targets` | Long-game progress bars: `{ key, label, goal, unit, asHours? }`. `key` is a number key, or `done` or `workouts`. |
| `support` | The two bad-stretch messages, `twoRed` and `manyRed`. Put local helplines here. |
| `mantras` | One is shown per day |
| `rules` | Cards on the Rules page: `{ title, items: [] }` |

## How your data is stored

The data is plain JSON, one file per month, the same in both modes: in `data/YYYY-MM.json` in your data repo, or under one `localStorage` key in local mode.

```json
{
  "days": {
    "2027-03-14": {
      "type": "yellow", "energy": 3, "mood": 4,
      "checks": { "learn": true, "move": true },
      "nums": { "focus": 3, "pages": 20 },
      "meals": { "breakfast": "ok", "dinner": "off" },
      "workouts": ["walk"], "note": "…"
    }
  },
  "weeks": { "2027-03-08": { "todos": [{ "id": "…", "text": "…", "day": 2, "cat": "Work", "done": false }] } },
  "milestones": { "0": true }
}
```

Each save in server mode is a small commit, so your data repo doubles as a full history of your days.

## Run it locally

```bash
git clone https://github.com/pjsofts/unterwegs && cd unterwegs
npx serve .        # local mode, no backend needed
# or
npx vercel dev     # server mode, with the API (put your variables in .env)
```

It has no build step and no dependencies: one `index.html`, a few small serverless functions in `api/`, and self-hosted fonts. That way it still loads where Google Fonts are blocked.

## Keep a personal copy in sync

A nice setup is a **public fork** for code and a **private copy** that holds your own `config/plan.js`:

```bash
git clone https://github.com/you/unterwegs my-life && cd my-life
git remote add upstream https://github.com/pjsofts/unterwegs
# edit config/plan.js, commit, push to a *private* repo
git pull upstream main   # pick up new features later
```

## Privacy and security

- **Local mode** never sends your plan or log anywhere. The only network requests are for the page itself.
- **Server mode:**
  - **Login:** a password checked on the server, giving a signed HttpOnly cookie valid for 90 days. Failed logins are slowed down.
  - **Before login:** nothing personal is sent until you log in. Even your plan is only served after login.
  - **GitHub token:** never reaches the browser. Use a fine-grained token limited to your data repo.
- Unterwegs is a planning tool, not medical advice. If low mood sticks around, please talk to a doctor or someone you trust.

## Contributing

Issues and pull requests are welcome, especially:

- a visual plan editor, so the JSON isn't needed
- translations
- import from other trackers
- an installable PWA with offline support
- accessibility improvements

Please keep it small: no build step and no dependencies unless they really earn their place.

## License

[MIT](LICENSE)
