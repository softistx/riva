import type { Query, VarsArgs } from '@softistx/riva';
import type { ResourceState, TrackedInput } from '@softistx/riva/resource';
import type { SuspendedState } from '@softistx/riva-react/resource';
import type { Doc } from '../calls';
import type { TargetData, TargetVars } from '../types';
import { type UseQueryOptions, useQuery } from './use-query';

/**
 * `useQuery` that suspends until there is data and throws an error to the
 * nearest error boundary (a response with data and errors included): the
 * state is always `success`, `data` is defined. It takes `useQuery`'s
 * arguments, without `enabled` (it is never idle) and `suspense`.
 */
// biome-ignore lint/suspicious/noExplicitAny: matches any document or definition
export function useSuspenseQuery<T extends Doc<any, any> | Query<any, any>>(
	target: T,
	...args: VarsArgs<
		TrackedInput<TargetVars<T>>,
		[options?: UseSuspenseQueryOptions]
	>
): SuspendedState<TargetData<T>>;
export function useSuspenseQuery(
	document: Doc<unknown, never> | Query<unknown, unknown>,
	vars?: unknown,
	options: UseSuspenseQueryOptions = {},
): SuspendedState<ResourceState<unknown>> {
	return useQuery(
		document as never,
		vars as never,
		{
			...options,
			enabled: true,
			suspense: true,
		} as never,
	) as never;
}

/** Options of `useSuspenseQuery`: `useQuery`'s without `enabled` and `suspense`. */
export type UseSuspenseQueryOptions = Omit<
	UseQueryOptions,
	'enabled' | 'suspense'
> & { enabled?: never; suspense?: never };
