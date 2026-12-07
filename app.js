'use strict';

/* AttendAI v4.2 — Multi-User Attendance, Whole-Day Simulator, PHYFIT Checker & Offline PWA */
const STORAGE_KEY = 'attendai_data_v4';
const LEGACY_KEYS = ['attendai_data_v3', 'attendai_clean_v1', 'attendai_v2_data'];
const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const PERIOD_WINDOWS = {
  1: '8:45–9:45',
  2: '9:45–10:45',
  3: '11:05–12:00',
  4: '12:55–1:50',
  5: '1:50–2:45',
  6: '2:45–3:40'
};
const PALETTE = ['#9875ff', '#35b8a5', '#e5a34b', '#5d9cec', '#df7d9c', '#8bba68', '#b58cff', '#f0a45d', '#69b7e8', '#4db6ac', '#e78aaa', '#8c9eff', '#c0a0e8'];

const GAMES_SLOTS = [
  { day: 'Monday',    period: 3, time: '11:05–12:00', section: 'Section 13 (ECE)',         room: '301' },
  { day: 'Monday',    period: 6, time: '2:45–3:40',   section: 'Section 2 (AI & ML)',      room: '102' },
  { day: 'Tuesday',   period: 5, time: '1:50–2:45',   section: 'Section 3 (AI & ML)',      room: '103' },
  { day: 'Tuesday',   period: 5, time: '1:50–2:45',   section: 'Section 12 (ECE)',         room: '205' },
  { day: 'Wednesday', period: 3, time: '11:05–12:00', section: 'Section 7 (CS)',           room: '110' },
  { day: 'Wednesday', period: 5, time: '1:50–2:45',   section: 'Sections 5 & 6 (AIML/DS)', room: '105' },
  { day: 'Thursday',  period: 4, time: '12:55–1:50',  section: 'Sections 5 & 6 (AIML/DS)', room: '105' },
  { day: 'Thursday',  period: 4, time: '12:55–1:50',  section: 'Section 7 (CS)',           room: '110' },
  { day: 'Thursday',  period: 5, time: '1:50–2:45',   section: 'Section 2 (AI & ML)',      room: '102' },
  { day: 'Thursday',  period: 5, time: '1:50–2:45',   section: 'Section 4 (AI & ML)',      room: '104' },
  { day: 'Thursday',  period: 6, time: '2:45–3:40',   section: 'Sections 14 & 15 (BT/BI)', room: '302' },
  { day: 'Friday',    period: 3, time: '11:05–12:00', section: 'Section 3 (AI & ML)',      room: '103' },
  { day: 'Saturday',  period: 5, time: '1:50–2:45',   section: 'Section 1 (AI & ML)',      room: '101' },
  { day: 'Saturday',  period: 6, time: '2:45–3:40',   section: 'Section 1 (AI & ML)',      room: '101' }
];

const $ = id => document.getElementById(id);
const on = (id, event, fn) => { const el = $(id); if (el) el.addEventListener(event, fn); };
const clone = value => JSON.parse(JSON.stringify(value));
const SAFE_LIMIT = 75;
const DANGER_LIMIT = 60;

const EXAMPLE_USER_JSON = {
  app: "AttendAI",
  schemaVersion: 4,
  studentInfo: {
    name: "STUDENT NAME",
    regdNo: "262FA04XXX"
  },
  target: 75,
  subjects: [
    { id: "pic-cs", name: "PIC-CS", short: "PIC-CS", color: "#9875ff" },
    { id: "pic-cs-1", name: "PIC-CS-1 (Lab)", short: "PIC-CS-1", color: "#8bba68" },
    { id: "estud", name: "ESTUD", short: "ESTUD", color: "#35b8a5" },
    { id: "boeee", name: "BOEEE", short: "BOEEE", color: "#e5a34b" },
    { id: "boeee-1", name: "BOEEE-1 (Lab)", short: "BOEEE-1", color: "#f0a45d" },
    { id: "lalg", name: "LALG", short: "LALG", color: "#5d9cec" },
    { id: "enggphy", name: "ENGGPHY", short: "ENGGPHY", color: "#df7d9c" },
    { id: "enggphy-1", name: "ENGGPHY-1 (Lab)", short: "ENGGPHY-1", color: "#e78aaa" },
    { id: "aaitcs", name: "AAITCS", short: "AAITCS", color: "#b58cff" },
    { id: "epacskls", name: "EPACSKLS", short: "EPACSKLS", color: "#69b7e8" },
    { id: "uhval", name: "UHVAL", short: "UHVAL", color: "#4db6ac" },
    { id: "coind", name: "COIND", short: "COIND", color: "#8c9eff" },
    { id: "icah", name: "ICAH", short: "ICAH", color: "#c0a0e8" }
  ],
  baseline: {
    "pic-cs": { present: 24, absent: 9, cancelled: 0 },
    "pic-cs-1": { present: 34, absent: 10, cancelled: 0 },
    "estud": { present: 36, absent: 9, cancelled: 0 },
    "boeee": { present: 29, absent: 3, cancelled: 0 },
    "boeee-1": { present: 18, absent: 4, cancelled: 0 },
    "lalg": { present: 58, absent: 9, cancelled: 0 },
    "enggphy": { present: 34, absent: 12, cancelled: 0 },
    "enggphy-1": { present: 17, absent: 0, cancelled: 0 },
    "aaitcs": { present: 29, absent: 10, cancelled: 0 },
    "epacskls": { present: 37, absent: 12, cancelled: 0 },
    "uhval": { present: 14, absent: 1, cancelled: 0 },
    "coind": { present: 23, absent: 3, cancelled: 0 },
    "icah": { present: 9, absent: 4, cancelled: 0 }
  },
  timetable: {
    Monday: [
      { subjectId: "aaitcs", periods: 2 },
      { subjectId: "boeee", periods: 1 },
      { subjectId: "pic-cs", periods: 1 },
      { subjectId: "uhval", periods: 1 },
      { subjectId: "lalg", periods: 1 }
    ],
    Tuesday: [
      { subjectId: "estud", periods: 1 },
      { subjectId: "coind", periods: 1 },
      { subjectId: "lalg", periods: 1 },
      { subjectId: "enggphy-1", periods: 2 },
      { subjectId: "pic-cs", periods: 1 }
    ],
    Wednesday: [
      { subjectId: "pic-cs-1", periods: 2 },
      { subjectId: "enggphy", periods: 1 },
      { subjectId: "boeee-1", periods: 2 },
      { subjectId: "epacskls", periods: 1 }
    ],
    Thursday: [
      { subjectId: "epacskls", periods: 1 },
      { subjectId: "boeee", periods: 1 },
      { subjectId: "enggphy", periods: 1 },
      { subjectId: "estud", periods: 1 },
      { subjectId: "lalg", periods: 2 }
    ],
    Friday: [
      { subjectId: "epacskls", periods: 2 },
      { subjectId: "icah", periods: 1 },
      { subjectId: "estud", periods: 1 },
      { subjectId: "pic-cs-1", periods: 2 }
    ],
    Saturday: [
      { subjectId: "aaitcs", periods: 2 },
      { subjectId: "lalg", periods: 1 },
      { subjectId: "enggphy", periods: 1 },
      { subjectId: "coind", periods: 1 },
      { subjectId: "estud", periods: 1 }
    ],
    Sunday: []
  }
};

const EXAMPLE_TIMETABLE_JSON = {
  app: "AttendAI-Timetable",
  schemaVersion: 4,
  timetable: {
    Monday: [
      { subject: "AAITCS", periods: 2 },
      { subject: "BOEEE", periods: 1 },
      { subject: "PIC-CS", periods: 1 },
      { subject: "UHVAL", periods: 1 },
      { subject: "LALG", periods: 1 }
    ],
    Tuesday: [
      { subject: "ESTUD", periods: 1 },
      { subject: "COIND", periods: 1 },
      { subject: "LALG", periods: 1 },
      { subject: "ENGGPHY-1 (Lab)", periods: 2 },
      { subject: "PIC-CS", periods: 1 }
    ],
    Wednesday: [],
    Thursday: [],
    Friday: [],
    Saturday: [],
    Sunday: []
  }
};

