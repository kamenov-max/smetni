const PRESETS = {
  2026: { maxIns: 2300, minWage: 620, tax: 10, empSoc: 10.58, empHealth: 3.2, erTotal: 19.02 },
  2027: { maxIns: 2400, minWage: 660, tax: 10, empSoc: 10.58, empHealth: 3.2, erTotal: 19.02 },
};
const f = $('#f');
const P = ['maxIns', 'tax', 'empSoc', 'empHealth', 'erTotal'];

function fillPreset(force) {
  const p = PRESETS[f.year.value];
  for (const k of P) if (force || f[k].value === '') f[k].value = String(p[k]).replace('.', ',');
}

function fromGross(g, p) {
  const ins = Math.min(g, p.maxIns);
  const soc = round2(ins * p.empSoc / 100);
  const health = round2(ins * p.empHealth / 100);
  const taxBase = round2(g - soc - health);
  const tax = round2(Math.max(0, taxBase) * p.tax / 100);
  const net = round2(g - soc - health - tax);
  const employer = round2(ins * p.erTotal / 100);
  return { gross: g, ins, soc, health, taxBase, tax, net, employer, cost: round2(g + employer) };
}
function fromNet(target, p) {
  let lo = target, hi = target * 3 + 100;
  for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; if (fromGross(mid, p).net < target) lo = mid; else hi = mid; }
  let g = Math.floor(hi * 100) / 100;
  while (fromGross(g, p).net < target) g = round2(g + 0.01);
  // Several gross amounts give the same net after rounding; prefer a round one (620 rather than 619,99).
  const net = fromGross(g, p).net;
  for (const c of [Math.ceil(g), Math.ceil(g * 10) / 10]) if (fromGross(c, p).net === net) return fromGross(c, p);
  return fromGross(g, p);
}

function calc() {
  fillPreset(false);
  const isNet = f.mode.value === 'net';
  $('#amountLabel').textContent = isNet ? 'Нетна заплата (€)' : 'Брутна заплата (€)';
  const p = { ...PRESETS[f.year.value] };
  for (const k of P) { const v = parseNum(f[k].value); if (Number.isFinite(v)) p[k] = v; }
  const a = parseNum(f.amount.value);
  const warn = $('#warn');
  if (!(a > 0)) { $('#resBig').textContent = '–'; $('#breakdown').innerHTML = ''; warn.hidden = true; return; }
  const r = isNet ? fromNet(a, p) : fromGross(a, p);
  $('#resLabel').textContent = isNet ? 'Брутна заплата' : 'Нетна заплата';
  $('#resBig').textContent = eur(isNet ? r.gross : r.net);
  $('#resSub').textContent = `≈ ${fmt((isNet ? r.gross : r.net) * BGN_PER_EUR)} лв.`;
  const rows = [
    ['Брутна заплата', r.gross],
    [`Осигуровки служител (${fmt(p.empSoc)}%)`, -r.soc],
    [`Здравна вноска (${fmt(p.empHealth)}%)`, -r.health],
    [`Данък общ доход (${fmt(p.tax, 0)}%)`, -r.tax],
    ['Нетна заплата', r.net, 'total'],
    ['Осигуровки за сметка на работодателя', r.employer],
    ['Общ разход за работодателя', r.cost, 'total'],
  ];
  $('#breakdown').innerHTML = rows.map(([l, v, c]) => `<tr class="${c || ''}"><td>${l}</td><td class="n">${eur(v)}</td></tr>`).join('');
  const notes = [];
  if (r.gross > p.maxIns) notes.push(`Заплатата е над максималния осигурителен доход (${eur(p.maxIns)}), затова осигуровките се изчисляват само до него.`);
  if (r.gross < p.minWage) notes.push(`Сумата е под минималната работна заплата за ${f.year.value} г. (${eur(p.minWage)}) при пълен работен ден.`);
  warn.hidden = !notes.length;
  warn.textContent = notes.join(' ');
}

f.year.addEventListener('change', () => fillPreset(true));
$('#reset').addEventListener('click', () => { fillPreset(true); calc(); });
bindForm(f, calc);
