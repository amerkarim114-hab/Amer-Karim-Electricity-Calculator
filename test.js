const E = require('./lib.js');
const a = require('assert');
const close = (x, y, e) => a.ok(Math.abs(x - y) < (e || 1e-9), x + ' != ' + y);

// Coulomb: two 1 microcoulomb charges one metre apart
let r = E.coulomb(1e-6, 1e-6, 1);
close(r.F, 8.9875517923e-3);
a.strictEqual(r.attract, false);
r = E.coulomb(1e-6, -1e-6, 1);
a.strictEqual(r.attract, true);
close(r.magnitude, 8.9875517923e-3);

// field and potential of a point charge
close(E.fieldOf(1e-6, 1), 8.9875517923e3);
close(E.potentialOf(1e-6, 1), 8.9875517923e3);
// potential falls as 1/r, field as 1/r^2
close(E.potentialOf(1e-6, 2) * 2, E.potentialOf(1e-6, 1));
close(E.fieldOf(1e-6, 2) * 4, E.fieldOf(1e-6, 1));

// two equal charges: the field at the midpoint cancels, the potential doubles
const pair = [{ q: 1e-6, x: -0.5, y: 0 }, { q: 1e-6, x: 0.5, y: 0 }];
let f = E.fieldAt(pair, 0, 0);
close(f.magnitude, 0, 1e-9);
close(f.potential, 2 * E.potentialOf(1e-6, 0.5));
// opposite charges: field points from + to -
const dip = [{ q: 1e-6, x: -0.5, y: 0 }, { q: -1e-6, x: 0.5, y: 0 }];
f = E.fieldAt(dip, 0, 0);
a.ok(f.ex > 0);
close(f.potential, 0, 1e-12);
// single charge on the x axis points away from a positive charge
f = E.fieldAt([{ q: 1e-6, x: 0, y: 0 }], 1, 0);
a.ok(f.ex > 0); close(f.ey, 0);

// capacitors
close(E.capacitance(2e-6, 10), 2e-7);
close(E.capacitorEnergy(2e-6, 10), 1e-4);
close(E.chargeFromEnergy(2e-6, 10), 2e-5);
close(E.series([2e-6, 2e-6]), 1e-6);
close(E.parallel([2e-6, 2e-6]), 4e-6);
close(E.series([1e-6, 2e-6, 4e-6]), 1 / (1 + 0.5 + 0.25) * 1e-6);

// validation
a.throws(() => E.coulomb(1, 1, 0));
a.throws(() => E.fieldOf(1, 0));
a.throws(() => E.fieldAt([], 0, 0));
a.throws(() => E.fieldAt([{ q: 1, x: 0, y: 0 }], 0, 0));
a.throws(() => E.series([0]));
a.throws(() => E.capacitance(1, 0));

// random: series is smaller than every part, parallel is the sum, energy identities hold
let seed = 55;
const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
for (let i = 0; i < 500; i++) {
  const c1 = 1e-7 + rnd() * 1e-5, c2 = 1e-7 + rnd() * 1e-5;
  const s = E.series([c1, c2]), p = E.parallel([c1, c2]);
  a.ok(s < Math.min(c1, c2) + 1e-15);
  close(p, c1 + c2, 1e-18);
  close(1 / s, 1 / c1 + 1 / c2, 1e-9);
  const V = 1 + rnd() * 100;
  close(E.capacitorEnergy(c1, V), 0.5 * c1 * V * V, 1e-18);
  close(E.capacitorEnergy(c1, V), 0.5 * E.chargeFromEnergy(c1, V) * V, 1e-18);
  // superposition: adding a mirrored charge doubles the potential and cancels the sideways field
  const q = (rnd() - 0.5) * 1e-5, d = 0.1 + rnd();
  const two = E.fieldAt([{ q: q, x: -d, y: 0 }, { q: q, x: d, y: 0 }], 0, 0);
  close(two.ex, 0, 1e-9);
  close(two.potential, 2 * E.potentialOf(q, d), 1e-9);
}
console.log('electricity tests passed (500 random capacitor and field cases)');
