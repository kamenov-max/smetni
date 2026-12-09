const f = $('#f');
function calc() {
  const A = parseNum(f.amount.value), rate = parseNum(f.rate.value), n = Math.round(parseNum(f.months.value));
  const feePct = parseNum(f.feePct.value) || 0, feeM = parseNum(f.feeMonthly.value) || 0;
  if (!(A > 0) || !(rate >= 0) || !(n > 0 && n <= 600)) { $('#resBig').textContent = '–'; $('#summary').innerHTML = ''; $('#plan').innerHTML = ''; return; }
  const r = rate / 100 / 12;
  const annuity = f.type.value === 'annuity';
  const pay = annuity ? (r === 0 ? A / n : A * r / (1 - Math.pow(1 + r, -n))) : 0;
  let bal = A, totalInt = 0, first = 0, last = 0;
  const rows = [];
  for (let i = 1; i <= n; i++) {
    const interest = bal * r;
    let principal = annuity ? pay - interest : A / n;
    if (i === n) principal = bal;
    const p = principal + interest + feeM;
    bal = Math.max(0, bal - principal);
    totalInt += interest;
    if (i === 1) first = p;
    last = p;
    rows.push(`<tr><td>${i}</td><td class="n">${fmt(p)}</td><td class="n">${fmt(principal)}</td><td class="n">${fmt(interest)}</td><td class="n">${fmt(bal)}</td></tr>`);
  }
  const fees = A * feePct / 100 + feeM * n;
  $('#resLabel').textContent = annuity ? 'Месечна вноска' : 'Първа вноска';
  $('#resBig').textContent = eur(first);
  const sum = [
    ['Сума на кредита', A],
    ['Обща лихва', totalInt],
    ['Такси', fees],
    ['Общо за връщане', A + totalInt + fees, 'total'],
  ];
  if (!annuity) sum.splice(1, 0, ['Последна вноска', last]);
  $('#summary').innerHTML = sum.map(([l, v, c]) => `<tr class="${c || ''}"><td>${l}</td><td class="n">${eur(v)}</td></tr>`).join('');
  $('#plan').innerHTML = rows.join('');
}
bindForm(f, calc);
