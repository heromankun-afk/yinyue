/**
 * Generic High-Performance Object Pool
 * Avoids Garbage Collection spikes during high-intensity 60 FPS rhythm gameplay.
 */
export class ObjectPool<T> {
  private pool: T[] = [];
  private factory: () => T;
  private resetFn: (item: T) => void;

  constructor(factory: () => T, resetFn: (item: T) => void, initialCapacity: number = 100) {
    this.factory = factory;
    this.resetFn = resetFn;

    for (let i = 0; i < initialCapacity; i++) {
      this.pool.push(this.factory());
    }
  }

  public acquire(): T {
    if (this.pool.length > 0) {
      return this.pool.pop()!;
    }
    return this.factory();
  }

  public release(item: T): void {
    this.resetFn(item);
    this.pool.push(item);
  }

  public size(): number {
    return this.pool.length;
  }
}
