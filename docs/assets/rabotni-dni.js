const f = $('#f');
const thisYear = new Date().getFullYear();
for (let y = thisYear - 1; y <= thisYear + 3; y++) f.year.add(new Option(String(y), String(y), false, y === thisYear));
function calc() {
  const y = Number(f.year.value);
  const hol = bgHolidays(y);
  let total = 0;
  const cards = [];
  for (let m = 0; m < 12; m++) {
    let wd = 0;
    const list = [];
    for (let d = new Date(y, m, 1); d.getMonth() === m; d = addDays(d, 1)) {
      if (isWorkday(d)) wd++;
      else if (hol.has(iso(d)) && !isWeekend(d)) list.push(`${d.getDate()}: ${hol.get(iso(d))}`);
    }
    total += wd;
    cards.push(`<div class="month"><h3>${MONTHS[m]}</h3><div class="wd">${wd}</div><div class="muted">работни дни · ${wd * 8} часа</div>${list.length ? `<ul>${list.map((x) => `<li>${x}</li>`).join('')}</ul>` : ''}</div>`);
  }
  $('#sumTitle').textContent = `${y} г.: ${total} работни дни`;
  $('#sumText').textContent = `През ${y} г. има ${total} работни дни (${total * 8} работни часа) и ${[...hol.keys()].filter((k) => !isWeekend(parseISO(k))).length} почивни дни заради празници в делнични дни.`;
  $('#months').innerHTML = cards.join('');
  $('#holTitle').textContent = `Официални празници и почивни дни ${y}`;
  $('#hol').innerHTML = [...hol.entries()].map(([k, name]) => {
    const d = parseISO(k);
    return `<tr><td>${fmtDate(d)}</td><td>${WEEKDAYS[d.getDay()]}</td><td>${name}</td></tr>`;
  }).join('');
  document.title = `Работни дни и празници ${y} г. | Сметни.бг`;
}
bindForm(f, calc);
