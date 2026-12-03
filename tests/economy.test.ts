import { describe, expect, it } from 'vitest';
import { CALENDAR, checkStreak, claimDay, daysBetween, newStreak, winReward } from '../src/logic/economy';

describe('gotas por ganar', () => {
  it('10 la primera vez y 4 por estrella nueva; repetir sin mejorar no da nada', () => {
    expect(winReward(0, 3)).toBe(22);
    expect(winReward(1, 3)).toBe(8);
    expect(winReward(3, 3)).toBe(0);
    expect(winReward(3, 1)).toBe(0);
  });
});

describe('racha de días', () => {
  it('sube cada día seguido y recorre el calendario semanal', () => {
    let s = newStreak();
    const got: number[] = [];
    for (let d = 1; d <= 8; d++) {
      const r = claimDay(s, `2026-12-0${d}`);
      got.push(r.drops);
      s = r.streak;
    }
    expect(s.count).toBe(8);
    expect(got).toEqual([...CALENDAR, CALENDAR[0]]);
  });

  it('no deja recoger dos veces el mismo día', () => {
    const a = claimDay(newStreak(), '2026-12-01');
    const b = claimDay(a.streak, '2026-12-01');
    expect(b.drops).toBe(0);
    expect(b.check.kind).toBe('claimed');
  });

  it('una hoja de descanso salva un día perdido', () => {
    let s = claimDay(newStreak(), '2026-12-01').streak;
    s = claimDay(s, '2026-12-02').streak;
    const leaves = s.leaves;
    expect(checkStreak(s, '2026-12-04')).toEqual({ kind: 'saved', leavesUsed: 1 });
    const r = claimDay(s, '2026-12-04');
    expect(r.streak.count).toBe(3);
    expect(r.streak.leaves).toBe(leaves - 1);
  });

  it('sin hojas suficientes la racha empieza de nuevo, pero la mejor se guarda', () => {
    let s = claimDay(newStreak(), '2026-12-01').streak;
    s = claimDay(s, '2026-12-02').streak;
    s = { ...s, leaves: 0 };
    const r = claimDay(s, '2026-12-05');
    expect(r.check).toEqual({ kind: 'lost', previous: 2 });
    expect(r.streak.count).toBe(1);
    expect(r.streak.best).toBe(2);
  });

  it('regala una hoja por semana, como mucho 2 guardadas', () => {
    let s = { ...newStreak(), leaves: 0 };
    const r1 = claimDay(s, '2026-12-01');
    expect(r1.leafGift).toBe(true);
    s = r1.streak;
    expect(claimDay(s, '2026-12-02').leafGift).toBe(false);
    s = { ...s, last: '2026-12-07', count: 7 };
    expect(claimDay(s, '2026-12-08').leafGift).toBe(true);
    expect(claimDay({ ...s, leaves: 2 }, '2026-12-08').leafGift).toBe(false);
  });

  it('cuenta bien los días aunque cambie el mes', () => {
    expect(daysBetween('2026-11-30', '2026-12-01')).toBe(1);
    expect(daysBetween('2026-12-31', '2027-01-02')).toBe(2);
  });
});
