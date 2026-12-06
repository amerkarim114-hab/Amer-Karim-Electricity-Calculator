// Amer Karim Electricity Calculator - Coulomb, field, potential, capacitors (no DOM, SI)
(function (root) {
  'use strict';
  var K = 8.9875517923e9;   // coulomb constant N m2 / C2

  function real(v, name) {
    var n = Number(v);
    if (!isFinite(n)) throw new Error('القيمة ' + name + ' مش رقم');
    return n;
  }
  function nonzero(v, name) {
    var n = real(v, name);
    if (n === 0) throw new Error('القيمة ' + name + ' لا تساوي صفر');
    return n;
  }

  function coulomb(q1, q2, r) {
    q1 = real(q1, 'q1'); q2 = real(q2, 'q2'); r = nonzero(r, 'r');
    if (r < 0) throw new Error('المسافة لازم تكون موجبة');
    var F = K * q1 * q2 / (r * r);
    return { F: F, magnitude: Math.abs(F), attract: q1 * q2 < 0, k: K };
  }

  function fieldOf(q, r) {
    q = real(q, 'q'); r = nonzero(r, 'r');
    return K * q / (r * r);
  }

  function potentialOf(q, r) {
    q = real(q, 'q'); r = nonzero(r, 'r');
    return K * q / r;
  }

  // Field and potential at a point from several charges: [{q, x, y}, ...]
  function fieldAt(charges, px, py) {
    if (!Array.isArray(charges) || !charges.length) throw new Error('محتاج شحنة واحدة على الأقل');
    px = real(px, 'x'); py = real(py, 'y');
    var ex = 0, ey = 0, V = 0;
    for (var i = 0; i < charges.length; i++) {
      var c = charges[i];
      var dx = px - real(c.x, 'x'), dy = py - real(c.y, 'y');
      var d2 = dx * dx + dy * dy;
      if (d2 === 0) throw new Error('النقطة على شحنة نفسها');
      var d = Math.sqrt(d2);
      var q = real(c.q, 'q');
      ex += K * q * dx / (d2 * d);
      ey += K * q * dy / (d2 * d);
      V += K * q / d;
    }
    return { ex: ex, ey: ey, magnitude: Math.hypot(ex, ey), potential: V };
  }

  function capacitance(q, v) {
    q = real(q, 'Q'); v = nonzero(v, 'V');
    return q / v;
  }

  function capacitorEnergy(c, v) {
    c = real(c, 'C'); v = real(v, 'V');
    return 0.5 * c * v * v;
  }

  function chargeFromEnergy(c, v) {
    c = real(c, 'C'); v = real(v, 'V');
    return c * v;
  }

  function series(list) {
    if (!list || !list.length) throw new Error('محتاج سعة واحدة على الأقل');
    var inv = 0;
    for (var i = 0; i < list.length; i++) {
      var c = real(list[i], 'C');
      if (c <= 0) throw new Error('السعة لازم تكون أكبر من صفر');
      inv += 1 / c;
    }
    return 1 / inv;
  }

  function parallel(list) {
    if (!list || !list.length) throw new Error('محتاج سعة واحدة على الأقل');
    var sum = 0;
    for (var i = 0; i < list.length; i++) {
      var c = real(list[i], 'C');
      if (c <= 0) throw new Error('السعة لازم تكون أكبر من صفر');
      sum += c;
    }
    return sum;
  }

  var api = {
    K: K, coulomb: coulomb, fieldOf: fieldOf, potentialOf: potentialOf, fieldAt: fieldAt,
    capacitance: capacitance, capacitorEnergy: capacitorEnergy, chargeFromEnergy: chargeFromEnergy,
    series: series, parallel: parallel
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.ElecCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
