import { type Query, RivaError } from '@softistx/riva';
import type { ResourceState } from '@softistx/riva/resource';
import { useCallResource } from '@softistx/riva-react/resource';
import type { RestQueryCall } from '../calls';
import { restOf } from './rest-of';
import type { UseQuery, UseQueryOptions } from './types';

function useQueryImpl(
	target: string | Query<unknown, unknown>,
	...rest: unknown[]
): ResourceState<unknown> {
	if (target === 'get')
		throw new RivaError(
			'RIVA_DEFINITION',
			`riva-rest/react: useQuery('get', path) is gone: call useQuery(path).`,
		);
	if (
		typeof target !== 'string' &&
		(target as { kind?: unknown } | null)?.kind !== 'query'
	)
		throw new RivaError(
			'RIVA_DEFINITION',
			'riva-rest/react: useQuery takes a path or a query definition.',
		);
	const [input, options = {}] = rest as [unknown, UseQueryOptions?];
	return useCallResource(
		typeof target === 'string' ? `get ${target}` : `def:${target.id}`,
		input,
		options,
		(riva, stable, call) =>
			restOf(riva).get(target as never, stable, call as RestQueryCall),
	);
}

/**
 * A GET's state for this input, fetched while the component is mounted. The
 * input is httpyz's `{ param, query, json }`: a plain value (a change
 * refetches and keeps the previous data as `placeholder`), a riva signal or
 * computed, or a function that reads signals. While `enabled` is false the
 * state is `idle`, the input function is not called and nothing is fetched.
 * Typed by your spec once `Register` names it.
 */
export const useQuery = useQueryImpl as unknown as UseQuery;

/** @deprecated Use `useQuery`. Removed in the next minor. */
export const useRest = useQuery;
