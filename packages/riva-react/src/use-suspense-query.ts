import type { Query, QueryState } from '@softistx/riva';
import type { AnyQuery } from './query-state';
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
 * `useQuery` that suspends while there is no data and throws an error with no
 * data to the nearest error boundary: the state is always `success`, `data` is
 * defined. It takes the variables only: no `enabled` (it is never idle) and no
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
	return useQuery(def as Query<unknown, unknown>, vars, {
		suspense: true,
	}) as QueryResult<SuccessState<QueryState<unknown>>>;
}
