import { cellAt, samePos, step } from './level';
import { flies, transformed, type Dir, type FailReason, type Ingredient, type Level, type Outcome, type Pos, type SimEvent } from './types';

interface Item {
  id: number;
  kind: Ingredient;
  pos: Pos;
  /** Guardado dentro de una caja de espera: no se mueve ni ocupa la casilla. */
  held?: boolean;
  /** Pasos que aún tiene que esperar (barro). */
  wait?: number;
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
 *
 * Caja de espera: el primer ingrediente que entra en una caja vacía se queda
 * guardado (sin ocupar la casilla). El siguiente pasa de largo y, en cuanto sale,
 * la caja suelta el guardado detrás de él: así se invierte el orden de cada
 * pareja. Si ya no queda nada más por llegar, la caja suelta lo que tenga.
 *
 * Barro: el ingrediente que entra se queda un paso más (cambia quién llega
 * antes a un cruce). Seta mágica: convierte mosca ↔ mariquita. Campanilla: al
 * pasar un ingrediente, cambia de lado el desvío enlazado.
 *
 * Filtro: un desvío que reparte según el ingrediente (lo que vuela a un
 * lado, lo demás al otro). El jugador elige hacia qué lado va lo que vuela; no cambia solo.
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
  /** Casillas por las que ha pasado alguna pieza ("fila,columna"), si se pide `trace`. */
  readonly visited: Set<string> | null;

  constructor(level: Level, switchState: number[], opts: { record?: boolean; trace?: boolean } = {}) {
    this.level = level;
    this.recorded = opts.record ? new Map(level.customers.map((f) => [f.id, []])) : null;
    this.visited = opts.trace ? new Set() : null;
    this.switchState = [...switchState];
    this.queues = new Map(level.dispensers.map((d) => [d.id, [...d.queue]]));
    this.progress = new Map(level.customers.map((f) => [f.id, 0]));
  }

