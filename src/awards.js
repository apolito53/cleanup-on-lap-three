// Score directly from authoritative per-cart counters. The short rolling event
// log is deliberately not used here, so packet cadence cannot change a winner.
const money = (n) => '$' + n.toLocaleString('en-US');
const plural = (n, one, many) => n + ' ' + (n === 1 ? one : many);

export function awards(g) {
  const humans = g.rs.filter((r) => !r.bot);
  // In solo, compete with the store staff. In a party, let friends take the prizes.
  const racers = humans.length >= 2 ? humans : g.rs;
  const out = [];
  function prize(title, key, format, detail, lowest = false) {
    const eligible = racers.filter((r) => (lowest ? !!r.done : r[key] > 0));
    if (!eligible.length) return;
    const best = (lowest ? Math.min : Math.max)(...eligible.map((r) => r[key]));
    const ties = eligible.filter((r) => r[key] === best);
    // One name per card. Break a tie in favour of a human, then a fresh face,
    // then finishing position. The result is stable across all clients.
    const seen = (p) => Number(out.some((a) => a.id === p.id));
    ties.sort(
      (a, b) =>
        Number(a.bot) - Number(b.bot) ||
        seen(a) - seen(b) ||
        (a.place || Infinity) - (b.place || Infinity) ||
        a.id - b.id,
    );
    const id = ties[0].id;
    out.push({
      title,
      id,
      value: format(best) + (ties.length > 1 ? ' · tie' : ''),
      detail: detail(best),
    });
  }
  prize(
    'Employee of the Month',
    'damage',
    money,
    (n) => (n ? 'Least likely to bankrupt the store.' : 'Even the eggs made it home.'),
    true,
  );
  prize(
    'Public Menace',
    'collisions',
    (n) => plural(n, 'collision', 'collisions'),
    () => 'Uses other shoppers as brakes.',
  );
  prize(
    'Petty Theft',
    'steals',
    (n) => plural(n, 'theft', 'thefts'),
    () => 'Skipped the self-checkout.',
  );
  prize(
    'Hostile Work Environment',
    'geese',
    (n) => plural(n, 'goose', 'geese'),
    (n) => (n === 1 ? 'One goose. Three HR meetings.' : 'HR is hiding in the freezer.'),
  );
  prize(
    'Unsupervised Minor',
    'airtime',
    (n) => n.toFixed(2) + ' s',
    () => 'Please return your cart to Earth.',
  );
  prize('Financial Liability', 'damage', money, (n) =>
    n >= 1000 ? 'There goes the holiday bonus.' : 'Cleanup is coming out of your pay.',
  );
  // A lone finisher can win the cleanest finish AND cost the store the most.
  const employee = out.find((a) => a.title === 'Employee of the Month');
  const liability = out.find((a) => a.title === 'Financial Liability');
  if (employee && liability && employee.id === liability.id) {
    employee.detail = racers.filter((r) => r.done).length === 1
      ? 'Only one of you made it to checkout.'
      : 'Management made a decision.';
    liability.detail = 'HR would like the trophy back.';
  }
  return out;
}
