const f = $('#f'), g = $('#g');
function calc() {
  const km = parseNum(f.km.value) * (f.round.value === '1' ? 2 : 1), cons = parseNum(f.cons.value), price = parseNum(f.price.value);
  const people = Math.max(1, Math.round(parseNum(f.people.value) || 1));
  if (!(km > 0 && cons > 0 && price >= 0)) { $('#resBig').textContent = '–'; $('#rows').innerHTML = ''; return; }
  const liters = km * cons / 100, cost = liters * price;
  $('#resBig').textContent = eur(cost);
  $('#rows').innerHTML = [['Разстояние', `${num(km, 1)} км`], ['Гориво', `${fmt(liters)} л`], ['Цена на км', eur(cost / km)],
    ...(people > 1 ? [[`На човек (${people})`, eur(cost / people)]] : [])]
    .map(([l, v]) => `<tr><td>${l}</td><td class="n">${v}</td></tr>`).join('');
}
function calc2() {
  const km = parseNum(g.km.value), l = parseNum(g.l.value);
  if (!(km > 0 && l > 0)) { $('#res2').textContent = '–'; $('#res2sub').textContent = ''; return; }
  $('#res2').textContent = `${fmt(l / km * 100)} л/100 км`;
  $('#res2sub').textContent = `${fmt(km / l)} км с един литър`;
}
bindForm(f, calc);
live(g, calc2);