const FULL_AI_PROMPT = `Convert my college attendance report/PDF and my weekly class timetable image/PDF into a downloadable .json file named "attendai-profile.json" for the AttendAI web app.

IMPORTANT OUTPUT REQUIREMENT:
- Give me a downloadable .json file (e.g. "attendai-profile.json") rather than plain text so I can directly upload it into the app. (If your environment cannot create file downloads, output ONLY raw valid JSON with no extra text.)

EXTRACTION RULES:
1. If the attendance file is a whole-class list and I haven't given my Roll No / Registration Number or Name yet, ask me for my Roll No / Name first before generating the JSON file.
2. Once you find my row in the attendance report:
  - Ignore empty columns with "-" or 0 conducted hours (like library/counseling if blank).
  - If a subject cell shows "Attended(Percentage%)" like "24(72.73%)", calculate:
     total_conducted = round(attended / (percentage / 100))
     absent = total_conducted - attended
- Store these numbers in "baseline[subjectId]" as { "present": attended, "absent": absent, "cancelled": 0 }.
3. Match subjects between the timetable and attendance list:
- "(L)" = Lecture/Theory and "(T)" = Tutorial/Transaction -> map both to the main theory subject.
  - "(P)" = Practical/Lab -> map to the lab subject in the attendance report.
  - Count 2-hour merged lab/tutorial blocks as "periods": 2.
4. Follow this exact JSON schema inside the .json file:

${JSON.stringify(EXAMPLE_USER_JSON, null, 2)}`;

const TIMETABLE_AI_PROMPT = `Convert my weekly class timetable image/PDF into a downloadable .json file named "attendai-timetable.json" for the AttendAI web app.

RULES:
1. Provide a downloadable .json file named "attendai-timetable.json" rather than plain text. (If file creation is unavailable, output ONLY raw valid JSON.)
2. Map each weekday ("Monday" through "Sunday") to an array of { "subject": "<Subject Name>", "periods": <number of periods> }.
3. Count 2-hour merged lab/tutorial blocks as "periods": 2.
4. Follow this exact JSON schema inside the .json file:

${JSON.stringify(EXAMPLE_TIMETABLE_JSON, null, 2)}`;

function attendanceZone(pct) { return pct < DANGER_LIMIT ? 'danger' : pct < SAFE_LIMIT ? 'warning' : 'safe'; }
function zoneLabel(pct) { return pct < DANGER_LIMIT ? 'DANGER ZONE' : pct < SAFE_LIMIT ? 'WARNING ZONE' : 'SAFE ZONE'; }

function freshState() {
  return { app: 'AttendAI', schemaVersion: 4, studentInfo: null, target: 75, subjects: [], timetable: {}, baseline: {}, records: {} };
}
function makeId() {
  return (window.crypto && crypto.randomUUID)
    ? crypto.randomUUID()
    : 'sub_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 9);
}
function slugify(str) {
  return String(str || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || makeId();
}
function normalizeCounts(value) {
  const n = v => Math.max(0, Math.floor(Number(v) || 0));
  return {
    present: n(value?.present ?? value?.p ?? value?.attended),
    absent: n(value?.absent ?? value?.a ?? value?.missed),
    cancelled: n(value?.cancelled ?? value?.c)
  };
}
function normalizeDayName(day) {
  const clean = String(day || '').trim().toLowerCase();
  return WEEKDAYS.find(w => w.toLowerCase() === clean || w.toLowerCase().startsWith(clean.slice(0, 3))) || null;
}
function cleanJsonText(rawText) {
  let txt = String(rawText || '').trim();
  if (txt.startsWith('```')) {
    txt = txt.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
  }
  return txt;
}

function parseAndMergeIncomingJson(incoming, currentState) {
  if (!incoming || typeof incoming !== 'object') throw new Error('Invalid JSON object.');

  const hasSubjects = Array.isArray(incoming.subjects) && incoming.subjects.length > 0;
  const hasBaseline = incoming.baseline && typeof incoming.baseline === 'object' && Object.keys(incoming.baseline).length > 0;
  const hasTimetable = incoming.timetable && typeof incoming.timetable === 'object' && Object.keys(incoming.timetable).length > 0;
  const hasRecords = incoming.records && typeof incoming.records === 'object' && Object.keys(incoming.records).length > 0;

  if (!hasSubjects && !hasBaseline && !hasTimetable && !hasRecords) {
    throw new Error('JSON must contain subjects, baseline attendance, or timetable.');
  }

  const isTimetableOnly = hasTimetable && !hasSubjects && !hasBaseline && !hasRecords;
  const next = isTimetableOnly ? clone(currentState) : freshState();

  if (incoming.studentInfo && typeof incoming.studentInfo === 'object') {
    next.studentInfo = {
      name: String(incoming.studentInfo.name || '').trim(),
      regdNo: String(incoming.studentInfo.regdNo || '').trim()
    };
  } else if (isTimetableOnly) {
    next.studentInfo = currentState.studentInfo || null;
  }

  if (incoming.target !== undefined) {
    next.target = Math.min(100, Math.max(1, Math.floor(Number(incoming.target) || 75)));
  } else if (isTimetableOnly) {
    next.target = currentState.target;
  }

  const idMap = new Map();
  const findOrCreateSubject = (rawSub, idx = 0) => {
    const rawId = String(rawSub?.id || rawSub?.subjectId || '').trim();
    const rawName = String(rawSub?.name || rawSub?.subject || rawId || `Subject ${idx + 1}`).trim();
    const keyName = rawName.toLowerCase();
    const keySlug = slugify(rawName);

    let found = next.subjects.find(s =>
      (rawId && s.id.toLowerCase() === rawId.toLowerCase()) ||
      s.name.toLowerCase() === keyName ||
      (s.short && s.short.toLowerCase() === keyName) ||
      slugify(s.name) === keySlug
    );
    if (!found) {
      const assignedId = rawId || keySlug;
      const uniqueId = next.subjects.some(s => s.id === assignedId) ? `${assignedId}-${next.subjects.length + 1}` : assignedId;
      found = {
        id: uniqueId,
        name: rawName,
        short: String(rawSub?.short || rawName.slice(0, 12)).trim(),
        color: /^#[0-9a-f]{6}$/i.test(rawSub?.color || '') ? rawSub.color : PALETTE[next.subjects.length % PALETTE.length]
      };
      next.subjects.push(found);
    }
    if (rawId) idMap.set(rawId.toLowerCase(), found.id);
    idMap.set(keyName, found.id);
    idMap.set(keySlug, found.id);
    return found.id;
  };

  if (hasSubjects) {
    incoming.subjects.forEach((s, i) => findOrCreateSubject(s, i));
  }

  if (hasBaseline) {
    for (const [rawKey, counts] of Object.entries(incoming.baseline)) {
      const resolvedId = idMap.get(rawKey.toLowerCase()) || idMap.get(slugify(rawKey)) || findOrCreateSubject({ id: rawKey, name: rawKey });
      next.baseline[resolvedId] = normalizeCounts(counts);
    }
  }

  if (hasTimetable) {
    const newTimetable = {};
    for (const [rawDay, entries] of Object.entries(incoming.timetable)) {
      const cleanDay = normalizeDayName(rawDay);
      if (!cleanDay || !Array.isArray(entries)) continue;
      newTimetable[cleanDay] = [];
      for (const entry of entries) {
        if (!entry || typeof entry !== 'object') continue;
        const ref = String(entry.subjectId || entry.subject || entry.name || entry.id || '').trim();
        if (!ref) continue;
        const resolvedId = idMap.get(ref.toLowerCase()) || idMap.get(slugify(ref)) || findOrCreateSubject({ id: slugify(ref), name: ref });
        const periods = Math.max(1, Math.min(15, Math.floor(Number(entry.periods ?? entry.count ?? 1) || 1)));
        const existingSlot = newTimetable[cleanDay].find(x => x.subjectId === resolvedId);
        if (existingSlot) existingSlot.periods += periods;
        else newTimetable[cleanDay].push({ subjectId: resolvedId, periods });
      }
    }
    next.timetable = newTimetable;
  }

  if (hasRecords) {
    for (const [date, record] of Object.entries(incoming.records)) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !record || typeof record !== 'object') continue;
      if (record.kind === 'holiday') {
        next.records[date] = { kind: 'holiday', note: String(record.note || 'Holiday'), classes: [] };
      } else if (Array.isArray(record.classes)) {
        const mappedClasses = record.classes.map(c => {
          const ref = String(c.subjectId || c.subject || '').trim();
          const resolvedId = idMap.get(ref.toLowerCase()) || idMap.get(slugify(ref));
          if (!resolvedId) return null;
          const marks = Array.isArray(c.marks) ? c.marks.map(m => ['P', 'A', 'C'].includes(m) ? m : '') : [];
          return { subjectId: resolvedId, periods: Math.max(1, marks.length || Number(c.periods) || 1), marks };
        }).filter(Boolean);
        next.records[date] = { kind: 'college', attendanceIntent: record.attendanceIntent || 'custom', classes: mappedClasses, note: String(record.note || '') };
      }
    }
  }

  return { nextState: next, mode: isTimetableOnly ? 'timetable' : 'full' };
}

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      return { ...freshState(), ...parsed, baseline: parsed.baseline || {}, timetable: parsed.timetable || {}, records: parsed.records || {} };
    }
    for (const key of LEGACY_KEYS) {
      const legacy = localStorage.getItem(key);
      if (legacy) {
        const { nextState } = parseAndMergeIncomingJson(JSON.parse(legacy), freshState());
        localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
        return nextState;
      }
    }
  } catch (error) {
    console.error('AttendAI load error:', error);
  }
  return freshState();
}