  /** Avanza un paso y devuelve lo que ha pasado (para animarlo). */
  step(): SimEvent[] {
    if (this.done) return [];
    const events: SimEvent[] = [];

    // 1. Movimiento, por orden de antigüedad, repitiendo hasta que nadie más pueda moverse.
    const pending = this.items.filter((o) => !o.held).sort((a, b) => a.id - b.id);
    // Los que están atascados en el barro pierden este paso (pero siguen ocupando su casilla).
    for (let i = pending.length - 1; i >= 0; i--) {
      const it = pending[i];
      if (it.wait) {
        it.wait--;
        pending.splice(i, 1);
      }
    }
    let movedSomething = true;
    while (movedSomething && !this.done) {
      movedSomething = false;
      for (let i = 0; i < pending.length && !this.done; i++) {
        const item = pending[i];
        const target = this.targetOf(item);
        const cell = cellAt(this.level, target.to);
        const from = item.pos;
        if (this.visited && cell && cell.kind !== 'empty' && !(cell.kind !== 'customer' && cell.kind !== 'basket' && this.occupied(target.to)))
          this.visited.add(`${target.to.r},${target.to.c}`);

        if (!cell || cell.kind === 'empty' || cell.kind === 'dispenser') {
          this.remove(item);
          events.push({ type: 'fall', item: item.id, from: item.pos, to: target.to });
          this.fail('fell', events);
        } else if (cell.kind === 'customer') {
          this.applySwitch(target, events);
          this.remove(item);
          this.feedFrog(item, cell.id, events);
        } else if (cell.kind === 'basket') {
          this.applySwitch(target, events);
          this.remove(item);
          if (item.kind !== 'toro') this.basketCount++;
          events.push({ type: 'basket', item: item.id, from: item.pos, count: this.basketCount });
          if (this.basketCount > this.level.basket) this.fail('overflow', events);
        } else if (this.occupied(target.to)) {
          continue; // ocupada: espera
        } else {
          this.applySwitch(target, events);
          events.push({ type: 'move', item: item.id, from: item.pos, to: target.to });
          item.pos = target.to;
          if (cell.kind === 'box' && !this.heldAt(target.to)) {
            item.held = true;
            events.push({ type: 'hold', item: item.id, at: target.to });
          } else if (cell.kind === 'mud') {
            item.wait = 1;
          } else if (cell.kind === 'mushroom') {
            const k = transformed(item.kind);
            if (k !== item.kind) {
              item.kind = k;
              events.push({ type: 'transform', item: item.id, kind: k, at: target.to });
            }
          } else if (cell.kind === 'bell') {
            const st = 1 - this.switchState[cell.link];
            this.switchState[cell.link] = st;
            events.push({ type: 'ring', at: target.to, switchId: cell.link });
            events.push({ type: 'switch', switchId: cell.link, state: st });
          }
        }
        // Al salir de una caja, lo que había guardado se suelta detrás.
        if (cellAt(this.level, from)?.kind === 'box') this.releaseAt(from, events);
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
        if (this.occupied(d.pos)) continue;
        const kind = queue.shift()!;
        const item: Item = { id: this.nextId++, kind, pos: d.pos };
        this.items.push(item);
        events.push({ type: 'spawn', item: item.id, kind, at: d.pos });
      }
    }

    this.tick++;

    // 3. Si ya no va a llegar nada más, las cajas sueltan lo que guardan.
    if (!this.done && this.items.length > 0 && this.items.every((o) => o.held) && [...this.queues.values()].every((q) => q.length === 0)) {
      for (const o of [...this.items]) this.releaseAt(o.pos, events);
    }

    // 4. ¿Final?
    if (!this.done) {
      const empty = this.items.length === 0 && [...this.queues.values()].every((q) => q.length === 0);
      if (empty) {
        const fed = this.recorded !== null || this.level.customers.every((f) => this.progress.get(f.id) === f.craving.length);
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
    if (cell.kind === 'belt' || cell.kind === 'dispenser' || cell.kind === 'box' || cell.kind === 'mud' || cell.kind === 'mushroom' || cell.kind === 'bell')
      dir = cell.dir;
    else if (cell.kind === 'switch' && cell.filter) {
      // Estado 0: lo que vuela sale por outs[0]. Estado 1: por outs[1].
      const flyerSide = this.switchState[cell.id];
      dir = cell.outs[flies(item.kind) ? flyerSide : 1 - flyerSide];
      switchId = cell.id;
    } else if (cell.kind === 'switch') {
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

  private feedFrog(item: Item, customerId: string, events: SimEvent[]) {
    const customer = this.level.customers.find((f) => f.id === customerId)!;
    const p = this.progress.get(customerId)!;
    if (this.recorded) {
      if (item.kind === 'toro') this.golden = true;
      else this.recorded.get(customerId)!.push(item.kind);
      events.push({ type: 'eat', item: item.id, customer: customerId, from: item.pos, progress: p, golden: item.kind === 'toro' });
      return;
    }
    if (item.kind === 'toro') {
      this.golden = true;
      events.push({ type: 'eat', item: item.id, customer: customerId, from: item.pos, progress: p, golden: true });
      return;
    }
    if (p >= customer.craving.length) {
      events.push({ type: 'yuck', item: item.id, customer: customerId, from: item.pos });
      this.fail('full', events);
    } else if (customer.craving[p] === item.kind) {
      this.progress.set(customerId, p + 1);
      events.push({ type: 'eat', item: item.id, customer: customerId, from: item.pos, progress: p + 1, golden: false });
    } else {
      events.push({ type: 'yuck', item: item.id, customer: customerId, from: item.pos });
      this.fail('wrong', events);
    }
  }

  /** ¿Hay un ingrediente en la casilla? (los guardados en una caja no cuentan) */
  private occupied(p: Pos): boolean {
    return this.items.some((o) => !o.held && samePos(o.pos, p));
  }

  private heldAt(p: Pos): Item | undefined {
    return this.items.find((o) => o.held && samePos(o.pos, p));
  }

  private releaseAt(p: Pos, events: SimEvent[]) {
    const held = this.heldAt(p);
    if (!held) return;
    held.held = false;
    events.push({ type: 'release', item: held.id, at: p });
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
