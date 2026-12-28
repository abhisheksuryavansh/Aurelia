const CATEGORIES = new Set([
  "Wellness",
  "Movement",
  "Mind",
  "Beauty",
  "Career",
  "Wealth",
  "Home",
]);
const DATE_PATTERN = /^2027-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;
const PHOTO_PATTERN = /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/;
const TASK_ID_PATTERN = /^[a-z0-9]{1,40}$/;

function isDate(value) {
  if (typeof value !== "string" || !DATE_PATTERN.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return date.toISOString().slice(0, 10) === value;
}

export function normalizeEmail(value) {
  if (typeof value !== "string") return null;
  const email = value.trim().toLowerCase();
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ? email
    : null;
}

export function isPhone(value) {
  return typeof value === "string" && /^\+[1-9]\d{6,14}$/.test(value);
}

export function cleanUserData(value) {
  if (
    !value ||
    typeof value !== "object" ||
    Array.isArray(value) ||
    !Array.isArray(value.tasks) ||
    value.tasks.length > 200 ||
    !value.marks ||
    typeof value.marks !== "object" ||
    Array.isArray(value.marks) ||
    !value.notes ||
    typeof value.notes !== "object" ||
    Array.isArray(value.notes)
  ) {
    return null;
  }

  if (
    typeof value.name !== "string" ||
    value.name.length > 30 ||
    (value.photo !== "" &&
      (typeof value.photo !== "string" ||
        value.photo.length > 250_000 ||
        !PHOTO_PATTERN.test(value.photo)))
  ) {
    return null;
  }

  const tasks = [];
  const ids = new Set();
  for (const task of value.tasks) {
    if (
      !task ||
      typeof task !== "object" ||
      typeof task.id !== "string" ||
      !TASK_ID_PATTERN.test(task.id) ||
      ids.has(task.id) ||
      typeof task.name !== "string" ||
      !task.name.trim() ||
      task.name.length > 80 ||
      !CATEGORIES.has(task.cat) ||
      !isDate(task.start) ||
      !isDate(task.end) ||
      task.end < task.start ||
      !["once", "daily", "days"].includes(task.repeat) ||
      !Array.isArray(task.days) ||
      task.days.length > 7 ||
      task.days.some((day) => !Number.isInteger(day) || day < 0 || day > 6) ||
      (task.repeat === "days" && task.days.length === 0) ||
      (task.time !== "" && !TIME_PATTERN.test(task.time)) ||
      !["Day", "Night"].includes(task.part)
    ) {
      return null;
    }

    ids.add(task.id);
    tasks.push({
      id: task.id,
      name: task.name,
      cat: task.cat,
      start: task.start,
      end: task.end,
      repeat: task.repeat,
      days: [...new Set(task.days)].sort(),
      time: task.time,
      part: task.part,
    });
  }

  const marks = {};
  const markDays = Object.entries(value.marks);
  if (markDays.length > 365) return null;
  for (const [date, dayMarks] of markDays) {
    if (
      !isDate(date) ||
      !dayMarks ||
      typeof dayMarks !== "object" ||
      Array.isArray(dayMarks)
    ) {
      return null;
    }
    marks[date] = {};
    for (const [id, mark] of Object.entries(dayMarks)) {
      if (!ids.has(id) || ![-1, 0, 1].includes(mark)) return null;
      if (mark) marks[date][id] = mark;
    }
  }

  const notes = {};
  const noteDays = Object.entries(value.notes);
  if (noteDays.length > 365) return null;
  for (const [date, note] of noteDays) {
    if (!isDate(date) || typeof note !== "string" || note.length > 600) {
      return null;
    }
    notes[date] = note;
  }

  return {
    name: value.name,
    photo: value.photo || "",
    tasks,
    marks,
    notes,
  };
}
