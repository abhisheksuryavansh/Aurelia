export const FIRST = "2027-01-01";
export const LAST = "2027-12-31";
export const MON = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
export const WD = [
  "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday",
];
export const CATS = [
  "Wellness", "Movement", "Mind", "Beauty", "Career", "Wealth", "Home",
];
export const STARTERS = [
  ["Morning meditation", "Mind"],
  ["Pilates or yoga", "Movement"],
  ["Two litres of water", "Wellness"],
  ["Evening skincare", "Beauty"],
  ["Read ten pages", "Mind"],
  ["Gratitude journal", "Mind"],
];

const LINES = [
  "Keep the promises you make to yourself.",
  "Small habits make a great life.",
  "Make today beautiful.",
  "Give time to yourself.",
  "Start small and stay steady.",
  "Your effort today is your gift for tomorrow.",
  "You do not need to be perfect to begin.",
  "One finished task can change your mood.",
  "Be proud of how far you have come.",
  "Your dreams deserve your time.",
  "A calm mind does great work.",
  "Choose progress over excuses.",
  "Today is a fresh page.",
  "Strong habits are built quietly.",
  "You are stronger than your doubts.",
  "Do it for the person you want to become.",
  "Every small step counts.",
  "Your time is precious.",
  "Consistency is your superpower.",
  "Good things grow with daily care.",
  "Courage can be quiet.",
  "You can begin again at any moment.",
  "Focus on what you can do now.",
  "Your health is your true wealth.",
  "Action makes worry smaller.",
  "Be gentle with yourself and serious about your goals.",
  "A little better is still better.",
  "You are worth the effort.",
  "Great years are made of simple days.",
  "Let your actions speak.",
];

const ENDS = [
  "Start with one task.",
  "You can do this.",
  "Today is your chance.",
  "Take the next step.",
  "Enjoy the journey.",
  "Make yourself proud.",
  "Your moment is now.",
];

export const pad = (n) => String(n).padStart(2, "0");

export const iso = (d) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const day = (s) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d, 12);
};

export const add = (s, n) => {
  const d = day(s);
  d.setDate(d.getDate() + n);
  return iso(d);
};

export const nice = (s) => {
  const d = day(s);
  return `${WD[d.getDay()]}, ${d.getDate()} ${MON[d.getMonth()]}`;
};

export const clamp = (s) => (s < FIRST ? FIRST : s > LAST ? LAST : s);
export const isDate = (s) => /^\d{4}-\d\d-\d\d$/.test(s);
export const isTime = (s) => /^([01]\d|2[0-3]):[0-5]\d$/.test(s);
export const partOf = (time) => (time >= "06:00" && time < "18:00" ? "Day" : "Night");

export const clock = (t) => {
  if (!t || !isTime(t)) return "";
  const [h, m] = t.split(":").map(Number);
  return `${h % 12 || 12}:${pad(m)} ${h < 12 ? "AM" : "PM"}`;
};

export const blank = () => ({ name: "", photo: "", tasks: [], marks: {}, notes: {} });

export function cleanData(o) {
  if (!o || !Array.isArray(o.tasks) || typeof o.marks !== "object" || !o.marks) {
    return null;
  }
  const tasks = o.tasks
    .filter((t) => t && /^[a-z0-9]+$/.test(t.id) && typeof t.name === "string" && isDate(t.start))
    .map((t) => ({
      id: t.id,
      name: t.name.slice(0, 80),
      cat: CATS.includes(t.cat) ? t.cat : CATS[0],
      start: t.start,
      end: isDate(t.end) ? t.end : LAST,
      repeat: ["once", "daily", "days"].includes(t.repeat) ? t.repeat : "daily",
      days: Array.isArray(t.days) ? t.days.filter((n) => n >= 0 && n < 7) : [],
      time: isTime(t.time) ? t.time : "",
      part: t.part === "Night" ? "Night" : "Day",
    }));
  return {
    name: String(o.name || "").slice(0, 30),
    photo: "",
    tasks,
    marks: o.marks,
    notes: o.notes && typeof o.notes === "object" ? o.notes : {},
  };
}

export const thought = (d) => {
  const n = Math.abs(Math.round((Date.parse(d) - Date.parse(FIRST)) / 864e5)) + 371 * 5;
  return `${LINES[n % LINES.length]} ${ENDS[n % ENDS.length]}`;
};

export const mark = (S, d, t) => (S.marks[d] || {})[t.id] || 0;

export const sched = (t, d) =>
  d >= t.start &&
  d <= t.end &&
  (t.repeat === "once"
    ? d === t.start
    : t.repeat === "daily"
      ? true
      : t.days.includes(day(d).getDay()));

export function range(S, a, b, only) {
  let total = 0;
  let y = 0;
  let n = 0;
  for (let d = a; d <= b; d = add(d, 1)) {
    const list = only ? [only] : S.tasks;
    for (const t of list) {
      if (sched(t, d)) {
        total++;
        const m = mark(S, d, t);
        if (m === 1) y++;
        if (m === -1) n++;
      }
    }
  }
  return { total, y, n, pct: total ? Math.round((y * 100) / total) : 0 };
}

export const score = (S, d) => range(S, d, d);

export function streak(S, upto, todayStr, only) {
  let best = 0;
  let run = 0;
  for (let d = FIRST; d <= upto; d = add(d, 1)) {
    const s = range(S, d, d, only);
    if (!s.total) continue;
    if (s.y === s.total) {
      run++;
      best = Math.max(best, run);
    } else if (d !== todayStr) {
      run = 0;
    }
  }
  return { cur: run, best };
}

export const rep = (t) =>
  t.repeat === "once"
    ? "One time"
    : t.repeat === "daily"
      ? "Every day"
      : t.days.map((i) => WD[i].slice(0, 3)).join(", ");

export const weekStart = (d) => add(d, -((day(d).getDay() + 6) % 7));
export const till = (d, upto) => (d < upto ? d : upto);

export function periods(d, upto) {
  const m = d.slice(0, 7);
  const last = new Date(2027, +d.slice(5, 7), 0).getDate();
  const ws = weekStart(d);
  return [
    ["Day", d, d],
    ["Week", ws < FIRST ? FIRST : ws, till(clamp(add(ws, 6)), upto)],
    ["Month", `${m}-01`, till(`${m}-${pad(last)}`, upto)],
    ["Year", FIRST, upto],
  ];
}

export const uid = () =>
  Date.now().toString(36) + Math.random().toString(36).slice(2, 5);

export function buildDemoData() {
  const S = blank();
  S.name = "Sophia";
  S.tasks = STARTERS.slice(0, 5).map(([name, cat], i) => ({
    id: `d${i}`,
    name,
    cat,
    start: FIRST,
    end: LAST,
    repeat: "daily",
    days: [],
    time: ["06:00", "07:00", "13:00", "21:00", "22:00"][i],
    part: i > 2 ? "Night" : "Day",
  }));
  let k = 7;
  for (let d = FIRST; d < "2027-03-18"; d = add(d, 1)) {
    S.marks[d] = {};
    const chance = d < "2027-02-01" ? 0.68 : d < "2027-03-08" ? 0.82 : 1;
    for (const t of S.tasks) {
      k = (k * 75 + 74) % 65537;
      S.marks[d][t.id] = k / 65537 < chance ? 1 : -1;
    }
  }
  S.marks["2027-03-18"] = { d0: 1, d1: 1, d2: 1 };
  return S;
}
