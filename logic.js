// The road is 400 wide with four lanes. y counts metres-ish up the road from the auto.
export const W = 400, LANE = 100, CAR = { w: 46, h: 74 }, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const KINDS = { car: { w: 50, h: 88, v: 130, hurt: 24 }, bus: { w: 66, h: 170, v: 90, hurt: 32 }, cow: { w: 66, h: 40, v: 0, hurt: 28 }, bike: { w: 26, h: 60, v: 170, hurt: 18 }, hole: { w: 58, h: 38, v: 0, hurt: 9 }, cart: { w: 58, h: 80, v: 30, hurt: 22 } };
export const RIDERS = [['Exam student', 'The gate closes at nine!'], ['Office uncle', 'My boss notices everything.'], ['Bride', 'They cannot start without me. Can they?'], ['Grandmother', 'Slowly, beta. But hurry.'], ['Film extra', 'I have one line today. One!'], ['Tourist', 'Is the cow allowed here?'], ['Cricketer', 'I am batting next!'], ['Ice cream seller', 'It is melting. It is all melting.']];
export const newGame = (rand = Math.random) => { const s = { rand, x: 250, v: 0, went: 0, things: [], nextRow: 700, patience: 100, money: 0, trips: 0, safe: 0, end: false, events: [], close: 0, time: 0 }; board(s); return s; };
function board(s) { s.rider = Math.floor(s.rand() * RIDERS.length); s.trip = 5200 + Math.min(s.trips, 8) * 450; s.left = s.trip; s.patience = 100; }
export const fare = (s) => Math.round(26 + ((s.trip - s.left) / 1000) * 14), top = (s) => 330 + Math.min(s.trips, 10) * 17;
function row(s) { // leave at least two lanes free, so there is always a way through
  const lanes = [0, 1, 2, 3].sort(() => s.rand() - 0.5), n = s.rand() < 0.25 + Math.min(0.45, s.trips * 0.06) ? 2 : 1; for (let k = 0; k < n; k++) { const r = s.rand(), kind = r < 0.25 ? 'car' : r < 0.36 ? 'bus' : r < 0.5 ? 'cow' : r < 0.64 ? 'bike' : r < 0.86 ? 'hole' : 'cart'; s.things.push({ kind, ...KINDS[kind], x: lanes[k] * LANE + 50 + (s.rand() - 0.5) * 18, y: s.nextRow - s.went + 0, vx: kind === 'cow' ? (s.rand() < 0.5 ? -1 : 1) * 16 : 0, seed: Math.floor(s.rand() * 99) }); }
  s.nextRow += 330 - Math.min(90, s.trips * 11) + s.rand() * 120;
}
export function step(s, dt, i) {
  s.events = []; if (s.end) return s; s.time += dt; s.safe = Math.max(0, s.safe - dt); const goal = i.brake ? 110 : top(s); s.v += clamp(goal - s.v, -620 * dt, 300 * dt); s.x = clamp(s.x + i.dir * 270 * Math.min(1, 0.35 + s.v / 300) * dt, 28, W - 28); const d = s.v * dt; s.went += d; s.left -= d; s.patience -= (2.1 + s.trips * 0.12) * dt; while (s.nextRow < s.went + 1100) row(s);
  for (const o of s.things) { o.y -= (s.v - o.v) * dt; o.x += o.vx * dt; if (o.x < 35 || o.x > W - 35) o.vx *= -1; const gx = Math.abs(o.x - s.x) - (o.w + CAR.w) / 2, gy = Math.abs(o.y) - (o.h + CAR.h) / 2;
    if (gx < -5 && gy < -5 && !o.hit) { if (o.kind === 'hole') { o.hit = true; s.patience -= o.hurt; s.v *= 0.72; s.events.push('hole'); } else if (!s.safe) { o.hit = true; s.patience -= o.hurt; s.v = 40; s.safe = 1.3; s.events.push(o.kind === 'cow' ? 'cow' : 'crash'); } } else if (!o.hit && !o.near && o.kind !== 'hole' && o.y < 0 && gy < 0 && gx < 13) { o.near = true; s.close++; s.money += 2; s.events.push('near'); } }
  s.things = s.things.filter((o) => o.y > -420 && o.y < 1700); if (s.patience <= 0) { s.patience = 0; s.end = true; s.events.push('end'); } else if (s.left <= 0) { const tip = Math.round(s.patience * 0.4), f = fare(s); s.money += f + tip; s.trips++; s.last = { fare: f, tip }; s.events.push('drop'); board(s); s.safe = 1; } return s;
}