let state = loadState();
let editingSubjectId = null;
let toastTimer = null;
let forceShowAiCard = false;
let homeFilter = 'all';
let activeTimetableDay = WEEKDAYS.slice(0, 6).includes(weekdayFor(dateKey())) ? weekdayFor(dateKey()) : 'Monday';

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    renderAll();
    return true;
  } catch (error) {
    console.error(error);
    showToast('Storage full. Export a JSON backup first.');
    return false;
  }
}
function showToast(message) {
  const el = $('toast');
  if (!el) return;
  el.textContent = message;
  el.style.display = 'block';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.style.display = 'none'; }, 2800);
}
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}
function dateKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}
function parseDate(key) {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d, 12, 0, 0);
}
function prettyDate(key) {
  return parseDate(key).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' });
}
function weekdayFor(key) {
  return parseDate(key).toLocaleDateString('en-US', { weekday: 'long' });
}
function subjectById(id) {
  return state.subjects.find(subject => subject.id === id) || null;
}
function scheduleForDate(key) {
  const day = weekdayFor(key);
  return (state.timetable[day] || []).map(entry => ({ ...entry }));
}
function getDateRecord(key) {
  return state.records[key] || null;
}
function makeRecordFromTimetable(key) {
  const scheduled = scheduleForDate(key);
  if (!scheduled.length) return null;
  return {
    kind: 'college',
    attendanceIntent: 'not-marked',
    classes: scheduled.map(entry => ({
      subjectId: entry.subjectId,
      periods: entry.periods,
      marks: Array(entry.periods).fill('')
    })),
    note: ''
  };
}

function totalForSubject(subjectId) {
  const base = normalizeCounts(state.baseline[subjectId] || {});
  let present = base.present, absent = base.absent, cancelled = base.cancelled;
  for (const record of Object.values(state.records)) {
    if (!record || record.kind !== 'college' || !Array.isArray(record.classes)) continue;
    for (const entry of record.classes) {
      if (entry.subjectId !== subjectId || !Array.isArray(entry.marks)) continue;
      for (const mark of entry.marks) {
        if (mark === 'P') present++;
        else if (mark === 'A') absent++;
        else if (mark === 'C') cancelled++;
      }
    }
  }
  const counted = present + absent;
  return { present, absent, cancelled, counted, percentage: counted ? (present / counted) * 100 : 0 };
}

function overallStats() {
  return state.subjects.reduce((sum, subject) => {
    const stats = totalForSubject(subject.id);
    sum.present += stats.present;
    sum.absent += stats.absent;
    sum.cancelled += stats.cancelled;
    return sum;
  }, { present: 0, absent: 0, cancelled: 0 });
}

function getSafeBunkCount(present, counted, targetPct) {
  if (counted === 0) return null;
  const t = Math.min(100, Math.max(1, Number(targetPct) || 75)) / 100;
  if (present / counted + 1e-9 < t) return 0;
  return Math.max(0, Math.floor((present / t) - counted + 1e-9));
}

function calculateTargetMargin(present, counted, targetPct) {
  if (counted === 0) return 'No classes counted yet';
  const t = Math.min(100, Math.max(1, Number(targetPct) || 75)) / 100;
  const currentPct = present / counted;
  if (currentPct + 1e-9 >= t) {
    const safeBunks = Math.max(0, Math.floor((present / t) - counted + 1e-9));
    return safeBunks === 0 ? 'On the edge — 0 safe bunks left' : `Can bunk ${safeBunks} class${safeBunks === 1 ? '' : 'es'} safely`;
  }
  if (t >= 1) return 'Cannot reach 100% once absent';
  const needed = Math.max(0, Math.ceil((t * counted - present) / (1 - t)));
  return `Attend next ${needed} class${needed === 1 ? '' : 'es'} to hit ${targetPct}%`;
}

function formatPct(value) {
  return `${(Math.round(value * 10) / 10).toFixed(1).replace(/\.0$/, '')}%`;
}

/* Clipboard, Download & Unified File/Paste Import */
async function copyText(text, successMsg) {
  try {
    await navigator.clipboard.writeText(text);
    showToast(successMsg);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
    showToast(successMsg);
  }
}
function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function applyRawJsonString(rawString, forceTimetableOnly = false, clearFn = () => {}) {
  try {
    const incoming = JSON.parse(cleanJsonText(rawString));
    if (forceTimetableOnly && incoming.timetable) {
      delete incoming.subjects;
      delete incoming.baseline;
      delete incoming.records;
    }
    const { nextState, mode } = parseAndMergeIncomingJson(incoming, state);
    const hasExistingData = state.subjects.length > 0 || Object.keys(state.records).length > 0;
    if (hasExistingData) {
      const msg = mode === 'timetable'
        ? 'Replace your weekly timetable with this JSON? Existing attendance stays safe.'
        : 'Load these subjects, attendance totals, and timetable? (Current browser data will be replaced)';
      if (!confirm(msg)) return;
    }
    state = nextState;
    forceShowAiCard = false;
    saveState();
    clearFn();
    showToast(mode === 'timetable'
      ? 'Weekly timetable updated!'
      : `Loaded ${state.subjects.length} subjects & schedule!`);
  } catch (err) {
    console.error(err);
    showToast(`Invalid JSON: ${err.message}`);
  }
}
function handleJsonSource(fileInputEl, pasteTextareaEl, forceTimetableOnly = false) {
  const pasted = pasteTextareaEl ? pasteTextareaEl.value.trim() : '';
  const file = fileInputEl?.files?.[0];
  if (!file && !pasted) {
    showToast('Select a .json file or paste JSON text first.');
    return;
  }
  const clearInputs = () => {
    if (fileInputEl) fileInputEl.value = '';
    if (pasteTextareaEl) pasteTextareaEl.value = '';
  };
  if (pasted) {
    applyRawJsonString(pasted, forceTimetableOnly, clearInputs);
    return;
  }
  const reader = new FileReader();
  reader.onload = () => applyRawJsonString(reader.result, forceTimetableOnly, clearInputs);
  reader.onerror = () => showToast('Could not read file.');
  reader.readAsText(file);
}

