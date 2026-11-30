import { type Query, type QueryState, stableKey } from '@softistx/riva';
import { useRiva } from './context';
import type { AnyQuery } from './query-state';
import { retryOnReset, suspend } from './suspend';
import { type QueryResult, type SuspendedState, useQuery } from './use-query';

/** The state `useSuspenseQuery` returns: `success`, with its `data` defined. */
export type SuccessState<S extends QueryState<unknown>> = Omit<
	SuspendedState<S>,
	'status'
> & { status: 'success' };

// biome-ignore lint/suspicious/noConfusingVoidType: void variables are optional at call sites
type Void = void | undefined;
type Args<V> = [V] extends [Void] ? [vars?: V] : [vars: V];

/**
 * `useQuery` that suspends while there is no data and throws every error to
 * the nearest error boundary, a failed refetch included (resetting the
 * boundary retries it): the state is always `success`, `data` is defined. It takes the variables only: no `enabled` (it is never idle) and no
 * `suspense` (it is implied).
 */
export function useSuspenseQuery<V, D, S extends QueryState<unknown>>(
	def: Query<V, D, S>,
	...args: Args<V>
): QueryResult<SuccessState<S>>;
export function useSuspenseQuery(
	def: AnyQuery,
	vars?: unknown,
): QueryResult<SuccessState<QueryState<unknown>>> {
	const riva = useRiva();
	const result = useQuery(def as Query<unknown, unknown>, vars, {
		suspense: true,
	});
	if (result.status === 'error') {
		if (!retryOnReset(riva, result.error)) throw result.error;
		// The boundary was reset: fetch again and wait for it.
		(def.invalidate as (r: typeof riva, v: unknown) => void)(riva, vars);
		throw suspend(riva, def, stableKey(def.id, vars), vars);
	}
	return result as QueryResult<SuccessState<QueryState<unknown>>>;
}
