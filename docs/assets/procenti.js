const calcs = {
  p1: (a, b) => `${num(a)}% от ${num(b)} = <b>${num(b * a / 100, 4)}</b>`,
  p2: (a, b) => b === 0 ? 'Не може да се дели на 0' : `${num(a)} е <b>${num(a / b * 100, 4)}%</b> от ${num(b)}`,
  p3: (a, b) => {
    if (a === 0) return 'Началната стойност не може да е 0';
    const ch = (b - a) / Math.abs(a) * 100;
    return ch === 0 ? 'Няма промяна' : `${ch > 0 ? 'Увеличение' : 'Намаление'} с <b>${num(Math.abs(ch), 4)}%</b> (разлика ${num(b - a, 4)})`;
  },
  p4: (a, b) => `Нова цена: <b>${num(a * (1 - b / 100))}</b> · спестявате ${num(a * b / 100)}`,
  p5: (a, b) => `Резултат: <b>${num(a * (1 + b / 100))}</b> (+${num(a * b / 100)})`,
  p6: (a, b) => b >= 100 ? 'Отстъпката трябва да е под 100%' : `Цена преди отстъпката: <b>${num(a / (1 - b / 100))}</b> · спестихте ${num(a / (1 - b / 100) - a)}`,
};
for (const [id, fn] of Object.entries(calcs)) {
  const f = document.getElementById(id);
  live(f, () => {
    const a = parseNum(f.a.value), b = parseNum(f.b.value);
    $('.answer', f).innerHTML = Number.isFinite(a) && Number.isFinite(b) ? fn(a, b) : 'Въведете числа';
  });
}