/* AI Setup & JSON Controls */
on('toggleAiSetupBtn', 'click', () => { forceShowAiCard = !forceShowAiCard; renderHome(); });
on('closeAiSetupBtn', 'click', () => { forceShowAiCard = false; renderHome(); });
on('homeCopyPromptBtn', 'click', () => copyText(FULL_AI_PROMPT, 'AI Prompt copied! Paste into Gemini/ChatGPT with your PDF & timetable.'));
on('settingsCopyPromptBtn', 'click', () => copyText(FULL_AI_PROMPT, 'AI Prompt copied!'));
on('homeDownloadTemplateBtn', 'click', () => {
  downloadBlob(new Blob([JSON.stringify(EXAMPLE_USER_JSON, null, 2)], { type: 'application/json' }), 'attendai-example-user.json');
  showToast('Example .json downloaded.');
});
on('settingsDownloadTemplateBtn', 'click', () => {
  downloadBlob(new Blob([JSON.stringify(EXAMPLE_USER_JSON, null, 2)], { type: 'application/json' }), 'attendai-example-user.json');
  showToast('Example .json downloaded.');
});
on('quickImportBtn', 'click', () => handleJsonSource($('quickImportFile'), $('quickPasteJson'), false));

on('ttCopyPromptBtn', 'click', () => copyText(TIMETABLE_AI_PROMPT, 'Timetable AI Prompt copied!'));
on('ttDownloadSampleBtn', 'click', () => {
  downloadBlob(new Blob([JSON.stringify(EXAMPLE_TIMETABLE_JSON, null, 2)], { type: 'application/json' }), 'attendai-example-timetable.json');
  showToast('Example Timetable .json downloaded.');
});
on('ttUploadJsonBtn', 'click', () => handleJsonSource($('ttJsonFile'), $('ttPasteJson'), true));

