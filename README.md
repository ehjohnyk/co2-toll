# CO₂ Toll · offline demo

Vyžaduje Node.js 22 alebo novší, bez inštalácie závislostí.

```bash
node --test tests/*.test.mjs
node services/api-gw/index.js
```

Otvor http://127.0.0.1:3000. Formulár aj POST `/api/calc` sú na tom istom
lokálnom serveri. Vstup je JSON s 2 až 64 bodmi vo formáte
`[zemepisná dĺžka, zemepisná šírka]`. Poradie bodov sa zachová.

Výsledok je iba súčet veľkých kružníc medzi bodmi. Nevyhľadáva cestnú
trasu, neurčuje vzdialenosť podľa krajiny, nepočíta mýto a nevolá externý
router ani databázu. Neodosielaj VIN ani produkčné dáta. Server zostáva
dostupný iba na loopback; **produkčná aktivácia nie je schválená**.
