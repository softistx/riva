import { useMutationHandle } from '@softistx/riva-react/resource';
import type { MutationMethod } from '../simple';
import { restOf } from './rest-of';
import type { UseMutation } from './types';

function useMutationImpl(method: MutationMethod, path: string) {
	return useMutationHandle(`${method} ${path}`, (riva) =>
		restOf(riva).mutation(method, path),
	);
}

/**
 * A POST, PUT, PATCH or DELETE held by the component: read `mutate`, `status`, `data`,
 * `error` and `reset` from the result (`await mutate({ json })` resolves with the
 * data and rejects with the error, `invalidates` as a second argument; `idle`
 * first; `reset()` goes back to idle). `mutate` and `reset` keep their identity
 * across renders.
 */
export const useMutation = useMutationImpl as unknown as UseMutation;

/** @deprecated Use `useMutation`. Removed in the next minor. */
export const useRestMutation = useMutation;
