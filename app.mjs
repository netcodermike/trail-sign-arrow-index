import { readFileSync } from 'node:fs'

const compass = new Set(['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']);

function label(value, field) {
  if (typeof value !== 'string' || !value.trim()) throw new Error(field + ' must be nonempty text.');
  return value.trim();
}

function arrow(value) {
  const direction = label(value, 'Direction').toUpperCase();
  if (!compass.has(direction)) throw new Error('Unknown compass direction: ' + direction);
  return direction;
}

function analyze(data) {
  if (!Array.isArray(data?.junctions) || !data.junctions.length || !Array.isArray(data.signs)) {
    throw new Error('Provide at least one junction and a signs array.');
  }
  const junctions = new Map();
  const planned = [];
  for (const junction of data.junctions) {
    const id = label(junction?.id, 'Junction');
    if (junctions.has(id)) throw new Error('Repeated junction: ' + id);
    if (!Array.isArray(junction.routes)) throw new Error(id + ' needs a routes array.');
    const routes = new Map();
    for (const route of junction.routes) {
      const destination = label(route?.destination, 'Destination');
      if (routes.has(destination)) throw new Error('Repeated route: ' + id + ' → ' + destination);
      const item = { junction: id, destination, expected: arrow(route.direction) };
      routes.set(destination, item);
      planned.push(item);
    }
    junctions.set(id, routes);
  }

  const seen = new Map();
  const marked = new Set();
  const wrongArrows = [];
  const unplanned = [];
  const duplicates = [];
  for (const [index, sign] of data.signs.entries()) {
    const row = index + 1;
    const junction = label(sign?.junction, 'Sign junction');
    const destination = label(sign.destination, 'Sign destination');
    const direction = arrow(sign.direction);
    const key = JSON.stringify([junction, destination, direction]);
    if (seen.has(key)) {
      duplicates.push({ first_row: seen.get(key), duplicate_row: row, junction, destination, direction });
      continue;
    }
    seen.set(key, row);
    const routes = junctions.get(junction);
    const route = routes?.get(destination);
    if (!route) {
      unplanned.push({ row, junction, destination, direction, reason: routes ? 'unplanned route' : 'unknown junction' });
    } else if (direction === route.expected) {
      marked.add(route);
    } else {
      wrongArrows.push({ row, junction, destination, actual: direction, expected: route.expected });
    }
  }

  return {
    junctions_to_revisit: [...new Set([
      ...planned.filter(route => !marked.has(route)), ...wrongArrows, ...unplanned, ...duplicates,
    ].map(row => row.junction))].sort(),
    planned_routes: planned.length,
    correctly_marked_routes: marked.size,
    missing_or_incorrect: planned.filter(route => !marked.has(route)),
    wrong_arrows: wrongArrows,
    unplanned_signs: unplanned,
    duplicates,
  };
}

try {
  if (process.argv.length !== 3) throw new Error('Usage: node app.mjs input.json')
  console.log(JSON.stringify(analyze(JSON.parse(readFileSync(process.argv[2], 'utf8').replace(/^\uFEFF/, '')))))
} catch (error) {
  console.error(error.message)
  process.exitCode = 2
}
