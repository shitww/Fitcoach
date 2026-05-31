/**
 * Projection Purity Guard - Development Mode Assertions
 *
 * Governance v1.1: All projections must be pure functions
 * (RuntimeState) => Readonly<ViewModel>
 *
 * NO: hooks, side effects, mutation, IO, async
 */

/**
 * Assert that a projection function is pure (dev mode only)
 */
export function assertPure<TArgs extends unknown[], TReturn>(
  fn: (...args: TArgs) => TReturn,
  name: string
): (...args: TArgs) => TReturn {
  if (process.env.NODE_ENV !== "development") {
    return fn;
  }

  return (...args: TArgs): TReturn => {
    const startTime = performance.now();

    // Execute projection
    const result = fn(...args);

    // Check 1: No Promise returned (sync only)
    if (result instanceof Promise) {
      throw new Error(
        `❌ [Governance v1.1] Projection "${name}" returned Promise.\n` +
          `Projections must be synchronous pure functions.\n` +
          `Move async operations to Persistence Layer.`
      );
    }

    // Check 2: No function returned (no callbacks)
    if (typeof result === "function") {
      throw new Error(
        `❌ [Governance v1.1] Projection "${name}" returned function.\n` +
          `Projections must return readonly data, not functions.`
      );
    }

    // Check 3: Execution time warning (should be instant)
    const duration = performance.now() - startTime;
    if (duration > 16) {
      console.warn(
        `⚠️ [Governance v1.1] Projection "${name}" took ${duration.toFixed(
          2
        )}ms.\n` + `Projections should be instantaneous calculations.`
      );
    }

    return result;
  };
}

/**
 * Assert that a value is readonly (shallow freeze check)
 */
export function assertReadonly<T>(value: T, name: string): T {
  if (process.env.NODE_ENV === "development" && typeof value === "object" && value !== null) {
    if (!Object.isFrozen(value)) {
      console.warn(
        `⚠️ [Governance v1.1] Projection output "${name}" not frozen.\n` +
          `Return Object.freeze() to ensure readonly guarantee.`
      );
    }
  }
  return value;
}
