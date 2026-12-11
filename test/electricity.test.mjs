import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const E = require("../lib.js");
const close = (got, want, tol, label) =>
  assert.ok(Math.abs(got - want) <= tol, `${label}: got ${got}, expected ${want}`);
const rel = (got, want, tol, label) =>
  assert.ok(Math.abs(got - want) <= tol * Math.abs(want), `${label}: got ${got}, expected ${want}`);

test("the Coulomb constant", () => {
  close(E.K, 8.9875517923e9, 1e-3, "k in SI");
});

test("Coulomb's law: magnitude and whether it attracts", () => {
  const same = E.coulomb(1e-6, 1e-6, 0.1);
  rel(same.magnitude, (8.9875517923e9 * 1e-12) / 0.01, 1e-12, "two microcoulombs 10 cm apart");
  assert.equal(same.attract, false, "like charges repel");
  const opposite = E.coulomb(1e-6, -1e-6, 0.1);
  assert.equal(opposite.attract, true, "unlike charges attract");
  rel(opposite.F, -same.F, 1e-12, "the signed force flips");
  rel(E.coulomb(2e-6, 3e-6, 0.2).magnitude, E.coulomb(1e-6, 3e-6, 0.2).magnitude * 2, 1e-12, "doubling one charge doubles the force");
  rel(E.coulomb(1e-6, 1e-6, 0.2).magnitude, E.coulomb(1e-6, 1e-6, 0.1).magnitude / 4, 1e-12, "doubling the distance quarters the force");
});

test("field and potential of a point charge", () => {
  rel(E.fieldOf(1e-6, 0.5), (8.9875517923e9 * 1e-6) / 0.25, 1e-12, "E = kq/r^2");
  rel(E.potentialOf(1e-6, 0.5), (8.9875517923e9 * 1e-6) / 0.5, 1e-12, "V = kq/r");
  rel(E.fieldOf(-1e-6, 0.5), -E.fieldOf(1e-6, 0.5), 1e-12, "a negative charge reverses the field");
  rel(E.fieldOf(1e-6, 1), E.fieldOf(1e-6, 0.5) / 4, 1e-12, "field falls as the square");
  rel(E.potentialOf(1e-6, 1), E.potentialOf(1e-6, 0.5) / 2, 1e-12, "potential falls linearly");
});

test("field at a point from several charges", () => {
  const one = E.fieldAt([{ q: 1e-6, x: 0, y: 0 }], 0.5, 0);
  rel(one.ex, E.fieldOf(1e-6, 0.5), 1e-12, "single charge along x");
  close(one.ey, 0, 1e-12, "no y component");
  rel(one.potential, E.potentialOf(1e-6, 0.5), 1e-12, "potential adds");

  const pair = E.fieldAt([{ q: 1e-6, x: -0.5, y: 0 }, { q: -1e-6, x: 0.5, y: 0 }], 0, 0);
  rel(pair.ex, 2 * E.fieldOf(1e-6, 0.5), 1e-12, "two charges push the same way at the midpoint");
  close(pair.ey, 0, 1e-12, "symmetry cancels the y part");
  close(pair.potential, 0, 1e-12, "opposite charges cancel the potential at the midpoint");

  const quad = E.fieldAt([{ q: 1e-6, x: 0, y: 0.5 }, { q: 1e-6, x: 0, y: -0.5 }], 0, 0);
  close(quad.ex, 0, 1e-12, "x cancels");
  close(quad.ey, 0, 1e-12, "y cancels too");
  close(quad.magnitude, 0, 1e-12, "no field at the centre of two equal charges");
});

test("capacitance, energy and charge", () => {
  rel(E.capacitance(1e-4, 10), 1e-5, 1e-12, "C = Q/V");
  rel(E.capacitorEnergy(1e-5, 10), 0.5 * 1e-5 * 100, 1e-12, "half C V squared");
  rel(E.chargeFromEnergy(1e-5, 10), 1e-4, 1e-12, "Q = C V");
});

test("capacitors in series and parallel", () => {
  rel(E.series([2e-6, 2e-6]), 1e-6, 1e-12, "two equal in series halve");
  rel(E.parallel([2e-6, 2e-6]), 4e-6, 1e-12, "two equal in parallel double");
  rel(E.series([1e-6, 2e-6, 3e-6]), 1 / (1e6 + 5e5 + 1 / 3 * 1e6) , 1e-9, "three in series");
  assert.throws(() => E.series([]), /سعة واحدة/);
  assert.throws(() => E.parallel([0]), /أكبر من صفر/);
});

test("refusals", () => {
  assert.throws(() => E.coulomb(1e-6, 1e-6, 0), /لا تساوي صفر/);
  assert.throws(() => E.coulomb(1e-6, 1e-6, -1), /موجبة/);
  assert.throws(() => E.coulomb(NaN, 1e-6, 1), /مش رقم/);
  assert.throws(() => E.fieldOf(1e-6, 0), /لا تساوي صفر/);
  assert.throws(() => E.capacitance(1e-4, 0), /لا تساوي صفر/);
  assert.throws(() => E.fieldAt([], 0, 0), /شحنة واحدة/);
  assert.throws(() => E.fieldAt([{ q: 1e-6, x: 0, y: 0 }], 0, 0), /على شحنة نفسها/);
});

test("superposition is linear over 200 seeded configurations", () => {
  let seed = 4242;
  const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  for (let i = 0; i < 200; i += 1) {
    const charges = Array.from({ length: 2 + Math.floor(rnd() * 3) }, () => ({
      q: (rnd() - 0.5) * 2e-6,
      x: Math.round((rnd() * 2 - 1) * 100) / 100,
      y: Math.round((rnd() * 2 - 1) * 100) / 100,
    }));
    const px = Math.round((rnd() * 2 - 1) * 100) / 100 + 0.01;
    const py = Math.round((rnd() * 2 - 1) * 100) / 100 + 0.01;
    let ex = 0, ey = 0, V = 0;
    for (const c of charges) {
      const dx = px - c.x, dy = py - c.y;
      const d = Math.hypot(dx, dy);
      if (d === 0) { ex = NaN; break; }
      ex += E.K * c.q * dx / (d * d * d);
      ey += E.K * c.q * dy / (d * d * d);
      V += E.K * c.q / d;
    }
    if (Number.isNaN(ex)) continue;
    const out = E.fieldAt(charges, px, py);
    rel(out.ex, ex, 1e-9, "x component");
    rel(out.ey, ey, 1e-9, "y component");
    rel(out.potential, V, 1e-9, "potential");
    rel(out.magnitude, Math.hypot(ex, ey), 1e-9, "magnitude");
  }
});
