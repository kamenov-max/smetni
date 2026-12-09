const f = $('#f');
const DAY = 86400000;
const utc = (d) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
// Birthday in a given year; 29 February becomes 1 March in non-leap years.
const birthdayIn = (b, y) => { const d = new Date(y, b.getMonth(), b.getDate()); return d.getMonth() !== b.getMonth() ? new Date(y, 2, 1) : d; };
function calc() {
  const b = parseISO(f.born.value), t = parseISO(f.at.value) || parseISO(iso(new Date()));
  if (!b || b > t) { $('#resBig').textContent = '–'; $('#resSub').textContent = b ? 'Датата на раждане е след крайната дата' : ''; $('#rows').innerHTML = ''; return; }
  let y = t.getFullYear() - b.getFullYear();
  if (birthdayIn(b, t.getFullYear()) > t) y--;
  const lastBd = birthdayIn(b, b.getFullYear() + y);
  let m = 0, cursor = lastBd;
  while (true) {
    const cand = new Date(lastBd.getFullYear(), lastBd.getMonth() + m + 1, 1);
    const dim = new Date(cand.getFullYear(), cand.getMonth() + 1, 0).getDate();
    cand.setDate(Math.min(lastBd.getDate(), dim));
    if (cand > t) break;
    cursor = cand; m++;
  }
  const d = Math.round((utc(t) - utc(cursor)) / DAY);
  const total = Math.round((utc(t) - utc(b)) / DAY);
  let next = birthdayIn(b, t.getFullYear());
  if (next <= t) next = birthdayIn(b, t.getFullYear() + 1);
  const toNext = Math.round((utc(next) - utc(t)) / DAY);
  $('#resBig').textContent = `${y} ${y === 1 ? 'година' : 'години'}`;
  $('#resSub').textContent = `${y} г., ${m} мес. и ${d} ${d === 1 ? 'ден' : 'дни'}`;
  $('#rows').innerHTML = [
    ['Роден(а) в', WEEKDAYS[b.getDay()]],
    ['Общо месеци', num(y * 12 + m, 0)],
    ['Общо седмици', num(Math.floor(total / 7), 0)],
    ['Общо дни', num(total, 0)],
    ['До следващия рожден ден', toNext === 0 ? 'днес е! 🎉' : `${num(toNext, 0)} ${toNext === 1 ? 'ден' : 'дни'} (${fmtDate(next)})`],
  ].map(([l, v]) => `<tr><td>${l}</td><td class="n">${v}</td></tr>`).join('');
}
bindForm(f, calc);
