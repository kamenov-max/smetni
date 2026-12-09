const f = $('#f');
const WORDS = [[5.5, 'Отличен', 6], [4.5, 'Много добър', 5], [3.5, 'Добър', 4], [3, 'Среден', 3], [0, 'Слаб', 2]];
const list = () => f.grades.value.split(/[\s;]+|,(?=\s)|,(?!\d)/).map(parseNum).filter((n) => Number.isFinite(n));
function calc() {
  const g = list();
  const bad = g.filter((n) => n < 2 || n > 6);
  if (!g.length || bad.length) { $('#resBig').textContent = '–'; $('#word').textContent = bad.length ? 'Оценките трябва да са между 2 и 6' : 'Въведете оценки'; $('#rows').innerHTML = ''; return; }
  const avg = Math.round(g.reduce((a, b) => a + b, 0) / g.length * 100) / 100;
  const [, word, mark] = WORDS.find(([min]) => avg >= min);
  $('#resBig').textContent = fmt(avg);
  $('#word').textContent = `${word} (${mark})`;
  const counts = [6, 5, 4, 3, 2].map((m) => [m, g.filter((n) => Math.round(n) === m).length]).filter(([, c]) => c);
  $('#rows').innerHTML = [['Брой оценки', g.length], ['Сбор', num(g.reduce((a, b) => a + b, 0))],
    ...counts.map(([m, c]) => [`Оценки ${m}`, c])].map(([l, v]) => `<tr><td>${l}</td><td class="n">${v}</td></tr>`).join('');
}
$$('[data-g]').forEach((b) => b.addEventListener('click', () => { f.grades.value = (f.grades.value.trim() + ' ' + b.dataset.g).trim(); f.dispatchEvent(new Event('input')); }));
$('#undo').addEventListener('click', () => { f.grades.value = f.grades.value.trim().split(/\s+/).slice(0, -1).join(' '); f.dispatchEvent(new Event('input')); });
bindForm(f, calc);
