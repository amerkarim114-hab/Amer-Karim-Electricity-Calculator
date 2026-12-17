<!-- ak-author -->
<p align="center">
  <a href="https://eng-amer-karim.vercel.app"><img src="author.png" width="88" height="88" alt="Eng. Amer Karim"></a><br>
  <a href="https://eng-amer-karim.vercel.app"><b>Eng. Amer Karim</b> — Senior 2027 · One Day or One Day</a>
</p>

---

# Amer Karim Electricity Calculator

Electrostatics and capacitors for secondary-school physics: Coulomb's law, the field and potential of a point charge, and capacitors in series and parallel.

## What it does

- **Coulomb's law:** the force between two charges in microcoulombs at a given distance, with the magnitude and whether it is attraction or repulsion.
- **Field and potential of a point charge:** `E = kq/r²` in N/C, `V = kq/r` in volts, and the direction.
- **Capacitors:** the equivalent capacitance of two capacitors in series and in parallel, the charge at a given voltage, and the stored energy `0.5 C V²`. The library also sums the field and potential of any number of point charges.

## Files

| File | Purpose |
|---|---|
| `index.html` | the page (Arabic, right to left) |
| `lib.js` | the physics: Coulomb, field, potential, superposition, capacitors |
| `test.js` | Node tests: known values plus 500 random cases |

## Tests

```
node test.js
```

Checks the force between two microcoulomb charges, attraction against repulsion, the inverse-square and inverse laws, the field cancelling at the midpoint of two equal charges while the potential doubles, a dipole, capacitors in series and parallel, the energy identities, and the validation errors. Then 500 random cases check that series capacitance is below the smallest part, parallel is the sum, the energy identities hold, and superposition behaves.

## Live

https://amerkarim114-hab.github.io/Amer-Karim-Electricity-Calculator/

## Author

Amer Karim. Unofficial student tool.
