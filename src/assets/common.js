// Shared helpers for all calculators.
const BGN_PER_EUR = 1.95583;

const fmt = (n, d = 2) => Number.isFinite(n)
  ? n.toLocaleString('bg-BG', { minimumFractionDigits: d, maximumFractionDigits: d })
  : '–';
const eur = (n) => fmt(n) + ' €';
const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

// Accepts "1 234,56", "1234.56", "1,234.56"
function parseNum(v) {
  let s = String(v || '').replace(/[\s €]/g, '').replace(/лв\.?/i, '');
  if (s.includes(',') && s.includes('.')) s = s.replace(/,/g, '');
  else s = s.replace(',', '.');
  const n = parseFloat(s);
  return Number.isFinite(n) ? n : NaN;
}

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

// Recalculate on every input change; keep the state in the URL so results can be shared.
function bindForm(form, calc) {
  const params = new URLSearchParams(location.search);
  for (const el of form.elements) {
    if (!el.name || !params.has(el.name)) continue;
    if (el.type === 'radio') el.checked = el.value === params.get(el.name);
    else if (el.type === 'checkbox') el.checked = params.get(el.name) === '1';
    else el.value = params.get(el.name);
  }
  const run = () => {
    calc();
    const p = new URLSearchParams();
    for (const el of form.elements) {
      if (!el.name || el.type === 'button' || el.type === 'submit') continue;
      if (el.type === 'radio') { if (el.checked) p.set(el.name, el.value); }
      else if (el.type === 'checkbox') p.set(el.name, el.checked ? '1' : '0');
      else if (el.value !== '') p.set(el.name, el.value);
    }
    history.replaceState(null, '', '?' + p.toString());
  };
  form.addEventListener('input', run);
  form.addEventListener('change', run);
  form.addEventListener('submit', (e) => { e.preventDefault(); run(); });
  run();
}

// ---------- Dates & Bulgarian public holidays (Кодекс на труда, чл. 154) ----------
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const isWeekend = (d) => d.getDay() === 0 || d.getDay() === 6;
function parseISO(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || '');
  return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
}

// Orthodox Easter (Gregorian date), valid 1900–2099.
function orthodoxEaster(y) {
  const a = y % 4, b = y % 7, c = y % 19;
  const d = (19 * c + 15) % 30, e = (2 * a + 4 * b - d + 34) % 7;
  const month = Math.floor((d + e + 114) / 31), day = ((d + e + 114) % 31) + 1;
  return addDays(new Date(y, month - 1, day), 13);
}

const holidayCache = {};
// Returns Map(iso date -> name) of official non-working days for the year.
function bgHolidays(y) {
  if (holidayCache[y]) return holidayCache[y];
  const h = new Map();
  const easter = orthodoxEaster(y);
  const fixed = [
    [0, 1, 'Нова година'], [2, 3, 'Ден на Освобождението'], [4, 1, 'Ден на труда'],
    [4, 6, 'Гергьовден'], [4, 24, 'Ден на светите Кирил и Методий'],
    [8, 6, 'Ден на Съединението'], [8, 22, 'Ден на Независимостта'],
  ];
  const easterDays = [[-2, 'Велики петък'], [-1, 'Велика събота'], [0, 'Великден'], [1, 'Великден (понеделник)']];
  for (const [off, name] of easterDays) h.set(iso(addDays(easter, off)), name);
  const christmas = [[11, 24, 'Бъдни вечер'], [11, 25, 'Рождество Христово'], [11, 26, 'Рождество Христово']];

  const nextFree = (d) => { let x = addDays(d, 1); while (isWeekend(x) || h.has(iso(x))) x = addDays(x, 1); return x; };

  // Fixed holidays; one on a weekend moves the rest day to the next working day.
  for (const [m, day, name] of fixed) {
    const d = new Date(y, m, day);
    h.set(iso(d), h.has(iso(d)) ? `${h.get(iso(d))} и ${name}` : name);
    if (isWeekend(d)) {
      h.set(iso(nextFree(d)), `Почивен ден (вместо ${name})`);
    }
  }
  // Christmas: as many days as fell on a weekend (max 2) are added after it.
  let onWeekend = 0;
  for (const [m, day, name] of christmas) {
    const d = new Date(y, m, day);
    h.set(iso(d), name);
    if (isWeekend(d)) onWeekend++;
  }
  let last = new Date(y, 11, 26);
  for (let i = 0; i < Math.min(onWeekend, 2); i++) {
    last = nextFree(last);
    h.set(iso(last), 'Почивен ден (Коледа)');
  }
  // Keep the map sorted by date.
  const sorted = new Map([...h.entries()].sort(([a], [b]) => (a < b ? -1 : 1)));
  holidayCache[y] = sorted;
  return sorted;
}
const isHoliday = (d) => bgHolidays(d.getFullYear()).has(iso(d));
const isWorkday = (d) => !isWeekend(d) && !isHoliday(d);

const MONTHS = ['Януари', 'Февруари', 'Март', 'Април', 'Май', 'Юни', 'Юли', 'Август', 'Септември', 'Октомври', 'Ноември', 'Декември'];
const WEEKDAYS = ['неделя', 'понеделник', 'вторник', 'сряда', 'четвъртък', 'петък', 'събота'];
const fmtDate = (d) => `${d.getDate()} ${MONTHS[d.getMonth()].toLowerCase()} ${d.getFullYear()}`;

// Recalculate a small form on every change (no URL state; for pages with several forms).
function live(form, fn) {
  form.addEventListener('input', fn);
  form.addEventListener('change', fn);
  form.addEventListener('submit', (e) => e.preventDefault());
  fn();
}
// Number without forced decimals: 12,5 / 12 / 0,333
const num = (n, max = 2) => Number.isFinite(n) ? n.toLocaleString('bg-BG', { maximumFractionDigits: max }) : '–';