/* Navigation */
function setPage(page) {
  document.querySelectorAll('.page').forEach(el => el.classList.toggle('active', el.id === `page-${page}`));
  document.querySelectorAll('.bottom-nav button').forEach(el => el.classList.toggle('active', el.dataset.page === page));
  if (page === 'attendance') {
    if ($('attendanceDate') && !$('attendanceDate').value) $('attendanceDate').value = dateKey();
    renderAttendancePage();
  }
  if (page === 'timetable') renderTimetable();
  if (page === 'simulator') renderSimulator();
  if (page === 'subjects') renderSubjectsPage();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
document.querySelectorAll('.bottom-nav [data-page]').forEach(button => button.addEventListener('click', () => setPage(button.dataset.page)));
document.querySelectorAll('[data-go]').forEach(button => button.addEventListener('click', () => setPage(button.dataset.go)));
on('settingsShortcut', 'click', () => setPage('settings'));

/* Subject management */
function resetSubjectForm() {
  editingSubjectId = null;
  if ($('subjectName')) $('subjectName').value = '';
  if ($('subjectShort')) $('subjectShort').value = '';
  if ($('subjectColor')) $('subjectColor').value = PALETTE[state.subjects.length % PALETTE.length];
  if ($('subjectFormHeading')) $('subjectFormHeading').textContent = 'Add a subject';
  if ($('saveSubjectBtn')) $('saveSubjectBtn').textContent = '＋ Save subject';
  if ($('cancelSubjectEdit')) $('cancelSubjectEdit').hidden = true;
}
function saveSubject() {
  const name = $('subjectName').value.trim();
  if (!name) { showToast('Enter a subject name first.'); $('subjectName').focus(); return; }
  const duplicate = state.subjects.find(s => s.name.toLowerCase() === name.toLowerCase() && s.id !== editingSubjectId);
  if (duplicate) { showToast('That subject already exists.'); return; }
  const fields = {
    name,
    short: $('subjectShort').value.trim(),
    color: /^#[0-9a-f]{6}$/i.test($('subjectColor').value) ? $('subjectColor').value : PALETTE[state.subjects.length % PALETTE.length]
  };
  if (editingSubjectId) {
    const existing = subjectById(editingSubjectId);
    if (!existing) { resetSubjectForm(); return; }
    Object.assign(existing, fields);
  } else {
    state.subjects.push({ id: slugify(name) + '-' + Date.now().toString(36).slice(-3), ...fields });
  }
  resetSubjectForm();
  if (saveState()) showToast('Subject saved.');
}
on('saveSubjectBtn', 'click', saveSubject);
on('cancelSubjectEdit', 'click', resetSubjectForm);
on('subjectName', 'keydown', event => { if (event.key === 'Enter') saveSubject(); });

function beginEditSubject(id) {
  const subject = subjectById(id);
  if (!subject) return;
  editingSubjectId = id;
  $('subjectName').value = subject.name;
  $('subjectShort').value = subject.short || '';
  $('subjectColor').value = subject.color || '#9875ff';
  $('subjectFormHeading').textContent = 'Edit subject';
  $('saveSubjectBtn').textContent = 'Save changes';
  $('cancelSubjectEdit').hidden = false;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
function deleteSubject(id) {
  const subject = subjectById(id);
  if (!subject) return;
  if (!confirm(`Delete "${subject.name}" and all of its attendance records?`)) return;
  state.subjects = state.subjects.filter(s => s.id !== id);
  delete state.baseline[id];
  for (const day of Object.keys(state.timetable)) {
    state.timetable[day] = (state.timetable[day] || []).filter(entry => entry.subjectId !== id);
  }
  for (const record of Object.values(state.records)) {
    if (record?.classes) record.classes = record.classes.filter(entry => entry.subjectId !== id);
  }
  resetSubjectForm();
  saveState();
  showToast('Subject deleted.');
}
function savePreviousTotals(id) {
  const read = field => Math.max(0, Math.floor(Number($(field).value) || 0));
  state.baseline[id] = {
    present: read(`basePresent_${id}`),
    absent: read(`baseAbsent_${id}`),
    cancelled: read(`baseCancelled_${id}`)
  };
  saveState();
  const subject = subjectById(id);
  showToast(`Saved totals for ${subject ? subject.name : 'subject'}.`);
}
function renderBaselineEditors() {
  const host = $('baselineEditors');
  if (!host) return;
  if (!state.subjects.length) {
    host.innerHTML = '<div class="empty">Add subjects or import your JSON first.</div>';
    return;
  }
  host.innerHTML = state.subjects.map(subject => {
    const base = normalizeCounts(state.baseline[subject.id] || {});
    return `<div class="subject-item">
      <h3><span class="subject-dot" style="background:${subject.color}"></span>${escapeHtml(subject.name)}</h3>
      <div class="form-grid">
        <div class="field"><label for="basePresent_${subject.id}">Previously present</label><input id="basePresent_${subject.id}" type="number" min="0" step="1" inputmode="numeric" value="${base.present}"></div>
        <div class="field"><label for="baseAbsent_${subject.id}">Previously absent</label><input id="baseAbsent_${subject.id}" type="number" min="0" step="1" inputmode="numeric" value="${base.absent}"></div>
      </div>
      <div class="field"><label for="baseCancelled_${subject.id}">Previously cancelled</label><input id="baseCancelled_${subject.id}" type="number" min="0" step="1" inputmode="numeric" value="${base.cancelled}"></div>
      <button class="btn secondary full" data-action="save-baseline" data-id="${escapeHtml(subject.id)}">Save previous totals</button>
    </div>`;
  }).join('');
}

/* Timetable management with day tabs & period ranges */
function renderSubjectSelect(select, placeholder) {
  if (!select) return;
  const current = select.value;
  select.innerHTML = `<option value="">${escapeHtml(placeholder)}</option>` +
    state.subjects.map(s => `<option value="${escapeHtml(s.id)}">${escapeHtml(s.name)}</option>`).join('');
  if (state.subjects.some(s => s.id === current)) select.value = current;
  select.disabled = state.subjects.length === 0;
}
function saveTimetableEntry() {
  const day = $('ttDay').value;
  const subjectId = $('ttSubject').value;
  const periods = Math.max(1, Math.min(15, Math.floor(Number($('ttPeriods').value) || 1)));
  if (!subjectById(subjectId)) { showToast('Add a subject first.'); setPage('subjects'); return; }
  state.timetable[day] ||= [];
  const existing = state.timetable[day].find(entry => entry.subjectId === subjectId);
  if (existing) existing.periods = periods;
  else state.timetable[day].push({ subjectId, periods });
  activeTimetableDay = day;
  saveState();
  showToast(`${subjectById(subjectId).name} saved for ${day}.`);
}
on('saveTimetableBtn', 'click', saveTimetableEntry);
function removeTimetableEntry(day, subjectId) {
  state.timetable[day] = (state.timetable[day] || []).filter(entry => entry.subjectId !== subjectId);
  saveState();
  showToast('Timetable entry removed.');
}
function renderTimetable() {
  renderSubjectSelect($('ttSubject'), state.subjects.length ? 'Choose a subject' : 'Add a subject first');
  const host = $('weeklyTimetable');
  if (!host) return;

  const todayName = weekdayFor(dateKey());
  const tabsHtml = `<div class="quick-bar" style="flex-wrap:wrap;gap:6px;margin-bottom:12px">` +
    WEEKDAYS.slice(0, 6).map(day => {
      const totalP = (state.timetable[day] || []).reduce((sum, e) => sum + e.periods, 0);
      const isSelected = day === activeTimetableDay;
      const isToday = day === todayName;
      return `<button class="btn ${isSelected ? '' : 'secondary'} sm" data-tt-day="${day}">${day.slice(0, 3)}${isToday ? ' · Today' : ''} (${totalP})</button>`;
    }).join('') +
    `</div>`;

  const entries = state.timetable[activeTimetableDay] || [];
  let runningPeriod = 1;
  const rowsHtml = entries.length
    ? entries.map(entry => {
        const subject = subjectById(entry.subjectId);
        if (!subject) return '';
        const startP = runningPeriod;
        const endP = runningPeriod + entry.periods - 1;
        runningPeriod += entry.periods;
        const slotText = entry.periods > 1 ? `P${startP}–P${endP}` : `P${startP}`;
        const timeText = PERIOD_WINDOWS[startP] ? ` · ${PERIOD_WINDOWS[startP]}` : '';
        const gamesOverlap = GAMES_SLOTS.some(g => g.day === activeTimetableDay && g.period >= startP && g.period <= endP);
        return `<div class="list-item row between">
          <div>
            <strong><span class="subject-dot" style="background:${subject.color}"></span>${escapeHtml(subject.name)}</strong>
            <div class="small muted">${slotText} · ${entry.periods} period${entry.periods === 1 ? '' : 's'}${timeText}${gamesOverlap ? ' · PHYFIT slot on day' : ''}</div>
          </div>
          <button class="btn danger sm" data-action="remove-timetable" data-day="${activeTimetableDay}" data-id="${escapeHtml(subject.id)}">Remove</button>
        </div>`;
      }).join('')
    : '<div class="empty">No classes scheduled on this day.</div>';

  const totalPeriods = entries.reduce((sum, e) => sum + e.periods, 0);
  host.innerHTML = `${tabsHtml}<div class="card"><div class="card-head"><h2 style="margin:0">${activeTimetableDay}</h2><span class="pill">${totalPeriods} period${totalPeriods === 1 ? '' : 's'}</span></div>${rowsHtml}</div>`;

  host.querySelectorAll('[data-tt-day]').forEach(btn => {
    btn.addEventListener('click', () => {
      activeTimetableDay = btn.dataset.ttDay;
      renderTimetable();
    });
  });
}

/* Daily attendance */
function loadScheduledDay(key) {
  if (!state.subjects.length) { showToast('Add subjects or import JSON first.'); setPage('subjects'); return; }
  const existing = state.records[key];
  if (existing && existing.kind === 'college') { renderAttendancePage(); return; }
  if (existing && existing.kind === 'holiday' && !confirm('Replace holiday with timetable?')) return;
  const record = makeRecordFromTimetable(key);
  if (!record) {
    showToast(`No timetable entries for ${weekdayFor(key)}. Add classes manually below.`);
    state.records[key] = { kind: 'college', attendanceIntent: 'not-marked', classes: [], note: '' };
    saveState();
    renderAttendancePage();
    return;
  }
  state.records[key] = record;
  saveState();
  renderAttendancePage();
  showToast(`Loaded ${record.classes.length} subject(s) for ${prettyDate(key)}.`);
}
function markTodayGoing() {
  const key = dateKey();
  if (!scheduleForDate(key).length && !state.records[key]) {
    showToast(`No classes scheduled for ${weekdayFor(key)}. Set up Timetable first.`);
    setPage('timetable');
    return;
  }
  if (!state.records[key] || state.records[key].kind !== 'college') {
    if (state.records[key]?.kind === 'holiday' && !confirm('Today is marked as a holiday. Replace with college attendance?')) return;
    state.records[key] = makeRecordFromTimetable(key) || { kind: 'college', attendanceIntent: 'going', classes: [], note: '' };
  }
  state.records[key].attendanceIntent = 'going';
  saveState();
  setPage('attendance');
  $('attendanceDate').value = key;
  renderAttendancePage();
}
function markTodayNotGoing() {
  const key = dateKey();
  const existing = state.records[key];
  let record = makeRecordFromTimetable(key);
  if (!record && existing?.kind === 'college') record = existing;
  if (!record) {
    showToast(`No classes scheduled for ${weekdayFor(key)}.`);
    setPage('timetable');
    return;
  }
  record.attendanceIntent = 'not-going';
  record.classes.forEach(entry => { entry.marks = Array(entry.periods).fill('A'); });
  state.records[key] = record;
  saveState();
  setPage('attendance');
  $('attendanceDate').value = key;
  renderAttendancePage();
  showToast('Marked all scheduled periods today as Absent.');
}
on('todayYes', 'click', markTodayGoing);
on('todayNo', 'click', () => {
  if (confirm('Mark every scheduled period today as Absent?')) markTodayNotGoing();
});
function setPeriodMark(key, classIndex, periodIndex, mark) {
  const record = state.records[key];
  if (!record || record.kind !== 'college' || !record.classes[classIndex]) return;
  const entry = record.classes[classIndex];
  if (periodIndex < 0 || periodIndex >= entry.periods) return;
  entry.marks[periodIndex] = mark;
  record.attendanceIntent = 'custom';
  saveState();
  renderAttendancePage();
}
function setAllMarksForDate(key, mark) {
  const record = state.records[key];
  if (!record || record.kind !== 'college') return;
  record.classes.forEach(entry => { entry.marks = Array(entry.periods).fill(mark); });
  record.attendanceIntent = mark === 'A' ? 'not-going' : 'going';
  saveState();
  renderAttendancePage();
  showToast(`All periods marked ${mark === 'P' ? 'Present' : mark === 'A' ? 'Absent' : 'Cancelled'}.`);
}
function addManualClass(key) {
  const subjectId = $('manualSubject').value;
  const subject = subjectById(subjectId);
  const periods = Math.max(1, Math.min(15, Math.floor(Number($('manualPeriods').value) || 1)));
  if (!subject) { showToast('Choose a subject first.'); return; }
  let record = state.records[key];
  if (!record || record.kind !== 'college') {
    record = { kind: 'college', attendanceIntent: 'custom', classes: [], note: '' };
    state.records[key] = record;
  }
  const found = record.classes.find(item => item.subjectId === subjectId);
  if (found) {
    found.periods += periods;
    found.marks.push(...Array(periods).fill(''));
  } else {
    record.classes.push({ subjectId, periods, marks: Array(periods).fill('') });
  }
  saveState();
  renderAttendancePage();
  showToast('Class added.');
}
function removeClassFromRecord(key, classIndex) {
  const record = state.records[key];
  if (!record || !record.classes[classIndex]) return;
  record.classes.splice(classIndex, 1);
  saveState();
  renderAttendancePage();
}
function markHoliday(key) {
  state.records[key] = { kind: 'holiday', note: 'Holiday', classes: [] };
  saveState();
  renderAttendancePage();
  showToast(`${prettyDate(key)} marked as holiday.`);
}
function clearDateRecord(key) {
  if (!state.records[key]) return;
  if (!confirm('Delete this date’s record?')) return;
  delete state.records[key];
  saveState();
  renderAttendancePage();
}
function renderAttendancePage() {
  const key = $('attendanceDate')?.value || dateKey();
  const record = getDateRecord(key);
  const host = $('dateRecordPanel');
  if (!host) return;
  if (!record) {
    const hasSchedule = scheduleForDate(key).length > 0;
    host.innerHTML = `<div class="inline-note">${hasSchedule ? `Timetable found for ${weekdayFor(key)}. Load it to mark this date.` : `No record and no timetable for ${weekdayFor(key)}.`}</div>
      <button class="btn full" id="loadDateSchedule" style="margin-top:12px">${hasSchedule ? 'Load this date’s timetable' : 'Create an empty day record'}</button>
      <button class="btn secondary full" id="holidayDateBtn" style="margin-top:8px">Mark as holiday / no college</button>`;
    on('loadDateSchedule', 'click', () => loadScheduledDay(key));
    on('holidayDateBtn', 'click', () => markHoliday(key));
  } else if (record.kind === 'holiday') {
    host.innerHTML = `<div class="inline-note">🌤️ Marked as a holiday / no college.</div>
      <button class="btn secondary full" id="replaceHolidayBtn" style="margin-top:12px">Replace with weekday timetable</button>
      <button class="btn danger full" id="deleteDateBtn" style="margin-top:8px">Delete holiday record</button>`;
    on('replaceHolidayBtn', 'click', () => loadScheduledDay(key));
    on('deleteDateBtn', 'click', () => clearDateRecord(key));
  } else {
    const items = (record.classes || []).map((entry, classIndex) => {
      const subject = subjectById(entry.subjectId);
      if (!subject) return '';
      const marks = Array.isArray(entry.marks) ? entry.marks : [];
      let periods = '';
      for (let periodIndex = 0; periodIndex < entry.periods; periodIndex++) {
        const mark = marks[periodIndex] || '';
        const label = mark === 'P' ? 'Present' : mark === 'A' ? 'Absent' : mark === 'C' ? 'Cancelled' : 'Not marked';
        periods += `<div class="period-card">
          <div class="row between"><span class="small">Period ${periodIndex + 1}</span><span class="status ${mark || 'empty'}">${label}</span></div>
          <div class="actions">
            <button class="${mark === 'P' ? 'active-p' : ''}" data-action="mark-period" data-date="${key}" data-class="${classIndex}" data-period="${periodIndex}" data-mark="P">✓ Present</button>
            <button class="${mark === 'A' ? 'active-a' : ''}" data-action="mark-period" data-date="${key}" data-class="${classIndex}" data-period="${periodIndex}" data-mark="A">✕ Absent</button>
            <button class="${mark === 'C' ? 'active-c' : ''}" data-action="mark-period" data-date="${key}" data-class="${classIndex}" data-period="${periodIndex}" data-mark="C">— Cancelled</button>
          </div>
        </div>`;
      }
      return `<div class="subject-item">
        <div class="row between"><h3><span class="subject-dot" style="background:${subject.color}"></span>${escapeHtml(subject.name)}</h3><button class="btn danger sm" data-action="remove-date-class" data-date="${key}" data-class="${classIndex}">Remove</button></div>
        <p class="hint">${entry.periods} period(s)</p>${periods}
      </div>`;
    }).join('');
    host.innerHTML = `<div class="row between wrap"><strong>${prettyDate(key)}</strong><span class="pill">${record.classes.length} subject(s)</span></div>
      ${record.classes.length ? `<div class="quick-bar"><button class="btn success sm" id="allPresentBtn">✓ All Present</button><button class="btn danger sm" id="allAbsentBtn">✕ All Absent</button></div>` : ''}
      ${items || '<div class="empty">No classes attached to this date yet.</div>'}
      <div class="divider"></div>
      <h3>Add a class to this date</h3>
      <div class="form-grid"><div class="field"><label for="manualSubject">Subject</label><select id="manualSubject"></select></div><div class="field"><label for="manualPeriods">Periods</label><input type="number" id="manualPeriods" min="1" max="15" value="1" inputmode="numeric"></div></div>
      <button class="btn secondary full" id="addManualClassBtn">＋ Add class</button>
      <button class="btn secondary full" id="markHolidayBtn" style="margin-top:8px">Mark as holiday / no college</button>
      <button class="btn danger full" id="deleteDateBtn" style="margin-top:8px">Delete this date’s record</button>`;
    renderSubjectSelect($('manualSubject'), 'Choose a subject');
    on('allPresentBtn', 'click', () => setAllMarksForDate(key, 'P'));
    on('allAbsentBtn', 'click', () => setAllMarksForDate(key, 'A'));
    on('addManualClassBtn', 'click', () => addManualClass(key));
    on('markHolidayBtn', 'click', () => markHoliday(key));
    on('deleteDateBtn', 'click', () => clearDateRecord(key));
  }
  renderCalendar();
  renderRecentRecords();
}
on('attendanceDate', 'change', renderAttendancePage);

/* Calendar & Recent Records */
function renderCalendar() {
  const host = $('calendarGrid');
  if (!host) return;
  const value = $('calendarMonth')?.value || dateKey().slice(0, 7);
  const [year, month] = value.split('-').map(Number);
  const first = new Date(year, month - 1, 1);
  const daysInMonth = new Date(year, month, 0).getDate();
  const mondayOffset = (first.getDay() + 6) % 7;
  let out = ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(d => `<div class="calendar-dayname">${d}</div>`).join('');
  for (let i = 0; i < mondayOffset; i++) out += '<div></div>';
  for (let day = 1; day <= daysInMonth; day++) {
    const key = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const record = state.records[key];
    let cls = 'calendar-day';
    if (record) {
      cls += ' has-record';
      if (record.kind === 'holiday') cls += ' holiday';
      else {
        const marks = (record.classes || []).flatMap(entry => entry.marks || []);
        if (marks.includes('A')) cls += ' absent-day';
        else if (marks.includes('P')) cls += ' present-day';
      }
    }
    if ($('attendanceDate')?.value === key) cls += ' selected';
    out += `<button class="${cls}" data-calendar-date="${key}">${day}</button>`;
  }
  host.innerHTML = out;
  host.querySelectorAll('[data-calendar-date]').forEach(button => button.addEventListener('click', () => {
    $('attendanceDate').value = button.dataset.calendarDate;
    renderAttendancePage();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }));
}
on('calendarMonth', 'change', renderCalendar);

function renderRecentRecords() {
  const host = $('recentRecords');
  if (!host) return;
  const keys = Object.keys(state.records).sort().reverse().slice(0, 8);
  if (!keys.length) { host.innerHTML = '<div class="empty">No daily records yet.</div>'; return; }
  host.innerHTML = keys.map(key => {
    const record = state.records[key];
    if (record.kind === 'holiday') return `<div class="table-row"><span>${prettyDate(key)}</span><span class="status C">Holiday</span><button class="btn secondary sm" data-open-date="${key}">Open</button></div>`;
    const marks = (record.classes || []).flatMap(entry => entry.marks || []);
    const p = marks.filter(m => m === 'P').length, a = marks.filter(m => m === 'A').length;
    return `<div class="table-row"><span>${prettyDate(key)}</span><span class="muted">${p} present · ${a} absent</span><button class="btn secondary sm" data-open-date="${key}">Edit</button></div>`;
  }).join('');
  host.querySelectorAll('[data-open-date]').forEach(button => button.addEventListener('click', () => {
    $('attendanceDate').value = button.dataset.openDate;
    renderAttendancePage();
  }));
}

/* Whole-Day Simulator & PHYFIT Games Period Checker */
function renderWholeDaySimulator() {
  const host = $('daySimResult');
  const badge = $('daySimBadge');
  if (!host || !$('daySimWeekday') || !$('daySimMode')) return;

  const day = $('daySimWeekday').value;
  const mode = $('daySimMode').value;
  const entries = state.timetable[day] || [];

  if (badge) badge.textContent = `${day} · ${entries.reduce((s, e) => s + e.periods, 0)}p`;

  if (!entries.length) {
    host.innerHTML = `<div class="empty">No classes scheduled on ${escapeHtml(day)}.</div>`;
    return;
  }

  host.innerHTML = entries.map(entry => {
    const sub = subjectById(entry.subjectId);
    if (!sub) return '';
    const stats = totalForSubject(sub.id);
    const addPresent = mode === 'attend' ? entry.periods : 0;
    const addAbsent = mode === 'bunk' ? entry.periods : 0;
    const newPresent = stats.present + addPresent;
    const newCounted = stats.counted + addAbsent + addPresent;
    const projPct = newCounted ? (newPresent / newCounted) * 100 : 0;

    return `<div class="list-item row between wrap">
      <div>
        <strong><span class="subject-dot" style="background:${sub.color}"></span>${escapeHtml(sub.name)} (${entry.periods}p)</strong>
        <div class="small muted">${formatPct(stats.percentage)} → <strong>${formatPct(projPct)}</strong> (${newPresent}/${newCounted})</div>
      </div>
      <span class="zone-badge ${attendanceZone(projPct)}">${zoneLabel(projPct)}</span>
    </div>`;
  }).join('');
}

function renderGamesChecker() {
  const host = $('gamesCheckerResult');
  const badge = $('gamesCheckerBadge');
  if (!host || !$('gamesDay') || !$('gamesPeriod')) return;

  const selectedDay = $('gamesDay').value;
  const selectedPeriod = Number($('gamesPeriod').value);

  const matches = GAMES_SLOTS.filter(slot =>
    slot.period === selectedPeriod && (selectedDay === 'ALL' || slot.day === selectedDay)
  );

  if (badge) {
    badge.textContent = selectedDay === 'ALL'
      ? `Period ${selectedPeriod} · All days`
      : `${selectedDay} · Period ${selectedPeriod}`;
  }

  if (!matches.length) {
    host.innerHTML = `<div class="empty">No section has a listed PHYFIT games period in Period ${selectedPeriod}${selectedDay === 'ALL' ? ' across the week' : ` on ${selectedDay}`}.</div>`;
    return;
  }

  host.innerHTML = matches.map(m => `
    <div class="list-item row between wrap">
      <div>
        <strong>${escapeHtml(m.section)}</strong>
        <div class="small muted">${escapeHtml(m.day)} · Period ${m.period} (${escapeHtml(m.time)})</div>
      </div>
      <span class="pill">Room ${escapeHtml(m.room)} · PHYFIT</span>
    </div>
  `).join('');
}

function renderSimulator() {
  renderSubjectSelect($('simSubject'), state.subjects.length ? 'Choose a subject' : 'Add subjects first');
  const todayName = weekdayFor(dateKey());
  if ($('daySimWeekday') && !$('daySimWeekday').dataset.initialized) {
    if (WEEKDAYS.slice(0, 6).includes(todayName)) $('daySimWeekday').value = todayName;
    $('daySimWeekday').dataset.initialized = '1';
  }
  if ($('gamesDay') && !$('gamesDay').dataset.initialized) {
    if (WEEKDAYS.slice(0, 6).includes(todayName)) $('gamesDay').value = todayName;
    $('gamesDay').dataset.initialized = '1';
  }
  renderWholeDaySimulator();
  renderGamesChecker();
  updateSimulator();
}

function updateSimulator() {
  const subject = subjectById($('simSubject')?.value);
  if (!subject) {
    if ($('simProjected')) $('simProjected').textContent = '—';
    if ($('simBar')) $('simBar').style.width = '0%';
    if ($('simExplanation')) $('simExplanation').textContent = 'Select a subject above to simulate.';
    if ($('maxBunks')) $('maxBunks').textContent = '—';
    if ($('classesNeeded')) $('classesNeeded').textContent = '—';
    return;
  }
  const stats = totalForSubject(subject.id);
  const misses = Math.max(0, Math.min(200, Math.floor(Number($('simMiss').value) || 0)));
  const attends = Math.max(0, Math.min(200, Math.floor(Number($('simAttend').value) || 0)));
  const projectedTotal = stats.counted + misses + attends;
  const projected = projectedTotal ? (stats.present + attends) / projectedTotal * 100 : 0;
  const target = Math.min(100, Math.max(1, Number(state.target) || 75));
  $('simProjected').textContent = formatPct(projected);
  $('simBar').style.width = `${Math.min(100, projected)}%`;
  $('simExplanation').textContent = `After attending ${attends} and bunking ${misses} upcoming class(es), projected attendance is ${formatPct(projected)} (${stats.present + attends}/${projectedTotal}).`;
  if (stats.counted === 0) $('maxBunks').textContent = 'No history';
  else if (stats.percentage + 1e-9 < target) $('maxBunks').textContent = '0 (already below target)';
  else $('maxBunks').textContent = String(Math.max(0, Math.floor((stats.present / (target / 100)) - stats.counted + 1e-9)));

  if (stats.percentage + 1e-9 >= target) $('classesNeeded').textContent = '0';
  else if (target >= 100) $('classesNeeded').textContent = stats.absent === 0 ? '0' : 'Not possible';
  else $('classesNeeded').textContent = String(Math.max(0, Math.ceil(((target / 100) * stats.counted - stats.present) / (1 - target / 100))));
}

on('simSubject', 'change', updateSimulator);
on('simMiss', 'input', updateSimulator);
on('simAttend', 'input', updateSimulator);
on('daySimWeekday', 'change', renderWholeDaySimulator);
on('daySimMode', 'change', renderWholeDaySimulator);
on('gamesDay', 'change', renderGamesChecker);
on('gamesPeriod', 'change', renderGamesChecker);
on('checkGamesBtn', 'click', () => {
  renderGamesChecker();
  showToast('Checked games periods.');
});

/* Home & Risk-Ranked Subject Lists */
function renderSubjectLists() {
  const list = $('subjectList'), home = $('homeSubjectList');
  if (!state.subjects.length) {
    if (list) list.innerHTML = '<div class="empty">No subjects yet. Use the form above or import a JSON file on Home.</div>';
    if (home) home.innerHTML = '<div class="empty">Import your AI JSON or add subjects to see subject-wise attendance.</div>';
    return;
  }

  if (list) {
    list.innerHTML = state.subjects.map(subject => {
      const stats = totalForSubject(subject.id);
      const marginText = calculateTargetMargin(stats.present, stats.counted, state.target);
      return `<div class="subject-item">
        <div class="row between"><strong><span class="subject-dot" style="background:${subject.color}"></span>${escapeHtml(subject.name)}</strong><strong>${formatPct(stats.percentage)} <span class="zone-badge ${attendanceZone(stats.percentage)}">${zoneLabel(stats.percentage)}</span></strong></div>
        <div class="progress"><span style="width:${Math.min(100, stats.percentage)}%;background:${subject.color}"></span></div>
        <div class="row between wrap"><span class="small muted">${stats.present}/${stats.counted} · ${marginText}</span><span><button class="btn secondary sm" data-action="edit-subject" data-id="${escapeHtml(subject.id)}">Edit</button> <button class="btn danger sm" data-action="delete-subject" data-id="${escapeHtml(subject.id)}">Delete</button></span></div>
      </div>`;
    }).join('');
  }

  if (home) {
    const enriched = state.subjects.map(subject => {
      const stats = totalForSubject(subject.id);
      const safeBunks = getSafeBunkCount(stats.present, stats.counted, state.target);
      return { subject, stats, safeBunks, marginText: calculateTargetMargin(stats.present, stats.counted, state.target) };
    });

    const filtered = enriched.filter(item => {
      if (homeFilter === 'labs') return /lab|\(p\)|-1\b/i.test(item.subject.name);
      if (homeFilter === 'at-risk') return item.stats.percentage < state.target || item.safeBunks === 0;
      return true;
    }).sort((a, b) => {
      const riskA = a.safeBunks === null ? 999 : a.safeBunks;
      const riskB = b.safeBunks === null ? 999 : b.safeBunks;
      return riskA - riskB || a.stats.percentage - b.stats.percentage;
    });

    if (!filtered.length) {
      home.innerHTML = '<div class="empty">No subjects match this filter.</div>';
      return;
    }

    home.innerHTML = filtered.map(({ subject, stats, marginText }) => `<div class="subject-item">
      <div class="row between"><span><span class="subject-dot" style="background:${subject.color}"></span>${escapeHtml(subject.name)}</span><strong>${formatPct(stats.percentage)} <span class="zone-badge ${attendanceZone(stats.percentage)}">${zoneLabel(stats.percentage)}</span></strong></div>
      <div class="progress"><span style="width:${Math.min(100, stats.percentage)}%;background:${subject.color}"></span></div>
      <div class="row between small muted"><span>${stats.present} / ${stats.counted} counted</span><span>${marginText}</span></div>
    </div>`).join('');
  }
}

document.querySelectorAll('#homeFilterBar [data-filter]').forEach(btn => {
  btn.addEventListener('click', () => {
    homeFilter = btn.dataset.filter;
    document.querySelectorAll('#homeFilterBar [data-filter]').forEach(b => {
      b.classList.toggle('secondary', b.dataset.filter !== homeFilter);
    });
    renderSubjectLists();
  });
});

function renderHome() {
  const hasData = state.subjects.length > 0;
  const showAiCard = !hasData || forceShowAiCard;
  if ($('onboardingCard')) $('onboardingCard').hidden = !showAiCard;
  if ($('toggleAiSetupBtn')) {
    $('toggleAiSetupBtn').hidden = !hasData;
    $('toggleAiSetupBtn').textContent = forceShowAiCard ? '✕ Close AI Import' : '✨ AI Import';
  }
  if ($('closeAiSetupBtn')) $('closeAiSetupBtn').hidden = !hasData;

  const totals = overallStats();
  const counted = totals.present + totals.absent;
  const percentage = counted ? (totals.present / counted) * 100 : 0;
  $('overallPct').textContent = formatPct(percentage);
  $('overallBar').style.width = `${Math.min(100, percentage)}%`;
  $('overallPresent').textContent = `${totals.present} present`;
  $('overallCounted').textContent = `${counted} counted classes`;
  $('homePresent').textContent = totals.present;
  $('homeAbsent').textContent = totals.absent;
  $('homeSubjects').textContent = state.subjects.length;
  $('targetPill').textContent = `Target ${state.target}%`;
  $('overallMargin').textContent = calculateTargetMargin(totals.present, counted, state.target);

  const studentLabel = state.studentInfo?.name ? ` · ${state.studentInfo.name}` : '';
  $('homeDateLabel').textContent = new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }).toUpperCase() + studentLabel;
  $('todayPill').textContent = new Date().toLocaleDateString(undefined, { day: 'numeric', month: 'short' });

  $('overallAdvice').textContent = counted === 0
    ? 'Use AI Import above or add subjects manually to begin.'
    : percentage < DANGER_LIMIT ? `DANGER ZONE: Below ${DANGER_LIMIT}%. Attend every upcoming class.`
    : percentage < SAFE_LIMIT ? `WARNING ZONE: Below ${SAFE_LIMIT}%. Avoid absences until back in safe zone.`
    : percentage >= state.target ? `SAFE ZONE: Meeting your ${state.target}% target.`
    : `Above ${SAFE_LIMIT}% safe limit, working toward your ${state.target}% target.`;

  const todaySched = scheduleForDate(dateKey());
  if (todaySched.length) {
    const names = todaySched.map(s => {
      const sub = subjectById(s.subjectId);
      return sub ? `${escapeHtml(sub.short || sub.name)} (${s.periods})` : '';
    }).filter(Boolean).join(' · ');
    $('todaySchedulePreview').innerHTML = `Scheduled (${weekdayFor(dateKey())}): <strong>${names}</strong>`;
  } else {
    $('todaySchedulePreview').textContent = `No classes scheduled for ${weekdayFor(dateKey())}.`;
  }

  const todayRecord = state.records[dateKey()];
  if (!todayRecord) $('todayQuickStatus').innerHTML = '';
  else if (todayRecord.kind === 'holiday') $('todayQuickStatus').innerHTML = '<p class="hint">Today is marked as a holiday.</p>';
  else {
    const marks = (todayRecord.classes || []).flatMap(entry => entry.marks || []);
    const done = marks.filter(Boolean).length;
    $('todayQuickStatus').innerHTML = `<div class="divider"></div><p class="small muted">${done} of ${marks.length} periods marked today. <button class="btn secondary sm" id="reviewTodayBtn">Edit today</button></p>`;
    on('reviewTodayBtn', 'click', () => { setPage('attendance'); $('attendanceDate').value = dateKey(); renderAttendancePage(); });
  }
}

