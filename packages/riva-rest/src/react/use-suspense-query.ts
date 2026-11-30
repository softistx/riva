import type { Query } from '@softistx/riva';
import type { UseSuspenseQuery } from './types';
import { useQuery } from './use-query';

function useSuspenseQueryImpl(
	target: string | Query<unknown, unknown>,
	input?: unknown,
	options: object = {},
) {
	return (useQuery as unknown as (...a: unknown[]) => unknown)(target, input, {
		...options,
		enabled: true,
		suspense: true,
	});
}

/**
 * `useQuery` that suspends until there is data and throws an error to the
 * nearest error boundary: the state is always `success`, `data` is defined.
 * It takes `useQuery`'s arguments, without `enabled` (it is never idle) and
 * `suspense`. Typed by your spec once `Register` names it.
 */
export const useSuspenseQuery =
	useSuspenseQueryImpl as unknown as UseSuspenseQuery;
