const f = $('#f');
function calc() {
  const start = parseNum(f.start.value) || 0, monthly = parseNum(f.monthly.value) || 0;
  const rate = parseNum(f.rate.value), years = Math.round(parseNum(f.years.value));
  const comp = Number(f.comp.value), taxK = f.tax.checked ? 0.92 : 1;
  if (!(rate >= 0) || !(years > 0 && years <= 60) || start < 0 || monthly < 0) { $('#resBig').textContent = '–'; $('#rows').innerHTML = ''; $('#plan').innerHTML = ''; return; }
  let bal = start, paid = start, interest = 0, accrued = 0;
  const rows = [];
  for (let m = 1; m <= years * 12; m++) {
    // Interest accrues monthly on the balance and is credited (after tax) at each compounding date.
    accrued += bal * rate / 100 / 12;
    if (m % (12 / comp) === 0) { const net = accrued * taxK; bal += net; interest += net; accrued = 0; }
    bal += monthly; paid += monthly;
    if (m % 12 === 0) rows.push(`<tr><td>${m / 12}</td><td class="n">${fmt(paid)}</td><td class="n">${fmt(interest)}</td><td class="n">${fmt(bal)}</td></tr>`);
  }
  $('#resBig').textContent = eur(bal);
  $('#rows').innerHTML = [['Внесени общо', eur(paid)], [f.tax.checked ? 'Лихви (след данък)' : 'Лихви', eur(interest)],
    ...(f.tax.checked ? [['Удържан данък', eur(interest / 0.92 * 0.08)]] : []), ['Натрупана сума', eur(bal), 'total']]
    .map(([l, v, c]) => `<tr class="${c || ''}"><td>${l}</td><td class="n">${v}</td></tr>`).join('');
  $('#plan').innerHTML = rows.join('');
}
bindForm(f, calc);