function renderSubjectsPage() {
  renderSubjectLists();
  renderBaselineEditors();
}
function renderAll() {
  renderHome();
  renderSubjectLists();
  renderBaselineEditors();
  renderTimetable();
  renderSimulator();
  if ($('targetInput')) $('targetInput').value = state.target;
  if ($('page-attendance')?.classList.contains('active')) renderAttendancePage();
}

on('saveTargetBtn', 'click', () => {
  state.target = Math.max(1, Math.min(100, Math.floor(Number($('targetInput').value) || 75)));
  saveState();
  showToast(`Target set to ${state.target}%.`);
});

/* Exports & Settings Import */
on('exportJsonBtn', 'click', () => {
  const backup = { ...state, exportedAt: new Date().toISOString(), app: 'AttendAI', schemaVersion: 4 };
  downloadBlob(new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' }), `attendai-full-${dateKey()}.json`);
  showToast('Full .json exported.');
});
on('exportTimetableBtn', 'click', () => {
  const namedTimetable = {};
  for (const day of WEEKDAYS) {
    namedTimetable[day] = (state.timetable[day] || []).map(entry => {
      const sub = subjectById(entry.subjectId);
      return sub ? { subject: sub.name, periods: entry.periods } : null;
    }).filter(Boolean);
  }
  const payload = { app: 'AttendAI-Timetable', schemaVersion: 4, exportedAt: new Date().toISOString(), timetable: namedTimetable };
  downloadBlob(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }), `attendai-timetable-${dateKey()}.json`);
  showToast('Timetable .json exported.');
});
on('exportCsvBtn', 'click', () => {
  const rows = [['Subject', 'Present', 'Absent', 'Cancelled', 'Counted', 'Attendance %']];
  state.subjects.forEach(subject => {
    const stats = totalForSubject(subject.id);
    rows.push([subject.name, stats.present, stats.absent, stats.cancelled, stats.counted, formatPct(stats.percentage)]);
  });
  const csv = rows.map(row => row.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\r\n');
  downloadBlob(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }), `attendai-report-${dateKey()}.csv`);
  showToast('CSV report downloaded.');
});
on('importJsonBtn', 'click', () => handleJsonSource($('importFile'), null, false));
on('clearDataBtn', 'click', () => {
  if (!confirm('Permanently delete all AttendAI data from this browser?')) return;
  state = freshState();
  forceShowAiCard = false;
  localStorage.removeItem(STORAGE_KEY);
  saveState();
  showToast('All data cleared.');
});

/* Delegated events */
document.addEventListener('click', event => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const action = button.dataset.action;
  if (action === 'edit-subject') beginEditSubject(button.dataset.id);
  else if (action === 'delete-subject') deleteSubject(button.dataset.id);
  else if (action === 'save-baseline') savePreviousTotals(button.dataset.id);
  else if (action === 'remove-timetable') removeTimetableEntry(button.dataset.day, button.dataset.id);
  else if (action === 'mark-period') setPeriodMark(button.dataset.date, Number(button.dataset.class), Number(button.dataset.period), button.dataset.mark);
  else if (action === 'remove-date-class') removeClassFromRecord(button.dataset.date, Number(button.dataset.class));
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

if ($('attendanceDate')) $('attendanceDate').value = dateKey();
if ($('calendarMonth')) $('calendarMonth').value = dateKey().slice(0, 7);
renderAll();