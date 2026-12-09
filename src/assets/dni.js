const f = $('#f'), g = $('#g');
const today = iso(new Date());
if (!f.from.value) f.from.value = today;
if (!f.to.value) f.to.value = `${new Date().getFullYear()}-12-31`;
if (!g.start.value) g.start.value = today;
const DAY = 86400000;
const diffDays = (a, b) => Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / DAY);

function calc() {
  let a = parseISO(f.from.value), b = parseISO(f.to.value);
  if (!a || !b) { $('#resBig').textContent = '–'; $('#rows').innerHTML = ''; return; }
  const sign = b < a ? -1 : 1;
  if (sign < 0) [a, b] = [b, a];
  const days = diffDays(a, b) + (f.incl.checked ? 1 : 0);
  let work = 0, weekend = 0, hol = 0;
  const end = f.incl.checked ? b : addDays(b, -1);
  for (let d = new Date(a); d <= end; d = addDays(d, 1)) {
    if (isWeekend(d)) weekend++; else if (isHoliday(d)) hol++; else work++;
  }
  $('#resBig').textContent = `${fmt(sign * days, 0)} ${Math.abs(days) === 1 ? 'ден' : 'дни'}`;
  $('#rows').innerHTML = [
    ['Седмици', `${Math.floor(days / 7)} седм. и ${days % 7} дни`],
    ['Работни дни', fmt(work, 0)],
    ['Съботи и недели', fmt(weekend, 0)],
    ['Празници в делнични дни', fmt(hol, 0)],
  ].map(([l, v]) => `<tr><td>${l}</td><td class="n">${v}</td></tr>`).join('');
}
function calc2() {
  const s = parseISO(g.start.value), n = Math.trunc(parseNum(g.n.value));
  if (!s || !Number.isFinite(n) || Math.abs(n) > 100000) { $('#res2').textContent = '–'; $('#res2sub').textContent = ''; return; }
  let d = new Date(s);
  if (g.kind.value === 'cal') d = addDays(s, n);
  else { const step = n < 0 ? -1 : 1; for (let left = Math.abs(n); left > 0;) { d = addDays(d, step); if (isWorkday(d)) left--; } }
  $('#res2').textContent = fmtDate(d);
  $('#res2sub').textContent = WEEKDAYS[d.getDay()] + (isHoliday(d) ? `: ${bgHolidays(d.getFullYear()).get(iso(d))}` : '');
}
bindForm(f, calc);
g.addEventListener('input', calc2); g.addEventListener('change', calc2); calc2();
