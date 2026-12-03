import { describe, expect, it } from 'vitest';
import { advance, applyEvent, missionsFor, offerOf, offerPrice, refreshMissions, tipsAvailable, TIPS_MAX, weekKey, WEEKLY_GOAL } from '../src/logic/missions';

describe('misiones del día', () => {
  it('el mismo día salen siempre las mismas; otro día, otras', () => {
    expect(missionsFor('2026-12-03', 50)).toEqual(missionsFor('2026-12-03', 50));
    const days = ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05'].map((d) => JSON.stringify(missionsFor(d, 50)));
    expect(new Set(days).size).toBeGreaterThan(2);
  });

  it('una fácil, una media y una difícil, y nada que el jugador no haya visto', () => {
    for (let d = 1; d <= 28; d++) {
      const day = `2026-11-${String(d).padStart(2, '0')}`;
      const early = missionsFor(day, 5);
      expect(early.map((m) => m.reward)).toEqual([20, 30, 40]);
      expect(early.some((m) => m.kind === 'toro')).toBe(false);
      expect(early.some((m) => m.what === 'pepino')).toBe(false);
    }
  });

  it('cada suceso cuenta solo para lo suyo', () => {
    const serveSalmon = { type: 'serve', kind: 'salmon', customer: 'haru' } as const;
    expect(advance({ kind: 'serve', what: 'salmon', of: 10, reward: 20 }, serveSalmon)).toBe(1);
    expect(advance({ kind: 'serve', what: 'atun', of: 10, reward: 20 }, serveSalmon)).toBe(0);
    expect(advance({ kind: 'serveBy', what: 'haru', of: 8, reward: 30 }, serveSalmon)).toBe(1);
    const win = { type: 'win', noHint: false, firstTry: true, stars: 2, daily: false } as const;
    expect(advance({ kind: 'winNoHint', of: 3, reward: 30 }, win)).toBe(0);
    expect(advance({ kind: 'winFirst', of: 3, reward: 40 }, win)).toBe(1);
    expect(advance({ kind: 'stars', of: 4, reward: 20 }, win)).toBe(2);
  });

  it('al completar una misión da sus gotas una sola vez', () => {
    let st = refreshMissions(null, '2026-12-03', 50);
    st = { ...st, list: [{ kind: 'win', of: 2, reward: 20 }, ...st.list.slice(1)] };
    const win = { type: 'win', noHint: true, firstTry: true, stars: 3, daily: false } as const;
    const a = applyEvent(st, win);
    expect(a.drops).toBe(0 + (a.completed.includes(0) ? 20 : 0) + a.completed.filter((i) => i > 0).reduce((s, i) => s + st.list[i].reward, 0));
    const b = applyEvent(a.state, win);
    expect(b.completed).toContain(0);
    const c = applyEvent(b.state, win);
    expect(c.completed).not.toContain(0);
  });

  it('el premio semanal llega al completar 15 misiones, una sola vez, y la semana empieza en lunes', () => {
    let st = refreshMissions(null, '2026-12-03', 50);
    st = { ...st, weekDone: WEEKLY_GOAL - 1, list: [{ kind: 'win', of: 1, reward: 20 }, { kind: 'win', of: 99, reward: 30 }, { kind: 'win', of: 99, reward: 40 }], progress: [0, 0, 0] };
    const r = applyEvent(st, { type: 'win', noHint: false, firstTry: false, stars: 1, daily: false });
    expect(r.prize).toBe(true);
    expect(applyEvent(r.state, { type: 'win', noHint: false, firstTry: false, stars: 1, daily: false }).prize).toBe(false);
    expect(weekKey('2026-12-03')).toBe('2026-11-30');
    expect(weekKey('2026-11-30')).toBe('2026-11-30');
    expect(refreshMissions(r.state, '2026-12-07', 50).weekDone).toBe(0);
    expect(refreshMissions(r.state, '2026-12-04', 50).weekDone).toBe(WEEKLY_GOAL);
  });

  it('el bote de propinas se llena en 8 horas y tiene tope', () => {
    const h = 3600 * 1000;
    expect(tipsAvailable(1000, 1000)).toBe(0);
    expect(tipsAvailable(1000, 1000 + 4 * h)).toBe(TIPS_MAX / 2);
    expect(tipsAvailable(1000, 1000 + 30 * h)).toBe(TIPS_MAX);
  });

  it('la oferta del día es algo que no tienes, con un 30 % de descuento', () => {
    const items = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
    expect(offerOf('2026-12-03', items, ['a', 'b'])?.id).toBe('c');
    expect(offerOf('2026-12-03', items, ['a', 'b', 'c'])).toBeNull();
    expect(offerPrice(450)).toBe(315);
    expect(offerPrice(120)).toBe(85);
  });
});
