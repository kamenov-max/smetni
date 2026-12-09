const f = $('#f');
const CATS = [[18.5, 'Поднормено тегло', '#3b82c4'], [25, 'Нормално тегло', '#1f8a4c'], [30, 'Наднормено тегло', '#c98a12'],
  [35, 'Затлъстяване I степен', '#d0612b'], [40, 'Затлъстяване II степен', '#c23b2b'], [Infinity, 'Затлъстяване III степен', '#9b1c1c']];
function calc() {
  const w = parseNum(f.w.value), hcm = parseNum(f.h.value);
  if (!(w > 20 && w < 400 && hcm > 100 && hcm < 250)) { $('#resBig').textContent = '–'; $('#cat').textContent = 'Въведете тегло и ръст'; $('#ideal').textContent = ''; return; }
  const h = hcm / 100, bmi = w / (h * h);
  const [, name, color] = CATS.find(([max]) => bmi < max);
  $('#resBig').textContent = fmt(bmi, 1);
  $('#cat').textContent = name;
  $('#cat').style.color = color;
  $('#marker').style.left = `${Math.min(100, Math.max(0, (bmi - 15) / 25 * 100))}%`;
  const lo = 18.5 * h * h, hi = 24.9 * h * h;
  let txt = `Нормално тегло за ръст ${num(hcm, 0)} см: от ${fmt(lo, 1)} до ${fmt(hi, 1)} кг.`;
  if (w > hi) txt += ` До горната граница: −${fmt(w - hi, 1)} кг.`;
  if (w < lo) txt += ` До долната граница: +${fmt(lo - w, 1)} кг.`;
  $('#ideal').textContent = txt;
}
bindForm(f, calc);
