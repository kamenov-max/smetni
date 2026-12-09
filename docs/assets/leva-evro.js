const f = $('#f');
const initial = new URLSearchParams(location.search);
let last = initial.has('eur') && !initial.has('bgn') ? 'eur' : 'bgn';
f.bgn.addEventListener('input', () => { last = 'bgn'; });
f.eur.addEventListener('input', () => { last = 'eur'; });
function calc() {
  if (last === 'bgn') {
    const v = parseNum(f.bgn.value);
    f.eur.value = Number.isFinite(v) ? fmt(round2(v / BGN_PER_EUR)).replace(/\s/g, '') : '';
    $('#resBig').textContent = Number.isFinite(v) ? eur(round2(v / BGN_PER_EUR)) : '–';
    $('#resSub').textContent = Number.isFinite(v) ? `${fmt(v)} лв. = ${eur(round2(v / BGN_PER_EUR))}` : '';
  } else {
    const v = parseNum(f.eur.value);
    f.bgn.value = Number.isFinite(v) ? fmt(round2(v * BGN_PER_EUR)).replace(/\s/g, '') : '';
    $('#resBig').textContent = Number.isFinite(v) ? fmt(round2(v * BGN_PER_EUR)) + ' лв.' : '–';
    $('#resSub').textContent = Number.isFinite(v) ? `${eur(v)} = ${fmt(round2(v * BGN_PER_EUR))} лв.` : '';
  }
}
const amounts = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000];
$('#t1').innerHTML = amounts.map((a) => `<tr><td>${fmt(a, 0)} лв.</td><td class="n">${eur(round2(a / BGN_PER_EUR))}</td></tr>`).join('');
$('#t2').innerHTML = amounts.map((a) => `<tr><td>${fmt(a, 0)} €</td><td class="n">${fmt(round2(a * BGN_PER_EUR))} лв.</td></tr>`).join('');
bindForm(f, calc);
