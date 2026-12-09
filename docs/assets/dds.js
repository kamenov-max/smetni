const f = $('#f');
function calc() {
  const custom = f.rate.value === 'custom';
  $('#customWrap').hidden = !custom;
  const rate = custom ? parseNum(f.custom.value) : parseNum(f.rate.value);
  const add = f.mode.value === 'add';
  $('#amountLabel').textContent = add ? 'Сума без ДДС (€)' : 'Сума с ДДС (€)';
  const a = parseNum(f.amount.value);
  if (!Number.isFinite(a) || !(rate >= 0)) { $('#resBig').textContent = '–'; $('#rows').innerHTML = ''; return; }
  const net = add ? a : round2(a / (1 + rate / 100));
  const gross = add ? round2(a * (1 + rate / 100)) : a;
  const vat = round2(gross - net);
  $('#resLabel').textContent = add ? 'Сума с ДДС' : 'Сума без ДДС';
  $('#resBig').textContent = eur(add ? gross : net);
  $('#rows').innerHTML = [['Сума без ДДС', net], [`ДДС (${fmt(rate, rate % 1 ? 2 : 0)}%)`, vat], ['Сума с ДДС', gross, 'total']]
    .map(([l, v, c]) => `<tr class="${c || ''}"><td>${l}</td><td class="n">${eur(v)}</td></tr>`).join('');
}
bindForm(f, calc);
