import { cellAt, samePos, step } from './level';
import type { Dir, FailReason, Ingredient, Level, Outcome, Pos, SimEvent } from './types';

interface Item {
  id: number;
  kind: Ingredient;
  pos: Pos;
}

/** Límite de pasos para detectar cintas en bucle. */
const MAX_TICKS = 400;

/**
 * Simulación determinista por pasos.
 *
 * Cada paso:
 *  1. Los ingredientes avanzan una casilla (los más antiguos primero; si la
 *     casilla de destino está ocupada, esperan). Al salir de un desvío siguen
 *     su dirección actual; los alternos cambian después de cada ingrediente.
 *  2. Los dispensadores sueltan su siguiente ingrediente si su casilla está
 *     libre y toca según el ritmo (`every`).
 * Mismo planteamiento ⇒ mismo resultado, siempre.
 */
export class Simulation {
  readonly level: Level;
  readonly switchState: number[];
  tick = 0;
  items: Item[] = [];
  queues: Map<string, Ingredient[]>;
  progress: Map<string, number>;
  basketCount = 0;
  golden = false;
  done = false;
  result: Outcome | null = null;
  private nextId = 0;

  /**
   * Modo grabación (lo usa el generador de niveles): las ranas aceptan todo y
   * se apunta lo que recibe cada una, en orden. Así el antojo se deduce de una
   * combinación de desvíos que, por construcción, es solución.
   */
  readonly recorded: Map<string, Ingredient[]> | null;

  constructor(level: Level, switchState: number[], opts: { record?: boolean } = {}) {
    this.level = level;
    this.recorded = opts.record ? new Map(level.frogs.map((f) => [f.id, []])) : null;
    this.switchState = [...switchState];
    this.queues = new Map(level.dispensers.map((d) => [d.id, [...d.queue]]));
    this.progress = new Map(level.frogs.map((f) => [f.id, 0]));
  }

  /** Avanza un paso y devuelve lo que ha pasado (para animarlo). */
  step(): SimEvent[] {
    if (this.done) return [];
    const events: SimEvent[] = [];

    // 1. Movimiento, por orden de antigüedad, repitiendo hasta que nadie más pueda moverse.
    const pending = [...this.items].sort((a, b) => a.id - b.id);
    let movedSomething = true;
    while (movedSomething && !this.done) {
      movedSomething = false;
      for (let i = 0; i < pending.length && !this.done; i++) {
        const item = pending[i];
        const target = this.targetOf(item);
        const cell = cellAt(this.level, target.to);

        if (!cell || cell.kind === 'empty' || cell.kind === 'dispenser') {
          this.remove(item);
          events.push({ type: 'fall', item: item.id, from: item.pos, to: target.to });
          this.fail('fell', events);
        } else if (cell.kind === 'frog') {
          this.applySwitch(target, events);
          this.remove(item);
          this.feedFrog(item, cell.id, events);
        } else if (cell.kind === 'basket') {
          this.applySwitch(target, events);
          this.remove(item);
          if (item.kind !== 'dorada') this.basketCount++;
          events.push({ type: 'basket', item: item.id, from: item.pos, count: this.basketCount });
          if (this.basketCount > this.level.basket) this.fail('overflow', events);
        } else if (this.items.some((o) => samePos(o.pos, target.to))) {
          continue; // ocupada: espera
        } else {
          this.applySwitch(target, events);
          events.push({ type: 'move', item: item.id, from: item.pos, to: target.to });
          item.pos = target.to;
        }
        pending.splice(i, 1);
        i--;
        movedSomething = true;
      }
    }

    // 2. Dispensadores.
    if (!this.done && this.tick % this.level.every === 0) {
      for (const d of this.level.dispensers) {
        const queue = this.queues.get(d.id)!;
        if (queue.length === 0) continue;
        if (this.items.some((o) => samePos(o.pos, d.pos))) continue;
        const kind = queue.shift()!;
        const item: Item = { id: this.nextId++, kind, pos: d.pos };
        this.items.push(item);
        events.push({ type: 'spawn', item: item.id, kind, at: d.pos });
      }
    }

    this.tick++;

    // 3. ¿Final?
    if (!this.done) {
      const empty = this.items.length === 0 && [...this.queues.values()].every((q) => q.length === 0);
      if (empty) {
        const fed = this.recorded !== null || this.level.frogs.every((f) => this.progress.get(f.id) === f.craving.length);
        if (fed) this.win(events);
        else this.fail('hungry', events);
      } else if (this.tick >= MAX_TICKS) {
        this.fail('loop', events);
      }
    }
    return events;
  }

  /** Ejecuta hasta el final y devuelve el resultado. */
  run(): Outcome {
    while (!this.done) this.step();
    return this.result!;
  }

  private targetOf(item: Item): { to: Pos; switchId?: number; dir: Dir } {
    const cell = cellAt(this.level, item.pos)!;
    let dir: Dir;
    let switchId: number | undefined;
    if (cell.kind === 'belt' || cell.kind === 'dispenser') dir = cell.dir;
    else if (cell.kind === 'switch') {
      dir = cell.outs[this.switchState[cell.id]];
      switchId = cell.id;
    } else throw new Error(`Ingrediente en una casilla imposible (${cell.kind})`);
    return { to: step(item.pos, dir), switchId, dir };
  }

  private applySwitch(target: { switchId?: number }, events: SimEvent[]) {
    if (target.switchId === undefined) return;
    const cell = cellAt(this.level, this.level.switchPositions[target.switchId]);
    if (cell?.kind === 'switch' && cell.alt) {
      const s = 1 - this.switchState[target.switchId];
      this.switchState[target.switchId] = s;
      events.push({ type: 'switch', switchId: target.switchId, state: s });
    }
  }

  private feedFrog(item: Item, frogId: string, events: SimEvent[]) {
    const frog = this.level.frogs.find((f) => f.id === frogId)!;
    const p = this.progress.get(frogId)!;
    if (this.recorded) {
      if (item.kind === 'dorada') this.golden = true;
      else this.recorded.get(frogId)!.push(item.kind);
      events.push({ type: 'eat', item: item.id, frog: frogId, from: item.pos, progress: p, golden: item.kind === 'dorada' });
      return;
    }
    if (item.kind === 'dorada') {
      this.golden = true;
      events.push({ type: 'eat', item: item.id, frog: frogId, from: item.pos, progress: p, golden: true });
      return;
    }
    if (p >= frog.craving.length) {
      events.push({ type: 'yuck', item: item.id, frog: frogId, from: item.pos });
      this.fail('full', events);
    } else if (frog.craving[p] === item.kind) {
      this.progress.set(frogId, p + 1);
      events.push({ type: 'eat', item: item.id, frog: frogId, from: item.pos, progress: p + 1, golden: false });
    } else {
      events.push({ type: 'yuck', item: item.id, frog: frogId, from: item.pos });
      this.fail('wrong', events);
    }
  }

  private remove(item: Item) {
    this.items = this.items.filter((o) => o !== item);
  }

  private win(events: SimEvent[]) {
    this.done = true;
    this.result = { win: true, golden: this.golden, ticks: this.tick, basket: this.basketCount };
    events.push({ type: 'win' });
  }

  private fail(reason: FailReason, events: SimEvent[]) {
    this.done = true;
    this.result = { win: false, reason, golden: this.golden, ticks: this.tick, basket: this.basketCount };
    events.push({ type: 'fail', reason });
  }
}

export function simulate(level: Level, switchState: number[]): Outcome {
  return new Simulation(level, switchState).run();
}
